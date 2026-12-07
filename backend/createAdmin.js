
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
        const name = process.env.ADMIN_NAME;

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            console.log("Admin account already exists!");
            return;
        }

        const password = require("crypto")
            .randomBytes(12)
            .toString("base64url");

        const hashedPassword = await bcrypt.hash(password, 12);

        await Admin.create({
            name,
            email,
            password: hashedPassword
        });

        console.log("\nAdmin account created successfully!");
        console.log("Email:", email);
        console.log("Temporary password:", password);
        console.log("Save this password securely. It will not be shown again.\n");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
