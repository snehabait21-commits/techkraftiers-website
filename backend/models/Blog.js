
const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        excerpt: {
            type: String,
            required: true
        },

        content: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true
        },

        author: {
            type: String,
            default: "Techkraftiers Academy"
        },

        coverImage: {
            type: String,
            default: ""
        },

        isFeatured: {
    type: Boolean,
    default: false
},

        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft"
        },

        publishedAt: {
            type: Date,
            default: null
        },

        readTime: {
            type: Number,
            default: 5
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Blog", blogSchema);
