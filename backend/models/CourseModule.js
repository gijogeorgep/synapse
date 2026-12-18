import mongoose from "mongoose";

const moduleMaterialSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        fileType: {
            type: String,
            enum: ["pdf", "ppt", "pptx", "doc", "docx", "xls", "xlsx", "image", "link", "note"],
            default: "pdf",
        },
        fileUrl: {
            type: String,
            required: true,
        },
        public_id: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

const courseModuleSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
            index: true,
        },
        parentModule: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CourseModule",
            default: null,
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
        materials: [moduleMaterialSchema],
        timelineOrder: [
            {
                _id: false,
                itemType: {
                    type: String,
                    enum: ["lesson", "material", "quiz"],
                    required: true,
                },
                itemId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true,
                },
            },
        ],
        isPublished: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const CourseModule = mongoose.model("CourseModule", courseModuleSchema);

export default CourseModule;
