import mongoose from "mongoose";

const lessonPositionSchema = new mongoose.Schema(
    {
        lesson: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RecordedLesson",
            required: true,
        },
        watchedSeconds: {
            type: Number,
            default: 0,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const quizScoreSchema = new mongoose.Schema(
    {
        module: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CourseModule",
            required: true,
        },
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ModuleQuiz",
            required: true,
        },
        score: {
            type: Number,
            required: true,
        },
        total: {
            type: Number,
            required: true,
        },
        percentage: {
            type: Number,
            required: true,
        },
        passed: {
            type: Boolean,
            default: false,
        },
        answers: {
            type: [Number],
            default: [],
        },
        attemptedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const courseProgressSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        completedLessons: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "RecordedLesson",
            },
        ],
        lessonPositions: [lessonPositionSchema],
        quizScores: [quizScoreSchema],
        completedModules: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "CourseModule",
            },
        ],
        lastAccessedLesson: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RecordedLesson",
        },
    },
    {
        timestamps: true,
    }
);

courseProgressSchema.index({ student: 1, course: 1 }, { unique: true });

const CourseProgress = mongoose.model("CourseProgress", courseProgressSchema);

export default CourseProgress;
