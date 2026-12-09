
const express = require("express");
const multer = require("multer");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const Job = require("../models/Job");
const JobApplication = require("../models/JobApplication");

const router = express.Router();

// =====================================
// SUPABASE CONNECTION
// =====================================

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

// =====================================
// ADMIN AUTHENTICATION
// =====================================

function requireAdmin(req, res, next) {

    if (!req.session || !req.session.adminId) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }

    next();
}

// =====================================
// RESUME UPLOAD SETTINGS
// =====================================

const storage = multer.memoryStorage();

const upload = multer({

    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: function (req, file, cb) {

        const allowedExtensions = [".pdf", ".doc", ".docx"];

        const extension = path.extname(file.originalname).toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            return cb(new Error(
                "Only PDF, DOC and DOCX resumes are allowed."
            ));
        }

        cb(null, true);
    }

});

// =====================================
// SUBMIT JOB APPLICATION
// =====================================

router.post("/", (req, res, next) => {

    upload.single("resume")(req, res, function (error) {

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next();

    });

}, async (req, res) => {

    let uploadedStoragePath = null;

    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload your resume."
            });
        }

        const {
            jobId,
            fullName,
            email,
            phone,
            experience,
            qualification,
            coverLetter
        } = req.body;

        if (!jobId || !fullName || !email || !phone || !qualification) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        const job = await Job.findOne({
            _id: jobId,
            status: "published"
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "This job opening is no longer available."
            });
        }

        // Create unique resume filename

        const extension = path.extname(
            req.file.originalname
        ).toLowerCase();

        const fileName =
            Date.now() + "-" +
            Math.round(Math.random() * 1E9) +
            extension;

        uploadedStoragePath = `applications/${fileName}`;

        // Upload resume to private Supabase bucket

        const { error: uploadError } = await supabase
            .storage
            .from("candidate-resumes")
            .upload(
                uploadedStoragePath,
                req.file.buffer,
                {
                    contentType: req.file.mimetype,
                    upsert: false
                }
            );

        if (uploadError) {
            throw uploadError;
        }

        // Save application details in MongoDB

        const application = await JobApplication.create({

            job: job._id,
            fullName,
            email,
            phone,
            experience,
            qualification,
            coverLetter,
            resume: uploadedStoragePath

        });

        res.status(201).json({
            success: true,
            message: "Your application has been submitted successfully!",
            applicationId: application._id
        });

    } catch (error) {

        // Remove uploaded file if saving application fails

        if (uploadedStoragePath) {

            try {

                await supabase
                    .storage
                    .from("candidate-resumes")
                    .remove([uploadedStoragePath]);

            } catch (cleanupError) {
                console.error("Resume cleanup error:", cleanupError);
            }

        }

        console.error("Job application error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to submit your application."
        });

    }

});

// =====================================
// GET ALL APPLICATIONS (ADMIN)
// =====================================

router.get("/admin/all", requireAdmin, async (req, res) => {

    try {

        const applications = await JobApplication.find()
            .populate("job", "title category location")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            applications
        });

    } catch (error) {

        console.error("Load applications error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load job applications."
        });

    }

});

// =====================================
// UPDATE APPLICATION STATUS (ADMIN)
// =====================================

router.patch("/admin/:id/status", requireAdmin, async (req, res) => {

    try {

        const allowedStatuses = [
            "New",
            "Reviewed",
            "Shortlisted",
            "Rejected"
        ];

        const { status } = req.body;

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status."
            });
        }

        const application = await JobApplication.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        res.json({
            success: true,
            message: "Application status updated successfully!",
            application
        });

    } catch (error) {

        console.error("Status update error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update application status."
        });

    }

});

// =====================================
// DOWNLOAD JOB APPLICATION RESUME
// =====================================

router.get("/admin/:id/resume", requireAdmin, async (req, res) => {

    try {

        const application = await JobApplication.findById(req.params.id);

        if (!application || !application.resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found."
            });
        }

        const { data, error } = await supabase
            .storage
            .from("candidate-resumes")
            .createSignedUrl(application.resume, 60);

        if (error) {
            throw error;
        }

        res.redirect(data.signedUrl);

    } catch (error) {

        console.error("Resume download error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to download resume."
        });

    }

});

module.exports = router;
