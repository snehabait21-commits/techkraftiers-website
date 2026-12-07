
const express = require("express");
const Enquiry = require("../models/Enquiry");

const router = express.Router();

// Submit a new enquiry
router.post("/", async (req, res) => {
    try {
        const { name, email, phone, subject, message, blogTitle } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Name, email and message are required."
            });
        }

        const enquiry = await Enquiry.create({
            name,
            email,
            phone,
            subject,
            message,
            blogTitle
        });

        res.status(201).json({
            success: true,
            message: "Your enquiry has been submitted successfully.",
            enquiryId: enquiry._id
        });

    } catch (error) {
        console.error("Enquiry submission error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to submit enquiry."
        });
    }
});

module.exports = router;
