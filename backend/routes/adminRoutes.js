
const express = require("express");
const Blog = require("../models/Blog");
const Enquiry = require("../models/Enquiry");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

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

router.use(requireAdmin);

// Image upload folder
const uploadDir = path.join(
    __dirname,
    "../../frontend/uploads/blogs"
);

fs.mkdirSync(uploadDir, { recursive: true });

// Multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${crypto.randomUUID()}${extension}`);
    }
});

// Allow only image files
const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }

        cb(null, true);
    }
});

// Generate URL-friendly slug
function createSlug(title) {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

// Ensure slug is unique
async function getUniqueSlug(title, excludeId = null) {
    const baseSlug = createSlug(title);

    if (!baseSlug) {
        throw new Error("Please enter a valid blog title.");
    }

    let slug = baseSlug;
    let count = 1;

    while (true) {
        const query = { slug };

        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        const existing = await Blog.findOne(query);

        if (!existing) return slug;

        slug = `${baseSlug}-${count}`;
        count++;
    }
}

// Get all blogs
router.get("/blogs", async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });

        res.json({ success: true, blogs });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch blogs"
        });
    }
});

// Upload cover image
router.post("/upload", (req, res) => {
    upload.single("image")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image."
            });
        }

        res.json({
            success: true,
            imageUrl: `https://techkraftiers-backend.onrender.com/uploads/blogs/${req.file.filename}`
        });
    });
});

// Create a new blog
router.post("/blogs", async (req, res) => {
    try {
        const {
            title,
            excerpt,
            content,
            category,
            author,
            coverImage,
            status,
            readTime,
            isFeatured
        } = req.body;

        if (!title || !excerpt || !content || !category) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        const blogStatus = status === "published"
            ? "published"
            : "draft";

        const slug = await getUniqueSlug(title);

        const blog = await Blog.create({
            title,
            slug,
            excerpt,
            content,
            category,
            author: author || "Techkraftiers Academy",
            coverImage: coverImage || "",
            status: blogStatus,
            publishedAt: blogStatus === "published" ? new Date() : null,
            readTime: Number(readTime) || 5,
            isFeatured: blogStatus === "published" && isFeatured === true
        });
        if (blog.isFeatured) {
    await Blog.updateMany(
        { _id: { $ne: blog._id }, isFeatured: true },
        { $set: { isFeatured: false } }
    );
}

        res.status(201).json({
            success: true,
            message: "Blog created successfully!",
            blog
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to create blog."
        });
    }
});

// Edit an existing blog
router.put("/blogs/:id", async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        const {
    title,
    excerpt,
    content,
    category,
    author,
    coverImage,
    status,
    readTime,
    isFeatured
} = req.body;

        const newStatus = status === "published"
            ? "published"
            : "draft";

        if (title) {
            blog.title = title;
            blog.slug = await getUniqueSlug(title, blog._id);
        }

        if (excerpt !== undefined) blog.excerpt = excerpt;
        if (content !== undefined) blog.content = content;
        if (category !== undefined) blog.category = category;
        if (author !== undefined) blog.author = author;
        if (coverImage !== undefined) blog.coverImage = coverImage;
        if (readTime !== undefined) blog.readTime = Number(readTime) || 5;

        if (newStatus === "published" && blog.status !== "published") {
            blog.publishedAt = new Date();
        }

        if (newStatus === "draft") {
            blog.publishedAt = null;
        }

        blog.status = newStatus;
        blog.isFeatured =
    newStatus === "published" && isFeatured === true;

        await blog.save();
        if (blog.isFeatured) {
    await Blog.updateMany(
        { _id: { $ne: blog._id }, isFeatured: true },
        { $set: { isFeatured: false } }
    );
}

        res.json({
            success: true,
            message: "Blog updated successfully!",
            blog
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to update blog."
        });
    }
});

// Delete a blog
router.delete("/blogs/:id", async (req, res) => {
    try {
        const blog = await Blog.findByIdAndDelete(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        res.json({
            success: true,
            message: "Blog deleted successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to delete blog."
        });
    }
});

// =====================================
// ENQUIRY MANAGEMENT
// =====================================

// Get all enquiries
router.get("/enquiries", async (req, res) => {
    try {
        const enquiries = await Enquiry.find().sort({ createdAt: -1 });

        res.json({
            success: true,
            enquiries
        });
    } catch (error) {
        console.error("Fetch enquiries error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch enquiries."
        });
    }
});

// Update enquiry status
router.patch("/enquiries/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["new", "read", "replied"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry status."
            });
        }

        const enquiry = await Enquiry.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found."
            });
        }

        res.json({
            success: true,
            message: "Enquiry status updated.",
            enquiry
        });
    } catch (error) {
        console.error("Update enquiry error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update enquiry."
        });
    }
});

// Delete enquiry
router.delete("/enquiries/:id", async (req, res) => {
    try {
        const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found."
            });
        }

        res.json({
            success: true,
            message: "Enquiry deleted successfully."
        });
    } catch (error) {
        console.error("Delete enquiry error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete enquiry."
        });
    }
});


module.exports = router;
