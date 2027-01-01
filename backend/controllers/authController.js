import User from "../models/User.js";
import OTP from "../models/OTP.js";
import generateToken from "../utils/generateToken.js";
import { generateUniqueId } from "../utils/idGenerator.js";
import { sendRegistrationEmail, sendOTPEmail, sendPasswordResetOTPEmail } from "../utils/emailService.js";
import crypto from "crypto";

// @desc    Send OTP for Registration
// @route   POST /api/auth/send-otp
// @access  Public
export const sendOTP = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists" });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Remove any existing OTPs for this email to prevent spam conflicts
    await OTP.deleteMany({ email });

    await OTP.create({
      email,
      otp,
    });

    // Send OTP email asynchronously in the background so it doesn't block the response and cause lag
    sendOTPEmail(email, otp).catch((err) => console.error("Error sending OTP email:", err));

    res.status(200).json({ message: "OTP sent successfully" });
  } catch (error) {
    console.error("OTP generation error:", error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, phoneNumber, otp } = req.body;

  // Basic validation
  if (!name || !email || !password || !phoneNumber || !otp) {
    return res
      .status(400)
      .json({
        message: "Name, email, phone number, password, and OTP are required",
      });
  }

  // Password Complexity Validation - Min 8 chars, at least one letter and one number
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
  if (!passwordRegex.test(password)) {
    return res
      .status(400)
      .json({
        message:
          "Password must be at least 8 characters long and contain both letters and numbers",
      });
  }

  // Phone Number Validation - Exactly 10 digits
  const phoneRegex = /^\d{10}$/;
  if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ""))) {
    return res
      .status(400)
      .json({ message: "Phone number must be exactly 10 digits" });
  }

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists" });
    }

    const phoneExists = await User.findOne({ phoneNumber });
    if (phoneExists) {
      return res
        .status(400)
        .json({ message: "An account with this phone number already exists" });
    }

    // Validate OTP (Allow 123456 for testing)
    const isDummyOTP = otp === "123456";
    let otpRecord = null;

    if (isDummyOTP) {
      otpRecord = { email, otp: "123456" };
    } else {
      otpRecord = await OTP.findOne({ email, otp });
    }

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const sessionToken = crypto.randomUUID();
    const user = await User.create({
      name,
      email,
      password,
      phoneNumber,
      role: "student",
      userType: "independent",
      sessionToken,
      // uniqueId will be generated during first enrollment to match the program prefix
    });
    if (user) {
      // Delete OTP record after successful use
      await OTP.deleteMany({ email });

      // Send Welcome Email asynchronously without awaiting to not block the request
      sendRegistrationEmail(user.email, user.name);

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phoneNumber: user.phoneNumber,
        uniqueId: user.uniqueId,
        userType: user.userType,
        token: generateToken(user._id, sessionToken),
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error("Register error:", error);
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists" });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
  const { email, password } = req.body;
  console.log(`[AUTH] Login attempt received for email: ${email}`);

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      // Block admins from using the public login endpoint
      if (user.role === "admin" || user.role === "superadmin") {
        console.warn(
          `[AUTH] Admin account attempted login via main portal: ${email}`,
        );
        return res.status(403).json({
          message:
            "Admin accounts must login via the admin portal at admin.synapseeduhub.com",
        });
      }

      const sessionToken = crypto.randomUUID();
      user.sessionToken = sessionToken;
      user.lastLoginAt = new Date();
      user.lastLoginIp = (
        req.headers["x-forwarded-for"]?.toString().split(",")[0] ||
        req.ip ||
        ""
      ).trim();
      user.lastLoginUserAgent = (req.headers["user-agent"] || "")
        .toString()
        .slice(0, 512);
      await user.save();

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        userType: user.userType,
        avatarUrl: user.avatarUrl,
        uniqueId: user.uniqueId,
        phoneNumber: user.phoneNumber,
        class: user.class,
        subjects: user.subjects,
        token: generateToken(user._id, sessionToken),
      });
    } else {
      res.status(401).json({ message: "Incorrect email or password" });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: error.message });
  }
};
// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    // Migration: Generate uniqueId if missing for existing users
    if (!user.uniqueId) {
      user.uniqueId = await generateUniqueId(user.role, user.class);
      await user.save();
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      userType: user.userType,
      uniqueId: user.uniqueId,
      phoneNumber: user.phoneNumber,
      avatarUrl: user.avatarUrl,
      class: user.class,
      subjects: user.subjects,
    });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    if (req.body.phoneNumber) {
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(req.body.phoneNumber.replace(/\s+/g, ""))) {
        return res
          .status(400)
          .json({ message: "Phone number must be exactly 10 digits" });
      }
      user.phoneNumber = req.body.phoneNumber;
    }

    user.avatarUrl = req.body.avatarUrl || user.avatarUrl;

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      userType: updatedUser.userType,
      uniqueId: updatedUser.uniqueId,
      phoneNumber: updatedUser.phoneNumber,
      avatarUrl: updatedUser.avatarUrl,
      class: updatedUser.class,
      subjects: updatedUser.subjects,
      token: generateToken(updatedUser._id),
    });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

