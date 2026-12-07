
const express = require("express");
const router = express.Router();
const Blog = require("../models/Blog");

// GET: Fetch all published blogs
router.get("/", async (req, res) => {
    try {
        const blogs = await Blog.find({ status: "published" })
            .sort({ publishedAt: -1 });

        res.json({ success: true, blogs });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch blogs"
        });
    }
});

// GET: Fetch the featured blog
router.get("/featured", async (req, res) => {
    try {
        const blog = await Blog.findOne({
            status: "published",
            isFeatured: true
        });

        res.json({ success: true, blog });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch featured blog"
        });
    }
});

// GET: Fetch one blog using its slug
router.get("/:slug", async (req, res) => {
    try {
        const blog = await Blog.findOne({
            slug: req.params.slug,
            status: "published"
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        res.json({ success: true, blog });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch blog"
        });
    }
});

module.exports = router;
