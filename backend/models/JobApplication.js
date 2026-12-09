
const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },

        fullName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        experience: {
            type: String,
            default: "Fresher"
        },

        qualification: {
            type: String,
            required: true,
            trim: true
        },

        coverLetter: {
            type: String,
            trim: true,
            default: ""
        },

        resume: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["New", "Reviewed", "Shortlisted", "Rejected"],
            default: "New"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
