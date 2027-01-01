import express from "express";
import {
    createAdminUser,
    getAdminUsers,
    updateAdminUser,
    deleteAdminUser,
    blockAdminUser,
    createClassroom,
    getAdminClassrooms,
    getAdminClassroomById,
    updateClassroom,
    deleteClassroom,
    assignUsersToClassroom,
    unassignUsersFromClassroom,
    createAnnouncement,
    getAnnouncements,
    deleteAnnouncement,
    promoteClass,
    createResource,
    getResources,
    deleteResource,
    getAuditLogs,
} from "../controllers/adminController.js";
import { 
    createExam, 
    createExamWithQuestions,
    getExams,
    submitResults
} from "../controllers/examController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { logAdminAction } from "../middleware/auditMiddleware.js";
import {
    getAdminPayments,
    getAdminPaymentStats,
    getAdminSubscriptions,
    createAdminSubscription,
    cancelAdminSubscription,
    createManualPayment,
    deleteAdminPayment,
    createExpense,
    getExpenses,
    deleteExpense,
    updateExpense
} from "../controllers/paymentController.js";

import {
    getCampaignRecipients,
    previewCampaignEmail,
    sendTestCampaign,
    sendBulkCampaign,
} from "../controllers/emailCampaignController.js";

const router = express.Router();

// Apply middleware to all routes in this file
router.use(protect);
router.use(authorize("admin", "superadmin"));

// User management routes
router.route("/users")
    .post(
        logAdminAction("Create Admin User", (req) => {
            const email = req?.body?.email ? ` (${req.body.email})` : "";
            const role = req?.body?.role ? ` role=${req.body.role}` : "";
            return `Created admin user${email}.${role}`.trim();
        }),
        createAdminUser,
    )
    .get(getAdminUsers);

router.route("/users/:id")
    .patch(
        logAdminAction("Update Admin User", (req) => {
            const changedFields = Object.keys(req?.body || {}).filter((k) => k !== "id");
            const fieldsText = changedFields.length ? changedFields.join(", ") : "unknown fields";
            return `Updated user ${req.params.id}. Fields: ${fieldsText}`;
        }),
        updateAdminUser,
    )
    .delete(
        logAdminAction("Delete Admin User", (req) => `Deleted user ${req.params.id}`),
        deleteAdminUser,
    );

router.route("/users/:id/block")
    .patch(
        logAdminAction("Block/Unblock Admin User", (req) => `Toggled block status for user ${req.params.id}`),
        blockAdminUser,
    );

// Classroom management routes
router.route("/classrooms")
    .post(
        logAdminAction("Create Classroom", (req) => {
            const name = req?.body?.name || req?.body?.className || "";
            return name ? `Created classroom: ${name}` : "Created classroom";
        }),
        createClassroom,
    )
    .get(getAdminClassrooms);

router.route("/classrooms/:id")
    .get(getAdminClassroomById)
    .patch(
        logAdminAction("Update Classroom", (req) => {
            const changedFields = Object.keys(req?.body || {}).filter((k) => k !== "id");
            const fieldsText = changedFields.length ? changedFields.join(", ") : "unknown fields";
            return `Updated classroom ${req.params.id}. Fields: ${fieldsText}`;
        }),
        updateClassroom,
    )
    .delete(
        logAdminAction("Delete Classroom", (req) => `Deleted classroom ${req.params.id}`),
        deleteClassroom,
    );

router.route("/classrooms/:id/assign")
    .post(
        logAdminAction("Assign Users To Classroom", (req) => {
            const count = Array.isArray(req?.body?.userIds) ? req.body.userIds.length : undefined;
            const suffix = typeof count === "number" ? ` (${count} users)` : "";
            return `Assigned users to classroom ${req.params.id}${suffix}`;
        }),
        assignUsersToClassroom,
    );

router.route("/classrooms/:id/unassign")
    .post(
        logAdminAction("Unassign Users From Classroom", (req) => {
            const count = Array.isArray(req?.body?.userIds) ? req.body.userIds.length : undefined;
            const role = req?.body?.role ? ` role=${req.body.role}` : "";
            const suffix = typeof count === "number" ? ` (${count} users)` : "";
            return `Unassigned users from classroom ${req.params.id}${suffix}${role}`.trim();
        }),
        unassignUsersFromClassroom,
    );

// --- Advanced Admin Routes ---

// Announcements
router.route("/announcements")
    .post(
        logAdminAction("Create Announcement", (req) => {
            const title = req?.body?.title ? `: ${req.body.title}` : "";
            return `Created announcement${title}`;
        }),
        createAnnouncement,
    )
    .get(getAnnouncements);
router.delete(
    "/announcements/:id",
    logAdminAction("Delete Announcement", (req) => `Deleted announcement ${req.params.id}`),
    deleteAnnouncement,
);

