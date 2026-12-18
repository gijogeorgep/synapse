import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Classroom from "../models/Classroom.js";
import Course from "../models/Course.js";
import CourseModule from "../models/CourseModule.js";
import RecordedLesson from "../models/RecordedLesson.js";
import ModuleQuiz from "../models/ModuleQuiz.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const SAMPLE_VIDEO_1 = "https://www.w3schools.com/html/mov_bbb.mp4"; // 10s
const SAMPLE_VIDEO_2 = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"; // ~5s
const SAMPLE_PDF = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

const seed = async () => {
    await connectDB();

    // Find "test classroom 10" or fallback to any Class 10 classroom
    let classroom = await Classroom.findOne({ name: /test.*10|10.*test/i });
    if (!classroom) {
        classroom = await Classroom.findOne({ className: "10" });
    }

    if (!classroom) {
        console.log("No matching 'test classroom 10' or className '10' found. Creating course without classroom assignment (you can assign it in Admin).");
    } else {
        console.log(`Found classroom: "${classroom.name}" (${classroom._id})`);
    }

    // Remove existing seed course with same title so re-running stays clean
    const existing = await Course.findOne({ title: "Class 10 CBSE Mathematics" });
    if (existing) {
        await Promise.all([
            CourseModule.deleteMany({ course: existing._id }),
            RecordedLesson.deleteMany({ course: existing._id }),
            ModuleQuiz.deleteMany({ course: existing._id }),
            Course.deleteOne({ _id: existing._id }),
        ]);
        console.log("Cleared previous 'Class 10 CBSE Mathematics' seed.");
    }

    const course = await Course.create({
        title: "Class 10 CBSE Mathematics",
        slug: `class-10-cbse-mathematics-${Date.now().toString(36)}`,
        description:
            "Complete module-wise recorded classes, formula notes, study PDFs, and chapter MCQ practice for Class 10 CBSE Mathematics.",
        subject: "Mathematics",
        programType: classroom?.programType || "PrimeOne",
        classrooms: classroom ? [classroom._id] : [],
        sequentialUnlock: false,
        isPublished: true,
    });

    // ==================== MODULE 1 ====================
    const mod1 = await CourseModule.create({
        course: course._id,
        parentModule: null,
        title: "Module 1: Real Numbers & Polynomials",
        description: "Fundamental Theorem of Arithmetic, HCF & LCM, and Polynomial basics.",
        order: 0,
        isPublished: true,
        materials: [
            {
                title: "Module 1 Formula & Revision Sheet (PDF)",
                fileType: "pdf",
                fileUrl: SAMPLE_PDF,
            },
        ],
    });

    await RecordedLesson.create([
        {
            course: course._id,
            module: mod1._id,
            title: "Lecture 1: Fundamental Theorem of Arithmetic",
            description: "Prime factorisation method to find HCF and LCM for Class 10 CBSE.",
            order: 0,
            lessonType: "video",
            videoUrl: SAMPLE_VIDEO_1,
            videoProvider: "other",
            durationSeconds: 10,
        },
        {
            course: course._id,
            module: mod1._id,
            title: "Notes: Key Properties of Real Numbers",
            order: 1,
            lessonType: "text",
            textContent:
                "1. Fundamental Theorem of Arithmetic:\nEvery composite number can be expressed as a product of primes, and this factorisation is unique (apart from the order).\n\n2. Important Formula:\nFor any two positive integers a and b:\nHCF(a, b) × LCM(a, b) = a × b\n\n3. Irrationality Proof Tip:\nIf a prime p divides a², then p divides a (where a is a positive integer).",
        },
    ]);

    await ModuleQuiz.create({
        course: course._id,
        module: mod1._id,
        title: "Module 1 Check Quiz — Real Numbers",
        passingPercentage: 50,
        questions: [
            {
                questionText: "If HCF(26, 91) = 13, what is LCM(26, 91)?",
                options: ["182", "91", "26", "364"],
                correctOptionIndex: 0,
                explanation: "LCM = (26 × 91) / 13 = 2 × 91 = 182.",
            },
            {
                questionText: "The prime factorisation of 140 is:",
                options: ["2 × 5 × 7", "2² × 5 × 7", "2² × 5² × 7", "2 × 5² × 7"],
                correctOptionIndex: 1,
                explanation: "140 = 4 × 35 = 2² × 5 × 7.",
            },
            {
                questionText: "Which of the following is an irrational number?",
                options: ["0.25", "√16", "3 + √2", "22/7"],
                correctOptionIndex: 2,
                explanation: "The sum of a rational number (3) and an irrational number (√2) is always irrational.",
            },
        ],
    });

    // ==================== SUB-MODULE 1.1 ====================
    const subMod1 = await CourseModule.create({
        course: course._id,
        parentModule: mod1._id,
        title: "Sub-Module 1.1: Quadratic Polynomials & Zeroes",
        description: "Relationship between zeroes and coefficients of a quadratic polynomial.",
        order: 0,
        isPublished: true,
        materials: [
            {
                title: "Sub-Module 1.1 Practice Worksheet (PDF)",
                fileType: "pdf",
                fileUrl: SAMPLE_PDF,
            },
        ],
    });

    await RecordedLesson.create([
        {
            course: course._id,
            module: subMod1._id,
            title: "Lecture 1.1: Sum & Product of Zeroes",
            description: "Understanding α + β = -b/a and αβ = c/a with examples.",
            order: 0,
            lessonType: "video",
            videoUrl: SAMPLE_VIDEO_2,
            videoProvider: "other",
            durationSeconds: 6,
        },
        {
            course: course._id,
            module: subMod1._id,
            title: "Notes: Quadratic Polynomial Formulas",
            order: 1,
            lessonType: "text",
            textContent:
                "For a quadratic polynomial P(x) = ax² + bx + c (a ≠ 0) with zeroes α and β:\n\n• Sum of zeroes: α + β = -b / a\n• Product of zeroes: αβ = c / a\n• Forming a polynomial from zeroes:\n  P(x) = k [ x² - (α + β)x + αβ ]",
        },
    ]);

    await ModuleQuiz.create({
        course: course._id,
        module: subMod1._id,
        title: "Sub-Module 1.1 Quiz — Polynomials",
        passingPercentage: 50,
        questions: [
            {
                questionText: "What is the sum of zeroes of the polynomial x² - 5x + 6?",
                options: ["-5", "5", "6", "-6"],
                correctOptionIndex: 1,
                explanation: "Sum of zeroes = -b/a = -(-5)/1 = 5.",
            },
            {
                questionText: "A quadratic polynomial whose sum of zeroes is 0 and product is -9 is:",
                options: ["x² + 9", "x² - 9", "x² - 9x", "x² + 9x"],
                correctOptionIndex: 1,
                explanation: "x² - (0)x + (-9) = x² - 9.",
            },
        ],
    });

    // ==================== MODULE 2 ====================
    const mod2 = await CourseModule.create({
        course: course._id,
        parentModule: null,
        title: "Module 2: Quadratic Equations",
        description: "Solving quadratic equations by factorisation and quadratic formula.",
        order: 1,
        isPublished: true,
        materials: [
            {
                title: "Module 2 Quadratic Equations Notes (PDF)",
                fileType: "pdf",
                fileUrl: SAMPLE_PDF,
            },
        ],
    });

    await RecordedLesson.create([
        {
            course: course._id,
            module: mod2._id,
            title: "Lecture 2: Quadratic Formula & Nature of Roots",
            description: "Using discriminant D = b² - 4ac to determine nature of roots.",
            order: 0,
            lessonType: "video",
            videoUrl: SAMPLE_VIDEO_1,
            videoProvider: "other",
            durationSeconds: 10,
        },
        {
            course: course._id,
            module: mod2._id,
            title: "Notes: Discriminant & Nature of Roots",
            order: 1,
            lessonType: "text",
            textContent:
                "Standard Form: ax² + bx + c = 0 (a ≠ 0)\n\nQuadratic Formula:\nx = [ -b ± √(b² - 4ac) ] / 2a\n\nDiscriminant D = b² - 4ac:\n• D > 0 → Two distinct real roots\n• D = 0 → Two equal real roots\n• D < 0 → No real roots",
        },
    ]);

    await ModuleQuiz.create({
        course: course._id,
        module: mod2._id,
        title: "Module 2 Check Quiz — Quadratic Equations",
        passingPercentage: 50,
        questions: [
            {
                questionText: "If the discriminant D = 0 for ax² + bx + c = 0, the roots are:",
                options: [
                    "Two distinct real roots",
                    "Two equal real roots",
                    "No real roots",
                    "Imaginary roots",
                ],
                correctOptionIndex: 1,
                explanation: "When D = b² - 4ac = 0, the equation has two equal real roots (-b/2a).",
            },
            {
                questionText: "What is the discriminant of x² + 4x + 4 = 0?",
                options: ["0", "16", "32", "-16"],
                correctOptionIndex: 0,
                explanation: "D = 4² - 4(1)(4) = 16 - 16 = 0.",
            },
            {
                questionText: "The roots of x² - 7x + 12 = 0 are:",
                options: ["2, 6", "3, 4", "-3, -4", "1, 12"],
                correctOptionIndex: 1,
                explanation: "(x - 3)(x - 4) = 0 gives x = 3 and x = 4.",
            },
        ],
    });

    console.log(`Seeded course "${course.title}" (${course._id}) successfully!`);
    await mongoose.disconnect();
};

seed().catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
});
