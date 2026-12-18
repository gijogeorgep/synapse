import express from 'express';
import { uploadImage, uploadFile, uploadVideo } from '../middleware/uploadMiddleware.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import cloudinary from '../config/cloudinary.js';

const router = express.Router();

// @desc    Upload an image
// @route   POST /api/upload/image
// @access  Private
router.post('/image', protect, uploadImage.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No image file uploaded" });
    }
    res.json({
        message: "Image uploaded successfully",
        url: req.file.path, // Cloudinary URL
        public_id: req.file.filename
    });
});

// @desc    Upload a file (PDF)
// @route   POST /api/upload/file
// @access  Private
router.post('/file', protect, uploadFile.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No PDF file uploaded" });
    }

    const originalName = (req.file.originalname || "").toLowerCase();
    const ext = originalName.includes(".") ? originalName.split(".").pop() : "";

    const originalUrl = req.file.path; // Cloudinary URL to the stored asset
    const publicId = req.file.filename;

    // Prefer a PDF URL for office docs so the frontend can iframe-preview consistently.
    // Cloudinary will generate/deliver a PDF rendition when supported.
    const pdfUrl = ext && ext !== "pdf"
        ? cloudinary.url(publicId, { resource_type: "raw", format: "pdf", secure: true })
        : originalUrl;

    res.json({
        message: "File uploaded successfully",
        url: pdfUrl,
        original_url: originalUrl,
        public_id: publicId
    });
});

// @desc    Get signed Cloudinary upload parameters for direct browser-to-Cloudinary video upload
// @route   GET /api/upload/video-signature
// @access  Private (Admin/Teacher)
router.get('/video-signature', protect, authorize('admin', 'superadmin', 'teacher'), (req, res) => {
    const timestamp = Math.round(Date.now() / 1000);
    const folder = 'synapse/videos';
    const signature = cloudinary.utils.api_sign_request(
        { timestamp, folder },
        process.env.CLOUDINARY_API_SECRET
    );

    res.json({
        timestamp,
        signature,
        folder,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
    });
});

// @desc    Upload a video file (fallback for smaller videos)
// @route   POST /api/upload/video
// @access  Private (Admin/Teacher)
router.post('/video', protect, authorize('admin', 'superadmin', 'teacher'), uploadVideo.single('video'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No video file uploaded" });
    }
    res.json({
        message: "Video uploaded successfully",
        url: req.file.path,
        public_id: req.file.filename,
    });
});

export default router;
