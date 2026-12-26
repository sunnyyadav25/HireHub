
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        company: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        jobType: {
            type: String,
            enum: [
                "Full-time",
                "Part-time",
                "Internship",
                "Contract",
                "Remote"
            ],
            required: true
        },

        experienceLevel: {
            type: String,
            enum: [
                "Fresher",
                "Entry-level",
                "Mid-level",
                "Senior-level"
            ],
            required: true
        },

        salary: {
            min: {
                type: Number,
                default: 0
            },
            max: {
                type: Number,
                default: 0
            }
        },

        skills: {
            type: [String],
            required: true
        },

        openings: {
            type: Number,
            default: 1
        },

        employer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["Active", "Closed", "Draft"],
            default: "Active"
        },

        applicationDeadline: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

const Job = mongoose.model("Job", jobSchema);

module.exports = Job;
