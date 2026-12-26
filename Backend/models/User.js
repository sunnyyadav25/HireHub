
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        // Basic Account Information
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ["jobseeker", "employer", "admin"],
            default: "jobseeker"
        },

        // Personal Information
        phone: {
            type: String,
            default: ""
        },

        location: {
            type: String,
            default: ""
        },

        profileImage: {
            type: String,
            default: ""
        },

        profileImagePublicId: {
            type: String,
            default: ""
        },

        // Professional Information
        headline: {
            type: String,
            default: "",
            trim: true
        },

        about: {
            type: String,
            default: "",
            trim: true
        },

        experience: {
            type: String,
            enum: ["", "Fresher", "0-1 Years", "1-3 Years", "3-5 Years", "5+ Years"],
            default: ""
        },

        skills: {
            type: [String],
            default: []
        },

        // Education Information
        education: {
            type: String,
            default: "",
            trim: true
        },

        college: {
            type: String,
            default: ""
        },

        graduationYear: {
            type: String,
            default: ""
        },

        // Resume Information
        resume: {
            type: String,
            default: ""
        },

        resumePublicId: {
            type: String,
            default: ""
        },

        // Employer Information
        companyName: {
            type: String,
            default: ""
        },

        companyDescription: {
            type: String,
            default: ""
        },

        // Saved Jobs
        savedJobs: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "Job"
            }],
            default: []
        },

        // Password Reset Information
        resetPasswordToken: {
            type: String,
            default: undefined,
            select: false
        },

        resetPasswordExpires: {
            type: Date,
            default: undefined,
            select: false
        },

        // Account Status
        isVerified: {
            type: Boolean,
            default: false
        },

        isBlocked: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
