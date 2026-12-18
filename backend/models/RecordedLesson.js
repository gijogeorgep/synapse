import mongoose from "mongoose";

const recordedLessonSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
            index: true,
        },
        module: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CourseModule",
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
        },
        order: {
            type: Number,
            default: 0,
        },
        lessonType: {
            type: String,
            enum: ["video", "text"],
            default: "video",
        },
        textContent: {
            type: String,
            default: "",
        },
        videoUrl: {
            type: String,
            default: "",
        },
        videoProvider: {
            type: String,
            enum: ["cloudinary", "youtube", "vimeo", "bunny", "other"],
            default: "cloudinary",
        },
        public_id: {
            type: String,
            default: "",
        },
        durationSeconds: {
            type: Number,
            default: 0,
        },
        thumbnailUrl: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

const RecordedLesson = mongoose.model("RecordedLesson", recordedLessonSchema);

export default RecordedLesson;
