import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Mail,
  Lock,
  User,
  ShieldCheck,
  Loader2,
  Phone,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { sendOtpAPI, forgotPasswordAPI, verifyResetOtpAPI, resetPasswordAPI } from "../../api/authService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const AuthModal = ({ isOpen, onClose, initialMode = "login" }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode); // 'login', 'register', 'verify'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    otp: "",
  });

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setError("");
    setSuccessMsg("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phoneNumber") {
      // Only allow numbers and max 10 digits
      const numericValue = value.replace(/\D/g, "").slice(0, 10);
      setFormData({ ...formData, [name]: numericValue });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    if (error) setError("");
    if (successMsg) setSuccessMsg("");
  };

  const calculateStrength = (password) => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-zA-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
  };

  const getStrengthConfig = (strength) => {
    if (strength === 0) return { label: "", color: "bg-slate-200", width: "0%" };
    if (strength <= 1) return { label: "Weak", color: "bg-red-500", width: "25%" };
    if (strength === 2) return { label: "Fair", color: "bg-orange-500", width: "50%" };
    if (strength === 3) return { label: "Good", color: "bg-yellow-500", width: "75%" };
    return { label: "Strong", color: "bg-emerald-500", width: "100%" };
  };

  const strength = calculateStrength(formData.password);
  const strengthConfig = getStrengthConfig(strength);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    let result;
    if (mode === "login") {
      result = await login(formData.email, formData.password);
    } else if (mode === "register") {
      if (formData.password !== formData.confirmPassword) {
        const msg = "Passwords do not match";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      // Password Strength Validation - Min 8 chars, letters and numbers
      const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        const msg = "Password must be at least 8 characters and contain both letters and numbers";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      // Phone Number Validation - 10 digits
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(formData.phoneNumber.replace(/\s+/g, ""))) {
        const msg = "Phone number must be exactly 10 digits";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      try {
        await sendOtpAPI(formData.email);
        toast.success("OTP sent to your email!");
        setMode("verify");
        setLoading(false);
        return;
      } catch (err) {
        const msg = err.response?.data?.message || "Failed to send OTP. Email may already be in use.";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }
    } else if (mode === "verify") {
      result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phoneNumber: formData.phoneNumber,
        otp: formData.otp,
      });
    } else if (mode === "forgot") {
      try {
        await forgotPasswordAPI(formData.email);
        toast.success("Reset OTP sent to your email!");
        setFormData((prev) => ({ ...prev, otp: "", password: "", confirmPassword: "" }));
        setMode("reset-otp");
      } catch (err) {
        const msg = typeof err === "string" ? err : err?.message || "Failed to send reset OTP";
        setError(msg);
        toast.error(msg);
      }
      setLoading(false);
      return;
    } else if (mode === "reset-otp") {
      try {
        await verifyResetOtpAPI(formData.email, formData.otp);
        toast.success("OTP verified! Now set your new password.");
        setMode("reset");
      } catch (err) {
        const msg = typeof err === "string" ? err : err?.message || "Invalid or expired OTP";
        setError(msg);
        toast.error(msg);
      }
      setLoading(false);
      return;
    } else if (mode === "reset") {
      if (formData.password !== formData.confirmPassword) {
        const msg = "Passwords do not match";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }
      const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        const msg = "Password must be at least 8 characters and contain both letters and numbers";
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }
      try {
        const res = await resetPasswordAPI(formData.email, formData.otp, formData.password);
        const msg = res?.message || "Password reset successful. You can now sign in with your new password.";
        toast.success(msg);
        setSuccessMsg(msg);
        setFormData((prev) => ({ ...prev, otp: "", password: "", confirmPassword: "" }));
        setMode("login");
      } catch (err) {
        const msg = typeof err === "string" ? err : err?.message || "Invalid or expired OTP";
        setError(msg);
        toast.error(msg);
      }
      setLoading(false);
      return;
    }

    if (result.success) {
      const userRole = result.user?.role;
      if (mode === "verify") {
        navigate("/student/select-classroom");
      } else if (mode === "login") {
        if (userRole === "teacher") {
          navigate("/teacher/dashboard");
        } else if (userRole === "student") {
          navigate("/student/dashboard");
        } else if (userRole === "admin" || userRole === "superadmin") {
          navigate("/admin/dashboard");
        }
      }
      onClose();
    } else {
      setError(result.message || "Something went wrong");
    }
    setLoading(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xl transition-all duration-300 overflow-y-auto">
      <div className="relative w-full max-w-md max-h-[90vh] flex flex-col bg-white border border-slate-100 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 overflow-y-auto">
          <div className="text-center mb-5">
            <h2 className="text-3xl font-bold text-logo-gradient font-['Outfit']">
              {mode === "login"
                ? "Welcome Back"
                : mode === "forgot"
                  ? "Forgot Password"
                  : mode === "reset-otp"
                    ? "Verify Reset OTP"
                    : mode === "reset"
                      ? "Set New Password"
                      : "Join Synapse"}
            </h2>
            <p className="text-[#3B4E66] mt-2 text-sm font-medium">
              {mode === "login"
                ? "Sign in to access your dashboard"
                : mode === "forgot"
                  ? "Enter your registered email to receive a 6-digit reset OTP"
                  : mode === "reset-otp"
                    ? `Enter the 6-digit code sent to ${formData.email}`
                    : mode === "reset"
                      ? "Create a strong new password for your account"
                      : "Create an account to start learning"}
            </p>
          </div>

          {/* Success Message */}
          {successMsg && (
            <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl text-center font-medium">
              {successMsg}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl text-center">
              {typeof error === "string" && error.includes("admin portal") ? (
                <>
                  Admin accounts must login via the{" "}
                  <a
                    href="https://admin.synapseeduhub.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline text-red-700 hover:text-red-900"
                  >
                    Admin Portal ↗
                  </a>
                </>
              ) : (
                error
              )}
            </div>
          )}

          {/* Mode Switcher */}
          {(mode === "login" || mode === "register" || mode === "verify") && (
            <div className="flex p-1.5 mb-5 bg-[#EEF5FE] border border-[#DCE7F5] rounded-full gap-1">
              <button
                disabled={loading || mode === "verify"}
                onClick={() => setMode("login")}
                className={`flex-1 py-2 text-sm font-bold rounded-full transition-all cursor-pointer ${mode === "login"
                  ? "btn-primary-blue shadow-sm"
                  : "text-[#3B4E66] hover:text-[#0B1F3A]"
                  } disabled:opacity-50`}
              >
                Login
              </button>
              <button
                disabled={loading || mode === "verify"}
                onClick={() => setMode("register")}
                className={`flex-1 py-2 text-sm font-bold rounded-full transition-all cursor-pointer ${mode === "register" || mode === "verify"
                  ? "btn-primary-blue shadow-sm"
                  : "text-[#3B4E66] hover:text-[#0B1F3A]"
                  } disabled:opacity-50`}
              >
                Register
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "verify" && (
              <div className="text-center mb-6 animate-in fade-in zoom-in">
                <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-slate-800">
                  Verify Your Email
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  We've sent a 6-digit code to{" "}
                  <span className="font-bold text-slate-700">
                    {formData.email}
                  </span>
                </p>

                <div className="relative mt-6">
                  <CheckCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    name="otp"
                    placeholder="6-Digit OTP"
                    required
                    disabled={loading}
                    value={formData.otp}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all disabled:opacity-50 tracking-widest text-center text-lg font-bold text-slate-700"
                    maxLength={6}
                  />
                </div>
              </div>
            )}

            {mode !== "verify" && mode === "register" && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  required
                  disabled={loading}
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all disabled:opacity-50"
                />
              </div>
            )}

            {mode !== "verify" && mode !== "reset-otp" && mode !== "reset" && (
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  required
                  disabled={loading}
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all disabled:opacity-50"
                />
              </div>
            )}

            {mode !== "verify" && mode === "register" && (
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="Phone Number"
                  required
                  disabled={loading}
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  maxLength={10}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all disabled:opacity-50"
                />
              </div>
            )}

            {mode === "reset-otp" && (
              <div className="relative">
                <CheckCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="otp"
                  placeholder="6-Digit Reset OTP"
                  required
                  disabled={loading}
                  value={formData.otp}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all disabled:opacity-50 tracking-widest text-center text-lg font-bold text-slate-700"
                  maxLength={6}
                />
              </div>
            )}

            {mode !== "verify" && mode !== "forgot" && mode !== "reset-otp" && (
              <div className="space-y-2">
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder={mode === "reset" ? "New Password" : "Password"}
                    required
                    disabled={loading}
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === "login" && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setError("");
                        setMode("forgot");
                      }}
                      className="text-xs font-semibold text-[#1F5A96] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}
                {(mode === "register" || mode === "reset") && formData.password && (
                  <div className="mt-2 px-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Password Strength
                      </span>
                      <span className={`text-[10px] font-bold uppercase ${strengthConfig.color.replace('bg-', 'text-')}`}>
                        {strengthConfig.label}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${strengthConfig.color} transition-all duration-500 ease-out`}
                        style={{ width: strengthConfig.width }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                      <span className="w-1 h-1 bg-slate-300 rounded-full" />
                      Must be at least 8 characters with letters & numbers
                    </p>
                  </div>
                )}
              </div>
            )}

            {(mode === "register" || mode === "reset") && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder={mode === "reset" ? "Confirm New Password" : "Confirm Password"}
                  required
                  disabled={loading}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary-blue w-full py-3.5 font-bold rounded-full mt-4 disabled:opacity-70 flex items-center justify-center space-x-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>
                {mode === "login"
                  ? "Sign In"
                  : mode === "verify"
                    ? "Verify & Register"
                    : mode === "forgot"
                      ? "Send Reset OTP"
                      : mode === "reset-otp"
                        ? "Verify OTP"
                        : mode === "reset"
                          ? "Reset Password"
                          : "Continue"}
              </span>
            </button>
          </form>

          {(mode === "forgot" || mode === "reset-otp" || mode === "reset") && (
            <p className="text-center text-sm text-slate-500 mt-6">
              Remembered your password?{" "}
              <button
                disabled={loading}
                onClick={() => {
                  setError("");
                  setMode("login");
                }}
                className="text-[#1F5A96] font-semibold hover:underline disabled:opacity-50"
              >
                Back to Sign In
              </button>
            </p>
          )}

          {mode === "login" && (
            <p className="text-center text-sm text-slate-500 mt-6">
              Don't have an account?{" "}
              <button
                disabled={loading}
                onClick={() => setMode("register")}
                className="text-[#1F5A96] font-semibold hover:underline disabled:opacity-50"
              >
                Sign up
              </button>
            </p>
          )}

          {mode === "register" && (
            <p className="text-center text-sm text-slate-500 mt-6">
              Already have an account?{" "}
              <button
                disabled={loading}
                onClick={() => setMode("login")}
                className="text-[#1F5A96] font-semibold hover:underline disabled:opacity-50"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AuthModal;
