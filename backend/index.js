import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import authRoutes from "./routes/authRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import examRoutes from "./routes/examRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import classroomRoutes from "./routes/classroomRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import programRoutes from "./routes/programRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import sitemapRoutes from "./routes/sitemapRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import lessonReportRoutes from "./routes/lessonReportRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import careerRoutes from "./routes/careerRoutes.js";
import liveClassRoutes from "./routes/liveClassRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";

dotenv.config();

const app = express();
// Serve static files from the "public" folder
app.use(express.static(path.join(__dirname, "public")));

// Connect to Database
connectDB();

// Middleware
const allowedOrigins = [
    "https://synapseeduhub.com",
    "https://www.synapseeduhub.com",
    "https://admin.synapseeduhub.com",
    "https://api.razorpay.com",
    "http://localhost:5173",  // frontend dev
    "http://localhost:5174",  // admin dev
    "http://localhost:5175",  // extra Vite dev port
    "http://localhost:4173",  // frontend preview
    "http://localhost:4174",  // admin preview
    "http://localhost:3000",
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, curl, etc)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        // Dev convenience: allow localhost/127.0.0.1 on any port when not in production
        if (process.env.NODE_ENV !== "production") {
            try {
                const url = new URL(origin);
                const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1";
                if (url.protocol === "http:" && isLocalhost) return callback(null, true);
            } catch {
                // ignore invalid Origin values and fall through to deny
            }
        }
        // Fallback: allow all if FRONTEND_URL env is "*"
        if (process.env.FRONTEND_URL === "*") return callback(null, true);
        return callback(new Error(`CORS: Origin ${origin} not allowed`), false);
    },
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/classrooms", classroomRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/programs", programRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/lesson-reports", lessonReportRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/enquiry", enquiryRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/careers", careerRoutes);
app.use("/api/live-class", liveClassRoutes);
app.use("/api/courses", courseRoutes);

app.use("/api/sitemap", sitemapRoutes);
app.use("/", sitemapRoutes); // Allow /sitemap.xml at root level

app.get("/", (req, res) => {
    res.send("API is running...");
});

// API 404 handler (return JSON instead of Express default HTML)
app.use("/api", (req, res) => {
    res.status(404).json({
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Global error handler — must have 4 arguments for Express to treat it as error middleware
app.use((err, req, res, next) => {
    // body-parser JSON parse failure (malformed request body)
    if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
        return res.status(400).json({
            message: "Invalid JSON in request body. Please send a properly formatted JSON object.",
        });
    }
    console.error("Unhandled server error:", err);
    res.status(500).json({ message: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