// Exams & Results
router.route("/exams")
    .post(
        logAdminAction("Create Exam", (req) => {
            const subject = req?.body?.subject ? ` subject=${req.body.subject}` : "";
            const classLevel = req?.body?.classLevel ? ` class=${req.body.classLevel}` : "";
            return `Created exam.${subject}${classLevel}`.trim();
        }),
        createExam,
    )
    .get(getExams);
router.post(
    "/exams/bulk",
    logAdminAction("Create Bulk Exam", (req) => {
        const count = Array.isArray(req?.body?.exams) ? req.body.exams.length : undefined;
        const suffix = typeof count === "number" ? ` (${count} exams)` : "";
        return `Created bulk exams${suffix}`;
    }),
    createExamWithQuestions,
);
router.post(
    "/results",
    logAdminAction("Submit Results", (req) => {
        const examId = req?.body?.examId ? ` examId=${req.body.examId}` : "";
        return `Submitted results.${examId}`.trim();
    }),
    submitResults,
);

// Bulk Promotions
router.post(
    "/promote",
    logAdminAction("Bulk Promotions", (req) => {
        const classroomId = req?.body?.classroomId ? ` classroomId=${req.body.classroomId}` : "";
        const fromRole = req?.body?.fromRole ? ` from=${req.body.fromRole}` : "";
        const toRole = req?.body?.toRole ? ` to=${req.body.toRole}` : "";
        return `Bulk promotion.${classroomId}${fromRole}${toRole}`.trim();
    }),
    promoteClass,
);

// Resource Library
router.route("/resources")
    .post(
        logAdminAction("Create Resource", (req) => {
            const title = req?.body?.title ? `: ${req.body.title}` : "";
            return `Created resource${title}`;
        }),
        createResource,
    )
    .get(getResources);
router.delete(
    "/resources/:id",
    logAdminAction("Delete Resource", (req) => `Deleted resource ${req.params.id}`),
    deleteResource,
);

// Audit Logs - Restricted to Super Admin
router.get("/audit-logs", authorize("superadmin"), getAuditLogs);

// Payment & Subscription Management
router.get("/payments", getAdminPayments);
router.post(
    "/payments/manual",
    logAdminAction("Record Offline Payment", (req) => {
        const name = req?.body?.studentName ? ` studentName=${req.body.studentName}` : "";
        const id = req?.body?.studentId ? ` studentId=${req.body.studentId}` : "";
        const amount = req?.body?.amount ? ` amount=${req.body.amount}` : "";
        return `Recorded manual offline payment.${name}${id}${amount}`.trim();
    }),
    createManualPayment
);
router.delete(
    "/payments/:id",
    logAdminAction("Delete Payment Record", (req, res) => res?.locals?.auditDetails || `Deleted payment record ${req.params.id}`),
    deleteAdminPayment
);
router.get("/payments/stats", getAdminPaymentStats);
router.route("/subscriptions")
    .get(getAdminSubscriptions)
    .post(
        logAdminAction("Create Subscription", (req) => {
            const student = req?.body?.student ? ` student=${req.body.student}` : "";
            const type = req?.body?.type ? ` type=${req.body.type}` : "";
            return `Manually granted subscription.${student}${type}`.trim();
        }),
        createAdminSubscription
    );

router.delete(
    "/subscriptions/:id",
    logAdminAction("Cancel Subscription", (req) => `Manually cancelled subscription ${req.params.id}`),
    cancelAdminSubscription
);

// Expense Management
router.route("/expenses")
    .get(getExpenses)
    .post(
        logAdminAction("Create Expense", (req) => {
            const title = req?.body?.title ? ` title=${req.body.title}` : "";
            const amount = req?.body?.amount ? ` amount=${req.body.amount}` : "";
            return `Recorded expense.${title}${amount}`.trim();
        }),
        createExpense
    );
router.route("/expenses/:id")
    .delete(
        logAdminAction("Delete Expense", (req, res) => res?.locals?.auditDetails || `Deleted expense record ${req.params.id}`),
        deleteExpense
    )
    .put(
        logAdminAction("Update Expense", (req) => {
            const title = req?.body?.title ? ` title=${req.body.title}` : "";
            const amount = req?.body?.amount ? ` amount=${req.body.amount}` : "";
            return `Updated expense record ${req.params.id}.${title}${amount}`.trim();
        }),
        updateExpense
    );

// Email Campaigns
router.get("/email-campaigns/recipients", getCampaignRecipients);
router.post("/email-campaigns/preview", previewCampaignEmail);
router.post(
    "/email-campaigns/test",
    logAdminAction("Send Test Email Campaign", (req) => `Sent test email campaign: ${req?.body?.subject || "Untitled"}`),
    sendTestCampaign
);
router.post(
    "/email-campaigns/send",
    logAdminAction("Send Bulk Email Campaign", (req) => {
        const count = Array.isArray(req?.body?.recipientIds) ? req.body.recipientIds.length : 0;
        return `Sent bulk email campaign "${req?.body?.subject || "Untitled"}" to ${count} recipient(s)`;
    }),
    sendBulkCampaign
);

export default router;
