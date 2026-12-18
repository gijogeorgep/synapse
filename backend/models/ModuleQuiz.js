import mongoose from "mongoose";

const quizQuestionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: true,
    },
    options: {
        type: [String],
        required: true,
        validate: {
            validator: (arr) => Array.isArray(arr) && arr.length >= 2,
            message: "Each question must have at least 2 options",
        },
    },
    correctOptionIndex: {
        type: Number,
        required: true,
        min: 0,
    },
    explanation: {
        type: String,
        default: "",
    },
});

const moduleQuizSchema = new mongoose.Schema(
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
            unique: true,
        },
        title: {
            type: String,
            default: "Module Check Quiz",
        },
        description: {
            type: String,
            default: "",
        },
        passingPercentage: {
            type: Number,
            default: 50,
            min: 0,
            max: 100,
        },
        questions: [quizQuestionSchema],
    },
    {
        timestamps: true,
    }
);

const ModuleQuiz = mongoose.model("ModuleQuiz", moduleQuizSchema);

export default ModuleQuiz;
