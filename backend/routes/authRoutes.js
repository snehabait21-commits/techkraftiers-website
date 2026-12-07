
const express = require("express");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

const router = express.Router();

// Admin login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        req.session.adminId = admin._id;

        res.json({
            success: true,
            message: "Login successful",
            admin: {
                name: admin.name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
});

// Check whether admin is logged in
router.get("/me", async (req, res) => {
    try {
        if (!req.session.adminId) {
            return res.status(401).json({
                success: false,
                message: "Not logged in"
            });
        }

        const admin = await Admin.findById(req.session.adminId)
            .select("name email");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Admin not found"
            });
        }

        res.json({ success: true, admin });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Session check failed"
        });
    }
});

// Admin logout
router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "Logged out successfully"
        });
    });
});

module.exports = router;
