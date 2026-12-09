
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Job = require("../models/Job");
const JobApplication = require("../models/JobApplication");

const router = express.Router();


// =====================================
// ADMIN AUTHENTICATION
// =====================================

function requireAdmin(req, res, next) {

    if (!req.session.adminId) {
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

const uploadDirectory = path.join(
    __dirname,
    "../uploads/resumes"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, uploadDirectory);
    },

    filename: function (req, file, cb) {

        const uniqueName =
            Date.now() + "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }

});

const upload = multer({

    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: function (req, file, cb) {

        const allowedExtensions = [".pdf", ".doc", ".docx"];

        const extension = path.extname(file.originalname).toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            return cb(new Error("Only PDF, DOC and DOCX resumes are allowed."));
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

    let uploadedFilePath = null;

    try {

        if (req.file) {
            uploadedFilePath = req.file.path;
        }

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

        const application = await JobApplication.create({

            job: job._id,
            fullName,
            email,
            phone,
            experience,
            qualification,
            coverLetter,
            resume: path.relative(
                path.join(__dirname, ".."),
                req.file.path
            )

        });

        res.status(201).json({
            success: true,
            message: "Your application has been submitted successfully!",
            applicationId: application._id
        });

    } catch (error) {

        if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
            fs.unlinkSync(uploadedFilePath);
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

        const resumePath = path.resolve(__dirname, "../", application.resume);

        const uploadDirectory = path.resolve(__dirname, "../uploads/resumes");

        if (!resumePath.startsWith(uploadDirectory + path.sep)) {
            return res.status(403).json({
                success: false,
                message: "Invalid resume path."
            });
        }

        if (!fs.existsSync(resumePath)) {
            return res.status(404).json({
                success: false,
                message: "Resume file not found."
            });
        }

        res.download(resumePath);

    } catch (error) {
        console.error("Resume download error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to download resume."
        });
    }
});
module.exports = router;
