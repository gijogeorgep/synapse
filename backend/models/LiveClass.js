import mongoose from "mongoose";

const liveClassSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Live class title is required'],
        trim: true,
        default: 'Special Live Interactive Session'
    },
    description: {
        type: String,
        trim: true,
        default: 'Join our interactive live class session with expert faculty. Ask questions and revise key concepts!'
    },
    meetingLink: {
        type: String,
        required: [true, 'Live class meeting link is required'],
        trim: true,
        default: 'https://meet.google.com'
    },
    teacherName: {
        type: String,
        trim: true,
        default: 'Senior Faculty'
    },
    teacherSubject: {
        type: String,
        trim: true,
        default: 'Subject Expert'
    },
    teacherPhotoUrl: {
        type: String,
        default: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300'
    },
    bannerImageUrl: {
        type: String,
        default: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1000'
    },
    badgeText: {
        type: String,
        default: 'LIVE CLASS NOW'
    },
    scheduledTimeText: {
        type: String,
        default: 'Live Stream Active'
    },
    scheduledDate: {
        type: Date
    },
    scheduledTime: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: false
    },
    isScrollBannerActive: {
        type: Boolean,
        default: true
    },
    linkedClassrooms: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Classroom'
        }
    ]
}, {
    timestamps: true
});

const LiveClass = mongoose.model('LiveClass', liveClassSchema);

export default LiveClass;
