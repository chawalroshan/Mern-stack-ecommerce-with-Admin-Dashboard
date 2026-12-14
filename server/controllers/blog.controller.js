import BlogModel from "../models/blog.model.js";

// GET all blogs (public - published only, with optional search/category filter)
export async function getAllBlogs(request, response) {
    try {
        const { search, category, status, page = 1, limit = 10 } = request.query;
        const filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { excerpt: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }
        if (category) filter.category = category;
        if (status) filter.status = status;
        else filter.status = 'published'; // public only sees published

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [blogs, total] = await Promise.all([
            BlogModel.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            BlogModel.countDocuments(filter)
        ]);

        return response.json({
            success: true,
            error: false,
            data: blogs,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit))
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || 'Could not fetch blogs'
        });
    }
}

// GET single blog by slug (public)
export async function getBlogBySlug(request, response) {
    try {
        const { slug } = request.params;
        const blog = await BlogModel.findOne({ slug, status: 'published' });

        if (!blog) {
            return response.status(404).json({
                success: false,
                error: true,
                message: 'Blog not found'
            });
        }

        // Increment view count
        blog.views = (blog.views || 0) + 1;
        await blog.save();

        return response.json({
            success: true,
            error: false,
            data: blog
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || 'Could not fetch blog'
        });
    }
}

// GET all blogs for admin (includes drafts)
export async function getAllBlogsAdmin(request, response) {
    try {
        const { search, category, status, page = 1, limit = 10 } = request.query;
        const filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { excerpt: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }
        if (category) filter.category = category;
        if (status) filter.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [blogs, total] = await Promise.all([
            BlogModel.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            BlogModel.countDocuments(filter)
        ]);

        return response.json({
            success: true,
            error: false,
            data: blogs,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit))
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || 'Could not fetch blogs'
        });
    }
}

// GET single blog by id for admin (works for drafts too)
export async function getBlogByIdAdmin(request, response) {
    try {
        const blog = await BlogModel.findById(request.params.id);

        if (!blog) {
            return response.status(404).json({
                success: false,
                error: true,
                message: 'Blog not found'
            });
        }

        return response.json({
            success: true,
            error: false,
            data: blog
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || 'Could not fetch blog'
        });
    }
}

// CREATE blog (admin only)
export async function createBlog(request, response) {
    try {
        const { title, excerpt, content, image, author, status, category } = request.body;

        if (!title || !excerpt || !content) {
            return response.status(400).json({
                success: false,
                error: true,
                message: 'Title, excerpt, and content are required'
            });
        }

        const existingBlog = await BlogModel.findOne({ title });
        if (existingBlog) {
            return response.status(400).json({
                success: false,
                error: true,
                message: 'A blog with this title already exists'
            });
        }

        const blog = new BlogModel({
            title,
            excerpt,
            content,
            image: image || '/images/blog-1.svg',
            author: author || 'Admin',
            status: status || 'published',
            category: category || 'General'
        });

        await blog.save();

        return response.status(201).json({
            success: true,
            error: false,
            message: 'Blog created successfully',
            data: blog
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || 'Could not create blog'
        });
    }
}

// UPDATE blog (admin only)
export async function updateBlog(request, response) {
    try {
        const { id } = request.params;
        const { title, excerpt, content, image, author, status, category } = request.body;

        const blog = await BlogModel.findById(id);
        if (!blog) {
            return response.status(404).json({
                success: false,
                error: true,
                message: 'Blog not found'
            });
        }

        if (title && title !== blog.title) {
            const existing = await BlogModel.findOne({ title, _id: { $ne: id } });
            if (existing) {
                return response.status(400).json({
                    success: false,
                    error: true,
                    message: 'A blog with this title already exists'
                });
            }
        }

        blog.title = title || blog.title;
        blog.excerpt = excerpt || blog.excerpt;
        blog.content = content || blog.content;
        blog.image = image || blog.image;
        blog.author = author || blog.author;
        blog.status = status || blog.status;
        blog.category = category || blog.category;

        await blog.save();

        return response.json({
            success: true,
            error: false,
            message: 'Blog updated successfully',
            data: blog
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || 'Could not update blog'
        });
    }
}

// DELETE blog (admin only)
export async function deleteBlog(request, response) {
    try {
        const { id } = request.params;

        const blog = await BlogModel.findByIdAndDelete(id);
        if (!blog) {
            return response.status(404).json({
                success: false,
                error: true,
                message: 'Blog not found'
            });
        }

        return response.json({
            success: true,
            error: false,
            message: 'Blog deleted successfully'
        });
    } catch (error) {
        return response.status(500).json({
            success: false,
            error: true,
            message: error.message || 'Could not delete blog'
        });
    }
}
