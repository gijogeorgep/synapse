import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
    createCourse,
    getAdminCourses,
    getAdminCourseById,
    updateCourse,
    deleteCourse,
    createModule,
    updateModule,
    deleteModule,
    reorderModules,
    updateModuleTimeline,
    createLesson,
    updateLesson,
    deleteLesson,
    addModuleMaterial,
    deleteModuleMaterial,
    upsertModuleQuiz,
    deleteModuleQuiz,
    getMyCourses,
    getCourseCurriculum,
    updateLessonProgress,
    submitModuleQuiz,
} from "../controllers/courseController.js";

const router = express.Router();

// Student routes
router.get("/my", protect, getMyCourses);
router.get("/:courseId/curriculum", protect, getCourseCurriculum);
router.post("/:courseId/progress/lesson", protect, updateLessonProgress);
router.post("/:courseId/modules/:moduleId/quiz/submit", protect, submitModuleQuiz);

// Admin routes
router.get("/admin", protect, authorize("admin", "superadmin", "teacher"), getAdminCourses);
router.get("/admin/:id", protect, authorize("admin", "superadmin", "teacher"), getAdminCourseById);
router.post("/", protect, authorize("admin", "superadmin"), createCourse);
router.put("/:id", protect, authorize("admin", "superadmin"), updateCourse);
router.delete("/:id", protect, authorize("admin", "superadmin"), deleteCourse);

// Module routes
router.post("/:courseId/modules", protect, authorize("admin", "superadmin"), createModule);
router.put("/modules/:moduleId", protect, authorize("admin", "superadmin"), updateModule);
router.delete("/modules/:moduleId", protect, authorize("admin", "superadmin"), deleteModule);
router.patch("/:courseId/modules/reorder", protect, authorize("admin", "superadmin"), reorderModules);
router.patch("/modules/:moduleId/timeline", protect, authorize("admin", "superadmin"), updateModuleTimeline);

// Recorded Lesson routes
router.post("/modules/:moduleId/lessons", protect, authorize("admin", "superadmin"), createLesson);
router.put("/lessons/:lessonId", protect, authorize("admin", "superadmin"), updateLesson);
router.delete("/lessons/:lessonId", protect, authorize("admin", "superadmin"), deleteLesson);

// Module Material routes
router.post("/modules/:moduleId/materials", protect, authorize("admin", "superadmin"), addModuleMaterial);
router.delete("/modules/:moduleId/materials/:materialId", protect, authorize("admin", "superadmin"), deleteModuleMaterial);

// Module Quiz routes
router.put("/modules/:moduleId/quiz", protect, authorize("admin", "superadmin"), upsertModuleQuiz);
router.delete("/modules/:moduleId/quiz", protect, authorize("admin", "superadmin"), deleteModuleQuiz);

export default router;
