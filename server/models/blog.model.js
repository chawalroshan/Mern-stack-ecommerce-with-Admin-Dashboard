import mongoose from "mongoose";

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: 200
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    excerpt: {
        type: String,
        required: [true, 'Excerpt is required'],
        trim: true,
        maxlength: 500
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        trim: true
    },
    image: {
        type: String,
        default: '/images/blog-1.svg'
    },
    author: {
        type: String,
        required: true,
        default: 'Admin'
    },
    status: {
        type: String,
        enum: ['published', 'draft'],
        default: 'published'
    },
    category: {
        type: String,
        default: 'General'
    },
    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Auto-generate slug from title before saving
blogSchema.pre('save', function(next) {
    if (!this.slug || this.isModified('title')) {
        this.slug = this.title
            .toLowerCase()
            .replace(/[^\w ]+/g, '')
            .replace(/ +/g, '-');
    }
    next();
});

const BlogModel = mongoose.models.Blog || mongoose.model("Blog", blogSchema);

export default BlogModel;
