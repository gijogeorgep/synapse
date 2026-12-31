import User from "../models/User.js";
import Exam from "../models/Exam.js";
import Question from "../models/Question.js";
import Result from "../models/Result.js";
import Notification from "../models/Notification.js";
import StudentProfile from "../models/StudentProfile.js";
import TeacherProfile from "../models/TeacherProfile.js";
import Classroom from "../models/Classroom.js";
import StudyMaterial from "../models/StudyMaterial.js";
import Announcement from "../models/Announcement.js";
import AuditLog from "../models/AuditLog.js";
import { generateUniqueId } from "../utils/idGenerator.js";
import { generateInitialPassword } from "../utils/authUtils.js";
import { sendStudyMaterialEmail, sendClassroomCreatedEmail, sendExamScheduledEmail, sendExamSubmissionReminderEmail } from "../utils/emailService.js";

// @desc    Create a new user (Student or Teacher)
// @route   POST /api/admin/users
// @access  Private/Admin
export const createAdminUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phoneNumber,
      className,
      programType,
      board,
      subjects,
      uniqueId,
    } = req.body;

    if (!name || !email || !role) {
      return res
        .status(400)
        .json({
          message: "Please provide all required fields (name, email, role)",
        });
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res
        .status(400)
        .json({ message: "Please provide a valid email address" });
    }

    // Phone Number Validation (if provided) - Exactly 10 digits
    if (phoneNumber) {
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ""))) {
        return res
          .status(400)
          .json({ message: "Phone number must be exactly 10 digits" });
      }
    }

    // Only superadmin can create other admins
    if (role === "admin" && req.user.role !== "superadmin") {
      return res
        .status(403)
        .json({ message: "Only Super Admins can create admin accounts" });
    }

    // No one can create a superadmin through this route
    if (role === "superadmin") {
      return res
        .status(403)
        .json({ message: "Super Admin accounts cannot be created this way" });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    // Auto-generate Unique ID if not provided
    let finalUniqueId = uniqueId;
    if (!finalUniqueId) {
      if (role === "student") {
        // Use programType if available (for new frontend), otherwise fall back to className for backward compatibility
        const idProgram = programType || className;
        finalUniqueId = await generateUniqueId(role, idProgram);
      } else if (role === "teacher") {
        finalUniqueId = await generateUniqueId(role);
      } else if (role === "admin" || role === "superadmin") {
        finalUniqueId = await generateUniqueId(role, "Administrative");
      } else {
        finalUniqueId = await generateUniqueId(role);
      }
    }

    // Auto-generate Password if not provided
    let finalPassword = password;
    if (!finalPassword) {
      finalPassword = generateInitialPassword(name, phoneNumber);
    }

    const user = await User.create({
      name,
      email,
      password: finalPassword,
      role,
      phoneNumber,
      class: className,
      programType: programType, // Save the program type
      subjects: subjects || [],
      userType: "institutional",
      uniqueId: finalUniqueId,
      createdBy: req.user._id,
    });

    if (user) {
      // Also create their respective profiles if needed
      if (role === "student" && finalUniqueId && className && board) {
        await StudentProfile.create({
          user: user._id,
          uniqueId: finalUniqueId,
          class: className,
          board,
          phoneNumber: phoneNumber || "",
          subjects: subjects || [],
        });
      } else if (role === "teacher" && finalUniqueId) {
        await TeacherProfile.create({
          user: user._id,
          uniqueId: finalUniqueId,
          phoneNumber: phoneNumber || "",
          subjects: subjects || [],
        });
      }

      // Welcome Notification
      await Notification.create({
        recipient: user._id,
        title: "Welcome to Synapse",
        message:
          "Your account has been created successfully. Welcome to the platform!",
        type: "system",
      });

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        uniqueId: finalUniqueId,
        password: finalPassword, // Sending back so admin can share it
        userType: user.userType,
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all users (Students & Teachers, or also Admins if Super Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAdminUsers = async (req, res) => {
  try {
    let query = { role: { $nin: ["admin", "superadmin"] } };

    // If user is superadmin, they can see regular admins too (but maybe not themselves/other superadmins depending on preference)
    if (req.user.role === "superadmin") {
      query = { role: { $ne: "superadmin" } };
    }

    const users = await User.find(query)
      .select("-password")
      .populate("enrolledClassrooms")
      .sort({ createdAt: -1 });

    // Migration: Generate uniqueId for users who don't have it
    const migratedUsers = await Promise.all(
      users.map(async (u) => {
        if (!u.uniqueId) {
          u.uniqueId = await generateUniqueId(u.role, u.class);
          await u.save();
        }
        return u;
      }),
    );

    res.status(200).json(migratedUsers);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create a new Classroom
// @route   POST /api/admin/classrooms
// @access  Private/Admin
export const createClassroom = async (req, res) => {
  try {
    const {
      name,
      className,
      board,
      subjects,
      type,
      programType,
      price,
      isPublished,
      showOnHome,
      description,
      imageUrl,
      themeColor,
      teacherIds, // optional array of teacher user IDs to assign on creation
    } = req.body;

    if (!name || !programType) {
      return res
        .status(400)
        .json({ message: "Please provide classroom name and program type." });
    }

    // For E-Zone, className holds the exam type (NEET/JEE/PSC) sent from the frontend
    const isEZone = programType === "E-Zone";

    const classroom = await Classroom.create({
      name,
      programType,
      className: isEZone ? className || "NEET" : className || "10",
      board: isEZone ? "Entrance/Exam" : board || "State",
      type: type || "Other",
      price: price || 0,
      isPublished: isPublished || false,
      showOnHome: showOnHome || false,
      description: description || "",
      imageUrl: imageUrl || "",
      themeColor: themeColor || "#0891b2",
      subjects: subjects || [],
      students: [],
      teachers: teacherIds ? teacherIds.map(id => id) : [],
      createdBy: req.user._id,
    });

    // If teachers were assigned during creation, send them notification emails
    if (teacherIds && Array.isArray(teacherIds) && teacherIds.length > 0) {
      const teachers = await User.find({ _id: { $in: teacherIds } });
      const teacherEmails = teachers.map(t => t.email).filter(Boolean);
      if (teacherEmails.length > 0) {
        await sendClassroomCreatedEmail(teacherEmails, classroom.name);
      }
    }

    res.status(201).json(classroom);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all Classrooms
// @route   GET /api/admin/classrooms
// @access  Private/Admin
export const getAdminClassrooms = async (req, res) => {
  try {
    const classrooms = await Classroom.find()
      .populate("students", "name email role uniqueId phoneNumber")
      .populate("teachers", "name email role uniqueId phoneNumber");
    res.status(200).json(classrooms);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get single Classroom
// @route   GET /api/admin/classrooms/:id
// @access  Private/Admin
export const getAdminClassroomById = async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.id)
      .populate("students", "name email role uniqueId phoneNumber")
      .populate("teachers", "name email role uniqueId phoneNumber");

    if (!classroom) {
      return res.status(404).json({ message: "Classroom not found" });
    }

    res.status(200).json(classroom);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


// @desc    Update a Classroom
// @route   PATCH /api/admin/classrooms/:id
// @access  Private/Admin
export const updateClassroom = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      className,
      board,
      subjects,
      type,
      programType,
      price,
      isPublished,
      showOnHome,
      description,
      imageUrl,
      classLinks,
      themeColor,
    } = req.body;

    const classroom = await Classroom.findById(id);

    if (!classroom) {
      return res.status(404).json({ message: "Classroom not found" });
    }

    classroom.name = name || classroom.name;
    classroom.programType = programType || classroom.programType;
    classroom.type = type || classroom.type;

    const isEZone = classroom.programType === "E-Zone";

    if (!isEZone) {
      classroom.className = className || classroom.className;
      classroom.board = board || classroom.board;
    } else {
      classroom.className = className || classroom.className || "NEET";
      classroom.board = "Entrance/Exam";
    }

    if (subjects) {
      classroom.subjects = Array.isArray(subjects)
        ? subjects
        : subjects
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s);
    }

    if (price !== undefined) classroom.price = price;
    if (isPublished !== undefined) classroom.isPublished = isPublished;
    if (showOnHome !== undefined) classroom.showOnHome = showOnHome;
    if (description !== undefined) classroom.description = description;
    if (imageUrl !== undefined) classroom.imageUrl = imageUrl;
    if (classLinks !== undefined) classroom.classLinks = classLinks;
    if (themeColor !== undefined) classroom.themeColor = themeColor;

    const updatedClassroom = await classroom.save();
    res.status(200).json(updatedClassroom);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a Classroom
// @route   DELETE /api/admin/classrooms/:id
// @access  Private/Admin
export const deleteClassroom = async (req, res) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id);

    if (!classroom) {
      return res.status(404).json({ message: "Classroom not found" });
    }

    await Classroom.findByIdAndDelete(id);
    res.status(200).json({ message: "Classroom deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Assign users to a Classroom
// @route   POST /api/admin/classrooms/:id/assign
// @access  Private/Admin
export const assignUsersToClassroom = async (req, res) => {
  try {
    const { id } = req.params;
    const { userIds, role } = req.body; // role: "student" or "teacher"

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res
        .status(400)
        .json({ message: "Please provide an array of userIds" });
    }

    if (!['student', 'teacher'].includes(role)) {
      return res
        .status(400)
        .json({ message: "Invalid role specified (must be 'student' or 'teacher')" });
    }

    const classroom = await Classroom.findById(id);
    if (!classroom) {
      return res.status(404).json({ message: "Classroom not found" });
    }

    // Ensure uniqueness when adding
    const userIdStrings = userIds.map(u => u.toString());
    if (role === 'student') {
      const current = (classroom.students || []).map(s => s.toString());
      const toAdd = userIdStrings.filter(uid => !current.includes(uid));
      classroom.students = [...current, ...toAdd];
    } else {
      const current = (classroom.teachers || []).map(t => t.toString());
      const toAdd = userIdStrings.filter(uid => !current.includes(uid));
      classroom.teachers = [...current, ...toAdd];
    }

    await classroom.save();

    // Keep student enrolledClassrooms in sync
    if (role === 'student') {
      await User.updateMany(
        { _id: { $in: userIds } },
        { $addToSet: { enrolledClassrooms: classroom._id } },
      );
    }

    // Send notifications to newly assigned users
    const notificationPayloads = userIds.map(uid => ({
      recipient: uid,
      title: "Classroom Assigned",
      message: `You have been added to classroom: ${classroom.name}`,
      type: "classroom",
    }));
    if (notificationPayloads.length > 0) {
      await Notification.insertMany(notificationPayloads);
    }

    // If teachers were assigned, also send email notification
    if (role === 'teacher') {
      const teachers = await User.find({ _id: { $in: userIds } });
      const teacherEmails = teachers.map(t => t.email).filter(Boolean);
      if (teacherEmails.length > 0) {
        await sendClassroomCreatedEmail(teacherEmails, classroom.name);
      }
    }

    const updatedClassroom = await Classroom.findById(id)
      .populate('students', 'name email role uniqueId phoneNumber')
      .populate('teachers', 'name email role uniqueId phoneNumber');

    res.status(200).json(updatedClassroom);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Unassign users from a Classroom (remove students/teachers)
// @route   POST /api/admin/classrooms/:id/unassign
// @access  Private/Superadmin
export const unassignUsersFromClassroom = async (req, res) => {
  try {
    if (req.user?.role !== "superadmin") {
      return res.status(403).json({ message: "Only superadmin can unassign users" });
    }

    const { id } = req.params;
    const { userIds, role } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res
        .status(400)
        .json({ message: "Please provide an array of userIds" });
    }

    const classroom = await Classroom.findById(id);
    if (!classroom) {
      return res.status(404).json({ message: "Classroom not found" });
    }

    const userIdStrings = userIds.map((u) => u.toString());

    if (role === "student") {
      classroom.students = (classroom.students || []).filter(
        (s) => !userIdStrings.includes(s.toString()),
      );
    } else if (role === "teacher") {
      classroom.teachers = (classroom.teachers || []).filter(
        (t) => !userIdStrings.includes(t.toString()),
      );
    } else {
      return res.status(400).json({
        message:
          "Invalid role specified for unassignment (must be 'student' or 'teacher')",
      });
    }

    await classroom.save();

    // Keep user.enrolledClassrooms in sync (safe no-op if absent)
    await User.updateMany(
      { _id: { $in: userIds } },
      { $pull: { enrolledClassrooms: classroom._id } },
    );

    // Notify users about removal (optional, mirrors assignment notifications)
    const notificationPayloads = userIds.map((uid) => ({
      recipient: uid,
      title: "Classroom Updated",
      message: `You have been removed from classroom: ${classroom.name}`,
      type: "classroom",
    }));
    if (notificationPayloads.length > 0) {
      await Notification.insertMany(notificationPayloads);
    }

    const updatedClassroom = await Classroom.findById(id)
      .populate("students", "name email role uniqueId phoneNumber")
      .populate("teachers", "name email role uniqueId phoneNumber");

    res.status(200).json(updatedClassroom);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a user
// @route   PATCH /api/admin/users/:id
// @access  Private/Admin
export const updateAdminUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hierarchy Check: Admin cannot update other Admin or Super Admin
    if (
      req.user.role === "admin" &&
      (user.role === "admin" || user.role === "superadmin")
    ) {
      return res
        .status(403)
        .json({ message: "Admins cannot modify other admin accounts" });
    }

    // Email Validation
    if (req.body.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(req.body.email)) {
        return res
          .status(400)
          .json({ message: "Please provide a valid email address" });
      }
      // Check if email is already taken by another user
      const emailExists = await User.findOne({
        email: req.body.email,
        _id: { $ne: req.params.id },
      });
      if (emailExists) {
        return res
          .status(400)
          .json({ message: "Email is already in use by another user" });
      }
    }

    // Phone Number Validation - Exactly 10 digits
    if (req.body.phoneNumber) {
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(req.body.phoneNumber.replace(/\s+/g, ""))) {
        return res
          .status(400)
          .json({ message: "Phone number must be exactly 10 digits" });
      }
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.phoneNumber = req.body.phoneNumber || user.phoneNumber;
    user.class = req.body.class || user.class;

    if (req.body.isCourseCompleted !== undefined) {
      user.isCourseCompleted = req.body.isCourseCompleted;
    }

    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      uniqueId: updatedUser.uniqueId,
      phoneNumber: updatedUser.phoneNumber,
      class: updatedUser.class,
      isCourseCompleted: updatedUser.isCourseCompleted,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteAdminUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hierarchy Check: Admin cannot delete other Admin or Super Admin
    if (
      req.user.role === "admin" &&
      (user.role === "admin" || user.role === "superadmin")
    ) {
      return res
        .status(403)
        .json({ message: "Admins cannot delete other admin accounts" });
    }

    // Remove associated profiles
    if (user.role === "student") {
      await StudentProfile.findOneAndDelete({ user: user._id });
    } else if (user.role === "teacher") {
      await TeacherProfile.findOneAndDelete({ user: user._id });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Block/Unblock a user
// @route   PATCH /api/admin/users/:id/block
// @access  Private/Admin
export const blockAdminUser = async (req, res) => {
  try {
    const { isBlocked, reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isBlocked = isBlocked;
    user.blockReason = isBlocked ? reason : "";

    await user.save();

    res.status(200).json({
      message: `User ${isBlocked ? "blocked" : "unblocked"} successfully`,
      isBlocked: user.isBlocked,
      blockReason: user.blockReason,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// --- ANNOUNCEMENTS ---

// @desc    Create Announcement
// @route   POST /api/admin/announcements
export const createAnnouncement = async (req, res) => {
  try {
    const { title, content, targetRole, targetClassroom } = req.body;

    // Create Announcement record (for history/admin view)
    const announcement = await Announcement.create({
      title,
      content,
      targetRole: targetRole || "all",
      targetClassroom: targetClassroom || null,
      author: req.user._id,
    });

    // Trigger Notification in the premium system
    await Notification.create({
      title,
      message: content,
      type: "announcement",
      targetRole: targetRole || "all",
      targetClassroom: targetClassroom || null,
    });

    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get All Announcements
// @route   GET /api/admin/announcements
export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({})
      .populate("author", "name")
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete Announcement
// @route   DELETE /api/admin/announcements/:id
export const deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Announcement deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit Results (Moved to examController)

// --- BULK PROMOTIONS ---

// @desc    Promote Class
// @route   POST /api/admin/promote
export const promoteClass = async (req, res) => {
  try {
    const { classroomId, nextClass } = req.body;
    const classroom = await Classroom.findById(classroomId);
    if (!classroom)
      return res.status(404).json({ message: "Classroom not found" });

    // Update all students in this classroom
    await User.updateMany(
      { _id: { $in: classroom.students } },
      { $set: { class: nextClass } },
    );

    // Update classroom level
    classroom.className = nextClass;
    await classroom.save();

    res.json({ message: `Class successfully promoted to ${nextClass}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- RESOURCE LIBRARY ---

// @desc    Add Study Material
// @route   POST /api/admin/resources
const normalizeClassroomIds = (classroom, classrooms) => {
  const list = [];
  if (Array.isArray(classrooms)) {
    classrooms.forEach((id) => {
      if (id && typeof id === "string" && id.trim()) list.push(id.trim());
      else if (id && id._id) list.push(id._id.toString());
    });
  }
  if (classroom && typeof classroom === "string" && classroom.trim()) {
    list.push(classroom.trim());
  }
  return [...new Set(list)];
};

export const createResource = async (req, res) => {
  const {
    title,
    description,
    fileType,
    fileUrl,
    public_id,
    subject,
    board,
    classroom,
    classrooms,
    category,
    year,
  } = req.body;
  try {
    const classroomIds = normalizeClassroomIds(classroom, classrooms);
    const resource = await StudyMaterial.create({
      title,
      description,
      fileType,
      fileUrl,
      public_id,
      subject,
      board,
      classroom: classroomIds[0] || null,
      classrooms: classroomIds,
      category: category || "study_material",
      year,
      uploadedBy: req.user._id,
    });

    let studentEmails = [];
    let classroomName = "Global / All Students";

    if (classroomIds.length > 0) {
      const classroomDocs = await Classroom.find({ _id: { $in: classroomIds } }).populate("students", "email");
      const emailSet = new Set();
      const names = [];
      classroomDocs.forEach((c) => {
        names.push(c.name);
        (c.students || []).filter((st) => st != null && st.email).forEach((st) => emailSet.add(st.email));
      });
      studentEmails = Array.from(emailSet);
      classroomName = names.join(", ") || "Assigned Classrooms";

      await Promise.all(
        classroomDocs.map((c) =>
          Notification.create({
            targetClassroom: c._id,
            title: "New Material Uploaded",
            message: `${title} has been added to ${c.name}.`,
            type: "material",
          })
        )
      );
    } else {
      const allStudents = await User.find({ role: "student" }).select("email");
      studentEmails = allStudents.map((st) => st.email);
      await Notification.create({
        targetRole: "student",
        title: "New Material Uploaded",
        message: `${title} has been added to the global library.`,
        type: "material",
      });
    }

    if (studentEmails.length > 0) {
      sendStudyMaterialEmail(studentEmails, title, classroomName, category || "study_material");
    }

    res.status(201).json(resource);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Resources
// @route   GET /api/admin/resources
export const getResources = async (req, res) => {
  try {
    const resources = await StudyMaterial.find({})
      .populate("classroom", "name className")
      .populate("classrooms", "name className")
      .populate("uploadedBy", "name email role")
      .sort({ createdAt: -1 });
    res.json(resources);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Resource
// @route   PUT /api/admin/resources/:id
export const updateResource = async (req, res) => {
  try {
    const resource = await StudyMaterial.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }
    const {
      title,
      description,
      fileType,
      fileUrl,
      public_id,
      subject,
      board,
      classroom,
      classrooms,
      category,
      year,
    } = req.body;

    if (title !== undefined) resource.title = title;
    if (description !== undefined) resource.description = description;
    if (fileType !== undefined) resource.fileType = fileType;
    if (fileUrl !== undefined) resource.fileUrl = fileUrl;
    if (public_id !== undefined) resource.public_id = public_id;
    if (subject !== undefined) resource.subject = subject;
    if (board !== undefined) resource.board = board;
    if (category !== undefined) resource.category = category;
    if (year !== undefined) resource.year = year;

    if (classroom !== undefined || classrooms !== undefined) {
      const classroomIds = normalizeClassroomIds(classroom, classrooms);
      resource.classroom = classroomIds[0] || null;
      resource.classrooms = classroomIds;
    }

    await resource.save();
    const populated = await StudyMaterial.findById(resource._id)
      .populate("classroom", "name className")
      .populate("classrooms", "name className")
      .populate("uploadedBy", "name email role");

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete Resource
// @route   DELETE /api/admin/resources/:id
export const deleteResource = async (req, res) => {
  try {
    const resource = await StudyMaterial.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }
    await resource.deleteOne();
    res.json({ message: "Resource removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- AUDIT LOGS ---

// @desc    Get Audit Logs
// @route   GET /api/admin/audit-logs
export const getAuditLogs = async (req, res) => {
  try {
    const hasPaginationParams =
      req.query.page !== undefined ||
      req.query.limit !== undefined ||
      req.query.search !== undefined;

    if (!hasPaginationParams) {
      const logs = await AuditLog.find({})
        .populate("user", "name role")
        .sort({ createdAt: -1 })
        .limit(100);
      return res.json(logs);
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const search = (req.query.search || "").trim();

    const filter = {};
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      const matchingUsers = await User.find({ name: regex }).select("_id").lean();
      const userIds = matchingUsers.map((u) => u._id);
      filter.$or = [
        { action: regex },
        { details: regex },
        ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
      ];
    }

    const [total, logs] = await Promise.all([
      AuditLog.countDocuments(filter),
      AuditLog.find(filter)
        .populate("user", "name role")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    res.json({
      logs,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
