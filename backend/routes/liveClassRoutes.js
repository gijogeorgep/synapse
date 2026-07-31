import express from "express";
import LiveClass from "../models/LiveClass.js";
import LiveClassAttendee from "../models/LiveClassAttendee.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Helper to ensure at least one default LiveClass exists
const getOrCreateSingletonLiveClass = async () => {
    let liveClass = await LiveClass.findOne({});
    if (!liveClass) {
        liveClass = await LiveClass.create({
            title: "Special Live Interactive Session",
            description: "Join our interactive live class session with expert faculty. Ask questions and revise key concepts!",
            meetingLink: "https://meet.google.com",
            teacherName: "Senior Faculty",
            teacherSubject: "Subject Expert",
            teacherPhotoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300",
            bannerImageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1000",
            badgeText: "LIVE CLASS NOW",
            scheduledTimeText: "Live Stream Active",
            isActive: false
        });
    }
    return liveClass;
};

// ==========================================
// PUBLIC ROUTES
// ==========================================

/**
 * @desc    Get active live class details for student portal / public
 * @route   GET /api/live-class/active
 * @access  Public
 */
router.get("/active", async (req, res) => {
    try {
        const liveClasses = await LiveClass.find({ 
            isActive: true,
            $or: [
                { linkedClassrooms: { $exists: false } },
                { linkedClassrooms: { $size: 0 } },
                { linkedClassrooms: null }
            ]
        })
            .populate('linkedClassrooms', 'name className board programType')
            .sort({ updatedAt: -1 });
        if (liveClasses && liveClasses.length > 0) {
            return res.json({
                active: true,
                count: liveClasses.length,
                liveClasses,
                liveClass: liveClasses[0]
            });
        }
        res.json({ active: false, count: 0, liveClasses: [], liveClass: null });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Record student attendee lead when joining live class
 * @route   POST /api/live-class/attendee
 * @access  Public
 */
router.post("/attendee", async (req, res) => {
    try {
        const { name, email, phoneNumber, liveClassId, liveClassTitle } = req.body;

        if (!email || !phoneNumber) {
            return res.status(400).json({ message: "Email and Phone Number are required." });
        }

        const attendee = await LiveClassAttendee.create({
            name: name?.trim() || "Guest Student",
            email: email.trim(),
            phoneNumber: phoneNumber.trim(),
            liveClassId: liveClassId || null,
            liveClassTitle: liveClassTitle || "Live Interactive Session"
        });

        res.status(201).json({ success: true, message: "Attendee registered successfully", attendee });
    } catch (error) {
        console.error("Error recording live class attendee:", error);
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// ADMIN ROUTES - LIVE CLASSES MANAGEMENT
// ==========================================

/**
 * @desc    Get all live class configurations for Admin
 * @route   GET /api/live-class/admin/all
 * @access  Private/Admin/SuperAdmin
 */
router.get("/admin/all", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        await getOrCreateSingletonLiveClass();
        const liveClasses = await LiveClass.find({})
            .populate('linkedClassrooms', 'name className board programType')
            .sort({ createdAt: -1 });
        res.json(liveClasses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Get single live class configuration for Admin (Legacy compatibility)
 * @route   GET /api/live-class/admin
 * @access  Private/Admin/SuperAdmin
 */
router.get("/admin", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const liveClass = await getOrCreateSingletonLiveClass();
        res.json(liveClass);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Create a new Live Class link configuration
 * @route   POST /api/live-class/admin/create
 * @access  Private/Admin/SuperAdmin
 */
router.post("/admin/create", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const {
            title,
            description,
            meetingLink,
            teacherName,
            teacherSubject,
            teacherPhotoUrl,
            bannerImageUrl,
            badgeText,
            scheduledTimeText,
            scheduledDate,
            scheduledTime,
            isActive,
            isScrollBannerActive,
            linkedClassrooms
        } = req.body;

        if (!title || !meetingLink) {
            return res.status(400).json({ message: "Title and Meeting Link are required." });
        }

        const newClass = await LiveClass.create({
            title,
            description: description || "Join our interactive live class session with expert faculty.",
            meetingLink,
            teacherName: teacherName || "Senior Faculty",
            teacherSubject: teacherSubject || "Subject Expert",
            teacherPhotoUrl: teacherPhotoUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300",
            bannerImageUrl: bannerImageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1000",
            badgeText: badgeText || "LIVE CLASS NOW",
            scheduledTimeText: scheduledTimeText || "Live Stream Active",
            scheduledDate: scheduledDate || null,
            scheduledTime: scheduledTime || "",
            isActive: Boolean(isActive),
            isScrollBannerActive: isScrollBannerActive !== undefined ? Boolean(isScrollBannerActive) : true,
            linkedClassrooms: Array.isArray(linkedClassrooms) ? linkedClassrooms : []
        });

        const populated = await newClass.populate('linkedClassrooms', 'name className board programType');
        res.status(201).json(populated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Update a specific Live Class configuration
 * @route   PUT /api/live-class/admin/:id
 * @access  Private/Admin/SuperAdmin
 */
router.put("/admin/:id", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const liveClass = await LiveClass.findById(req.params.id);
        if (!liveClass) {
            return res.status(404).json({ message: "Live Class not found" });
        }

        const {
            title,
            description,
            meetingLink,
            teacherName,
            teacherSubject,
            teacherPhotoUrl,
            bannerImageUrl,
            badgeText,
            scheduledTimeText,
            scheduledDate,
            scheduledTime,
            isActive,
            isScrollBannerActive,
            linkedClassrooms
        } = req.body;

        if (title !== undefined) liveClass.title = title;
        if (description !== undefined) liveClass.description = description;
        if (meetingLink !== undefined) liveClass.meetingLink = meetingLink;
        if (teacherName !== undefined) liveClass.teacherName = teacherName;
        if (teacherSubject !== undefined) liveClass.teacherSubject = teacherSubject;
        if (teacherPhotoUrl !== undefined) liveClass.teacherPhotoUrl = teacherPhotoUrl;
        if (bannerImageUrl !== undefined) liveClass.bannerImageUrl = bannerImageUrl;
        if (badgeText !== undefined) liveClass.badgeText = badgeText;
        if (scheduledTimeText !== undefined) liveClass.scheduledTimeText = scheduledTimeText;
        if (scheduledDate !== undefined) liveClass.scheduledDate = scheduledDate || null;
        if (scheduledTime !== undefined) liveClass.scheduledTime = scheduledTime || "";
        if (isActive !== undefined) liveClass.isActive = Boolean(isActive);
        if (isScrollBannerActive !== undefined) liveClass.isScrollBannerActive = Boolean(isScrollBannerActive);
        if (linkedClassrooms !== undefined) liveClass.linkedClassrooms = Array.isArray(linkedClassrooms) ? linkedClassrooms : [];

        const updated = await liveClass.save();
        await updated.populate('linkedClassrooms', 'name className board programType');
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Update single Live Class (Legacy PUT /api/live-class/admin)
 * @route   PUT /api/live-class/admin
 * @access  Private/Admin/SuperAdmin
 */
router.put("/admin", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        let liveClass = await getOrCreateSingletonLiveClass();

        const {
            title,
            description,
            meetingLink,
            teacherName,
            teacherSubject,
            teacherPhotoUrl,
            bannerImageUrl,
            badgeText,
            scheduledTimeText,
            scheduledDate,
            scheduledTime,
            isActive
        } = req.body;

        if (title !== undefined) liveClass.title = title;
        if (description !== undefined) liveClass.description = description;
        if (meetingLink !== undefined) liveClass.meetingLink = meetingLink;
        if (teacherName !== undefined) liveClass.teacherName = teacherName;
        if (teacherSubject !== undefined) liveClass.teacherSubject = teacherSubject;
        if (teacherPhotoUrl !== undefined) liveClass.teacherPhotoUrl = teacherPhotoUrl;
        if (bannerImageUrl !== undefined) liveClass.bannerImageUrl = bannerImageUrl;
        if (badgeText !== undefined) liveClass.badgeText = badgeText;
        if (scheduledTimeText !== undefined) liveClass.scheduledTimeText = scheduledTimeText;
        if (scheduledDate !== undefined) liveClass.scheduledDate = scheduledDate || null;
        if (scheduledTime !== undefined) liveClass.scheduledTime = scheduledTime || "";
        if (isActive !== undefined) liveClass.isActive = isActive;

        const updated = await liveClass.save();
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Toggle live class active status ON/OFF for a specific class
 * @route   PATCH /api/live-class/admin/:id/toggle
 * @access  Private/Admin/SuperAdmin
 */
router.patch("/admin/:id/toggle", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const liveClass = await LiveClass.findById(req.params.id);
        if (!liveClass) {
            return res.status(404).json({ message: "Live class not found" });
        }

        const nextStatus = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !liveClass.isActive;

        liveClass.isActive = nextStatus;
        const updated = await liveClass.save();
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Toggle single live class active status ON/OFF (Legacy)
 * @route   PATCH /api/live-class/admin/toggle
 * @access  Private/Admin/SuperAdmin
 */
router.patch("/admin/toggle", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        let liveClass = await getOrCreateSingletonLiveClass();

        if (req.body.isActive !== undefined) {
            liveClass.isActive = Boolean(req.body.isActive);
        } else {
            liveClass.isActive = !liveClass.isActive;
        }

        const updated = await liveClass.save();
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Delete a live class configuration
 * @route   DELETE /api/live-class/admin/:id
 * @access  Private/Admin/SuperAdmin
 */
router.delete("/admin/:id", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const liveClass = await LiveClass.findById(req.params.id);
        if (!liveClass) {
            return res.status(404).json({ message: "Live Class not found" });
        }

        await liveClass.deleteOne();
        res.json({ message: "Live Class deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Get active live class(es) for a specific classroom (for students/teachers)
 * @route   GET /api/live-class/classroom/:classroomId
 * @access  Private
 */
router.get("/classroom/:classroomId", protect, async (req, res) => {
    try {
        const { classroomId } = req.params;
        // Find active live classes that are linked to this classroom
        const liveClasses = await LiveClass.find({
            isActive: true,
            linkedClassrooms: classroomId
        }).populate('linkedClassrooms', 'name className board programType').sort({ updatedAt: -1 });

        if (liveClasses && liveClasses.length > 0) {
            return res.json({
                active: true,
                count: liveClasses.length,
                liveClasses,
                liveClass: liveClasses[0]
            });
        }
        res.json({ active: false, count: 0, liveClasses: [], liveClass: null });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==========================================
// ADMIN ROUTES - ATTENDEE LEADS & FOLLOW-UP
// ==========================================

/**
 * @desc    Get all live class attendee leads for Admin
 * @route   GET /api/live-class/admin/attendees
 * @access  Private/Admin/SuperAdmin
 */
router.get("/admin/attendees", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const attendees = await LiveClassAttendee.find({}).sort({ joinedAt: -1 });
        res.json(attendees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Update attendee lead status or notes
 * @route   PATCH /api/live-class/admin/attendees/:id
 * @access  Private/Admin/SuperAdmin
 */
router.patch("/admin/attendees/:id", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const attendee = await LiveClassAttendee.findById(req.params.id);
        if (!attendee) {
            return res.status(404).json({ message: "Attendee lead not found" });
        }

        const { status, notes } = req.body;
        if (status !== undefined) attendee.status = status;
        if (notes !== undefined) attendee.notes = notes;

        const updated = await attendee.save();
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

/**
 * @desc    Delete an attendee lead
 * @route   DELETE /api/live-class/admin/attendees/:id
 * @access  Private/Admin/SuperAdmin
 */
router.delete("/admin/attendees/:id", protect, authorize("admin", "superadmin"), async (req, res) => {
    try {
        const attendee = await LiveClassAttendee.findById(req.params.id);
        if (!attendee) {
            return res.status(404).json({ message: "Attendee lead not found" });
        }

        await attendee.deleteOne();
        res.json({ message: "Attendee record deleted" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
