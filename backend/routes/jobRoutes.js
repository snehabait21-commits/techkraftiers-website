
const express = require("express");
const mongoose = require("mongoose");
const Job = require("../models/Job");

const router = express.Router();

// Admin authentication
function requireAdmin(req, res, next) {
    if (!req.session.adminId) {
        return res.status(401).json({
            success: false,
            message: "Please login first"
        });
    }

    next();
}

// GET: Public - show published jobs
router.get("/", async (req, res) => {
    try {
        const jobs = await Job.find({ status: "published" })
            .sort({ postedAt: -1 });

        res.json({
            success: true,
            jobs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch jobs"
        });
    }
});

// GET: Admin - show all jobs
router.get("/admin/all", requireAdmin, async (req, res) => {
    try {
        const jobs = await Job.find().sort({ createdAt: -1 });

        res.json({
            success: true,
            jobs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch jobs"
        });
    }
});

// POST: Admin - create a job
router.post("/admin", requireAdmin, async (req, res) => {
    try {
        const {
            title,
            category,
            employmentType,
            location,
            description,
            responsibilities,
            requirements,
            status
        } = req.body;

        const job = await Job.create({
            title,
            category,
            employmentType,
            location,
            description,
            responsibilities,
            requirements,
            status
        });

        res.status(201).json({
            success: true,
            message: "Job created successfully",
            job
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// PUT: Admin - update a job
router.put("/admin/:id", requireAdmin, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        res.json({
            success: true,
            message: "Job updated successfully",
            job
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE: Admin - delete a job
router.delete("/admin/:id", requireAdmin, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findByIdAndDelete(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        res.json({
            success: true,
            message: "Job deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete job"
        });
    }
});

module.exports = router;