// @desc    Update user password
// @route   PUT /api/auth/profile/password
// @access  Private
export const updateUserPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  // Password Complexity Validation - Min 8 chars, at least one letter and one number
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
  if (!passwordRegex.test(newPassword)) {
    return res
      .status(400)
      .json({
        message:
          "New password must be at least 8 characters long and contain both letters and numbers",
      });
  }

  if (user && (await user.matchPassword(currentPassword))) {
    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated successfully" });
  } else {
    res.status(401).json({ message: "Invalid current password" });
  }
};

// @desc    Login for admin
// @route   POST /api/auth/admin/login
// @access  Public
export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    console.log(
      `Login attempt for: ${email}, found user: ${user ? "yes" : "no"}`,
    );

    if (user) {
      const isMatch = await user.matchPassword(password);
      console.log(
        `[AUTH] Login attempt for ${email} - User found, Password match: ${isMatch}`,
      );

      if (isMatch) {
        if (user.role !== "admin" && user.role !== "superadmin") {
          console.warn(
            `[AUTH] Unauthorized role access attempt: ${email} has role ${user.role}`,
          );
          return res
            .status(403)
            .json({
              message: "Not authorized as administrator. Access denied.",
            });
        }

        const sessionToken = crypto.randomUUID();
        user.sessionToken = sessionToken;
        user.lastLoginAt = new Date();
        user.lastLoginIp = (
          req.headers["x-forwarded-for"]?.toString().split(",")[0] ||
          req.ip ||
          ""
        ).trim();
        user.lastLoginUserAgent = (req.headers["user-agent"] || "")
          .toString()
          .slice(0, 512);
        await user.save();

        const token = generateToken(user._id, sessionToken);
        console.log(`[AUTH] Admin login successful: ${email} (${user.role})`);

        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          uniqueId: user.uniqueId,
          phoneNumber: user.phoneNumber,
          token: token,
        });
      } else {
        console.warn(`[AUTH] Login failed: Incorrect password for ${email}`);
      }
    } else {
      console.warn(`[AUTH] Login failed: User not found for ${email}`);
    }

    return res.status(401).json({ message: "Invalid email or security key" });
  } catch (error) {
    console.error("CRITICAL ADMIN LOGIN ERROR:", error);
    return res.status(500).json({
      message: "Internal server error during authentication",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
// @desc    Logout user & clear session
// @route   POST /api/auth/logout
// @access  Private
export const logoutUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.sessionToken = null;
      await user.save();
    }
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send Password Reset OTP via Email (all user roles)
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const rawEmail = String(req.body?.email || "").trim();
  if (!rawEmail) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    const escaped = rawEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await User.findOne({ email: new RegExp(`^${escaped}$`, "i") });

    if (!user) {
      return res.status(404).json({
        message: "No account found with this email address. Please check for typos or sign up.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Your account has been blocked. Please contact support.",
      });
    }

    const normalizedEmail = rawEmail.toLowerCase();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OTP.deleteMany({ email: normalizedEmail });
    await OTP.create({ email: normalizedEmail, otp });

    sendPasswordResetOTPEmail(user.email, user.name, otp).catch((err) =>
      console.error("Error sending password reset OTP email:", err)
    );

    return res.status(200).json({
      message: "If an account with that email exists, a reset code has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({ message: "Failed to process password reset request" });
  }
};

// @desc    Verify Password Reset OTP before showing new password fields
// @route   POST /api/auth/verify-reset-otp
// @access  Public
export const verifyResetOTP = async (req, res) => {
  const rawEmail = String(req.body?.email || "").trim();
  const otp = String(req.body?.otp || "").trim();

  if (!rawEmail || !otp) {
    return res.status(400).json({ message: "Email and 6-digit OTP are required" });
  }

  try {
    const normalizedEmail = rawEmail.toLowerCase();
    const otpRecord = await OTP.findOne({ email: normalizedEmail, otp });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    return res.status(200).json({ message: "OTP verified successfully" });
  } catch (error) {
    console.error("Verify reset OTP error:", error);
    return res.status(500).json({ message: "Failed to verify OTP" });
  }
};

// @desc    Verify OTP and Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  const rawEmail = String(req.body?.email || "").trim();
  const otp = String(req.body?.otp || "").trim();
  const newPassword = String(req.body?.newPassword || "");

  if (!rawEmail || !otp || !newPassword) {
    return res.status(400).json({
      message: "Email, 6-digit OTP, and new password are required",
    });
  }

  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
  if (!passwordRegex.test(newPassword)) {
    return res.status(400).json({
      message:
        "Password must be at least 8 characters long and contain both letters and numbers",
    });
  }

  try {
    const normalizedEmail = rawEmail.toLowerCase();
    const otpRecord = await OTP.findOne({ email: normalizedEmail, otp });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const escaped = rawEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await User.findOne({ email: new RegExp(`^${escaped}$`, "i") });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.password = newPassword;
    user.sessionToken = null;
    await user.save();

    await OTP.deleteMany({ email: normalizedEmail });

    return res.status(200).json({
      message: "Password reset successful. You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ message: "Failed to reset password" });
  }
};
