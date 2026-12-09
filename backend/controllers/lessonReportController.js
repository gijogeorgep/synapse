import LessonReport from "../models/LessonReport.js";
import Classroom from "../models/Classroom.js";
import TeacherProfile from "../models/TeacherProfile.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { sendTutorMilestoneEmail } from "../utils/emailService.js";

// @desc    Create a new lesson report
// @route   POST /api/lesson-reports
// @access  Private (Teacher/Admin/SuperAdmin)
export const createLessonReport = async (req, res) => {
  try {
    const {
      date,
      subject,
      faculty,
      time,
      duration,
      chapter,
      topic,
      remark,
      class: className,
    } = req.body;

    const report = await LessonReport.create({
      date,
      subject,
      faculty,
      time,
      duration,
      chapter,
      topic,
      remark,
      class: className,
      teacher: req.user._id,
    });

    // Milestone Check Logic
    try {
      const allReports = await LessonReport.find({ teacher: req.user._id }, "duration");
      let totalMinutes = 0;
      allReports.forEach((r) => {
        const d = r.duration || "";
        const hrMatch = d.match(/(\d+)\s*Hr/i);
        const minMatch = d.match(/(\d+)\s*Min/i);
        if (hrMatch) totalMinutes += parseInt(hrMatch[1]) * 60;
        if (minMatch) totalMinutes += parseInt(minMatch[1]);
      });
      const totalHours = totalMinutes / 60;

      const profile = await TeacherProfile.findOne({ user: req.user._id }).populate('user');
      
      if (profile) {
        let milestoneReached = null;

        if (totalHours >= 100 && !profile.milestones?.hundredHours) {
          milestoneReached = 100;
          profile.milestones = { ...profile.milestones, hundredHours: true };
        } else if (totalHours >= 50 && totalHours < 100 && !profile.milestones?.fiftyHours) {
          milestoneReached = 50;
          profile.milestones = { ...profile.milestones, fiftyHours: true };
        }

        if (milestoneReached) {
          await profile.save();
          // Send Email
          if (profile.user?.email) {
            await sendTutorMilestoneEmail(profile.user.email, profile.user.name, milestoneReached);
          }
          // Create In-App Notification
          await Notification.create({
            recipient: req.user._id,
            targetRole: 'teacher',
            title: '🎉 Incredible Milestone Reached!',
            message: `Congratulations ${profile.user?.name || 'Tutor'}! You have officially completed ${milestoneReached} hours of teaching on Synapse EduHub. Thank you for your dedication and outstanding support to our students!`,
            type: 'system',
          });
        }
      }
    } catch (milestoneErr) {
      console.error('Error processing teaching milestones:', milestoneErr);
    }

    res.status(201).json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all lesson reports
// @route   GET /api/lesson-reports
// @access  Private
export const getLessonReports = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "student") {
      // Students: only see reports from classrooms they are enrolled in
      const studentClassrooms = await Classroom.find({ students: req.user._id });
      const enrolledClassNames = studentClassrooms.map((c) => c.name);

      if (req.query.class) {
        if (enrolledClassNames.includes(req.query.class)) {
          query.class = req.query.class;
        } else {
          return res.json([]);
        }
      } else {
        query.class = { $in: enrolledClassNames };
      }

    } else if (req.user.role === "teacher") {
      // Teachers: only see reports from classrooms they are assigned to
      const teacherClassrooms = await Classroom.find({ teachers: req.user._id });
      const assignedClassNames = teacherClassrooms.map((c) => c.name);

      if (req.query.class) {
        // Verify the requested class belongs to this teacher
        const className = req.query.class.trim();
        const isAssigned = assignedClassNames.some(
          (n) => n.toLowerCase() === className.toLowerCase()
        );
        if (!isAssigned) {
          return res.json([]);
        }
        query.class = { $regex: new RegExp(`^${className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
      } else {
        // All tab: restrict to only their assigned classrooms
        query.class = { $in: assignedClassNames };
      }

    } else if (req.query.class) {
      // Admins/SuperAdmins: optionally filter by class
      const className = req.query.class.trim();
      query.class = { $regex: new RegExp(`^${className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
    }
    // Admins with no class query: return all

    const reports = await LessonReport.find(query)
      .populate("teacher", "name")
      .sort({ date: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @desc    Delete a lesson report
// @route   DELETE /api/lesson-reports/:id
// @access  Private (Owner or Admin)
export const deleteLessonReport = async (req, res) => {
  try {
    const report = await LessonReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    // Check ownership or admin status
    if (
      report.teacher.toString() !== req.user._id.toString() &&
      !["admin", "superadmin"].includes(req.user.role)
    ) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await report.deleteOne();
    res.json({ message: "Report removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a lesson report
// @route   PUT /api/lesson-reports/:id
// @access  Private (Owner or Admin)
export const updateLessonReport = async (req, res) => {
  try {
    const report = await LessonReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    // Check ownership or admin status
    if (
      report.teacher.toString() !== req.user._id.toString() &&
      !["admin", "superadmin"].includes(req.user.role)
    ) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const {
      date,
      subject,
      faculty,
      time,
      duration,
      chapter,
      topic,
      remark,
      class: className,
    } = req.body;

    report.date = date || report.date;
    report.subject = subject || report.subject;
    report.faculty = faculty || report.faculty;
    report.time = time || report.time;
    report.duration = duration || report.duration;
    report.chapter = chapter || report.chapter;
    report.topic = topic || report.topic;
    report.remark = remark !== undefined ? remark : report.remark;
    report.class = className || report.class;

    const updatedReport = await report.save();
    res.json(updatedReport);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get lesson report statistics for admin dashboard
// @route   GET /api/lesson-reports/stats
// @access  Private (Admin/SuperAdmin)
export const getLessonStats = async (req, res) => {
  try {
    const stats = await LessonReport.aggregate([
      {
        $facet: {
          byFaculty: [
            { $group: { _id: "$faculty", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ],
          bySubject: [
            { $group: { _id: "$subject", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ],
          byClass: [
            { $group: { _id: "$class", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ],
          byDate: [
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: -1 } },
            { $limit: 30 }, // Last 30 days of activity
            { $sort: { _id: 1 } },
          ],
        },
      },
    ]);

    const result = stats[0];

    // Calculate Time-based stats (Parsing duration strings like "1 Hr 30 Mins")
    const allReports = await LessonReport.find({}, "faculty duration subject");
    const timeByFaculty = {};
    const timeBySubject = {};

    allReports.forEach((report) => {
      const duration = report.duration || "";
      let minutes = 0;
      const hrMatch = duration.match(/(\d+)\s*Hr/);
      const minMatch = duration.match(/(\d+)\s*Min/);
      if (hrMatch) minutes += parseInt(hrMatch[1]) * 60;
      if (minMatch) minutes += parseInt(minMatch[1]);

      if (report.faculty) {
        if (!timeByFaculty[report.faculty]) timeByFaculty[report.faculty] = 0;
        timeByFaculty[report.faculty] += minutes;
      }

      if (report.subject) {
        if (!timeBySubject[report.subject]) timeBySubject[report.subject] = { total: 0, count: 0 };
        timeBySubject[report.subject].total += minutes;
        timeBySubject[report.subject].count += 1;
      }
    });

    result.timeByFaculty = Object.keys(timeByFaculty)
      .map((f) => ({
        _id: f,
        minutes: timeByFaculty[f],
        hours: Math.round((timeByFaculty[f] / 60) * 10) / 10,
      }))
      .sort((a, b) => b.minutes - a.minutes);

    result.timeBySubject = Object.keys(timeBySubject)
      .map((s) => ({
        _id: s,
        avgMinutes: Math.round(timeBySubject[s].total / timeBySubject[s].count),
        totalHours: Math.round((timeBySubject[s].total / 60) * 10) / 10,
      }))
      .sort((a, b) => b.totalHours - a.totalHours);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get lesson report statistics for teacher's own dashboard
// @route   GET /api/lesson-reports/my-stats
// @access  Private (Teacher/Admin/SuperAdmin)
export const getTeacherLessonStats = async (req, res) => {
  try {
    const teacherId = req.user._id;

    const stats = await LessonReport.aggregate([
      { $match: { teacher: teacherId } },
      {
        $facet: {
          bySubject: [
            { $group: { _id: "$subject", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ],
          byClass: [
            { $group: { _id: "$class", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ],
          byDate: [
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: -1 } },
            { $limit: 30 },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ]);

    const result = stats[0] || { bySubject: [], byClass: [], byDate: [] };

    // Calculate Time-based stats specifically for this teacher
    const allReports = await LessonReport.find({ teacher: teacherId }, "duration subject class date chapter topic");
    
    let totalMinutes = 0;
    const timeByClass = {};
    const timeBySubject = {};
    
    allReports.forEach((report) => {
      const duration = report.duration || "";
      let minutes = 0;
      const hrMatch = duration.match(/(\d+)\s*Hr/i);
      const minMatch = duration.match(/(\d+)\s*Min/i);
      if (hrMatch) minutes += parseInt(hrMatch[1]) * 60;
      if (minMatch) minutes += parseInt(minMatch[1]);

      totalMinutes += minutes;

      if (report.class) {
        if (!timeByClass[report.class]) timeByClass[report.class] = 0;
        timeByClass[report.class] += minutes;
      }

      if (report.subject) {
        if (!timeBySubject[report.subject]) timeBySubject[report.subject] = 0;
        timeBySubject[report.subject] += minutes;
      }
    });

    result.totalLessons = allReports.length;
    result.totalMinutes = totalMinutes;
    result.totalHours = Math.round((totalMinutes / 60) * 10) / 10;

    result.timeByClass = Object.keys(timeByClass).map((c) => ({
      class: c,
      minutes: timeByClass[c],
      hours: Math.round((timeByClass[c] / 60) * 10) / 10,
      count: (result.byClass.find((x) => x._id === c) || {}).count || 0,
    })).sort((a, b) => b.minutes - a.minutes);

    result.timeBySubject = Object.keys(timeBySubject).map((s) => ({
      subject: s,
      minutes: timeBySubject[s],
      hours: Math.round((timeBySubject[s] / 60) * 10) / 10,
      count: (result.bySubject.find((x) => x._id === s) || {}).count || 0,
    })).sort((a, b) => b.minutes - a.minutes);

    // Get recent 5 lesson logs for quick dashboard listing
    result.recentLessons = allReports
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

