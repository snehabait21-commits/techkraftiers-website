
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "marketing",
                "technology",
                "design",
                "management",
                "other"
            ]
        },

        employmentType: {
            type: String,
            enum: ["Full-Time", "Part-Time", "Internship", "Remote"],
            default: "Full-Time"
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        responsibilities: {
            type: [String],
            default: []
        },

        requirements: {
            type: [String],
            default: []
        },

        status: {
            type: String,
            enum: ["draft", "published", "closed"],
            default: "draft"
        },

        postedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Job", jobSchema);
