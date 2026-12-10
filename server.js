
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const helmet = require("helmet");
const path = require("path");
const blogRoutes = require("./backend/routes/blogRoutes");
const authRoutes = require("./backend/routes/authRoutes");
const adminRoutes = require("./backend/routes/adminRoutes");
const enquiryRoutes = require("./backend/routes/enquiryRoutes");
const jobRoutes = require("./backend/routes/jobRoutes");
const jobApplicationRoutes = require("./backend/routes/jobApplicationRoutes");

dotenv.config();

const app = express();
app.set("trust proxy", 1);

// Security and middleware
app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: {
        policy: "cross-origin"
    }
}));


app.use(cors({
    origin: [
        "https://techkraftiers.netlify.app",
        "http://127.0.0.1:5502",
        "http://localhost:5502"
    ],
    credentials: true
}));


app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
    cookie: {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 1000 * 60 * 60 * 8
}
}));

// Serve existing frontend
app.use(express.static(path.join(__dirname, "frontend")));
app.use("/api/blogs", blogRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/job-applications", jobApplicationRoutes);

// Basic test route
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Techkraftiers Academy backend is running!"
    });
});

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });
