import mongoose from "mongoose";

const liveClassAttendeeSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        default: 'Guest Student'
    },
    email: {
        type: String,
        required: [true, 'Email address is required'],
        trim: true,
        lowercase: true
    },
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true
    },
    liveClassId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LiveClass'
    },
    liveClassTitle: {
        type: String,
        trim: true,
        default: 'Live Class Session'
    },
    status: {
        type: String,
        enum: ['Pending Follow-up', 'Contacted', 'Interested', 'Enrolled', 'Dismissed'],
        default: 'Pending Follow-up'
    },
    notes: {
        type: String,
        trim: true,
        default: ''
    },
    joinedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const LiveClassAttendee = mongoose.model('LiveClassAttendee', liveClassAttendeeSchema);

export default LiveClassAttendee;
