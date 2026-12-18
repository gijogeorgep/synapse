import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            unique: true,
            sparse: true,
        },
        description: {
            type: String,
            default: "",
        },
        thumbnailUrl: {
            type: String,
            default: "",
        },
        thumbnailPublicId: {
            type: String,
            default: "",
        },
        subject: {
            type: String,
            default: "",
        },
        programType: {
            type: String,
            enum: ["PrimeOne", "Cluster", "PlanB", "Deep Roots", "E-Zone", "Other"],
            default: "PrimeOne",
        },
        classrooms: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Classroom",
            },
        ],
        students: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        sequentialUnlock: {
            type: Boolean,
            default: false,
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    {
        timestamps: true,
    }
);

const Course = mongoose.model("Course", courseSchema);

export default Course;
