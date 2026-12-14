import { Router } from "express";
import auth from "../middlewares/auth.js";
import UserModel from "../models/user.model.js";
import {
    getAllBlogs,
    getBlogBySlug,
    getAllBlogsAdmin,
    createBlog,
    updateBlog,
    deleteBlog
} from "../controllers/blog.controller.js";

const blogRouter = Router();

// Public routes
blogRouter.get("/", getAllBlogs);
blogRouter.get("/:slug", getBlogBySlug);

// Admin routes
const requireAdmin = async (request, response, next) => {
    const user = await UserModel.findById(request.userId).select("role").lean();
    if (user?.role !== "ADMIN") {
        return response.status(403).json({ success: false, error: true, message: "Admin access only" });
    }
    next();
};

blogRouter.get("/admin/all", auth, requireAdmin, getAllBlogsAdmin);
blogRouter.post("/admin/create", auth, requireAdmin, createBlog);
blogRouter.put("/admin/update/:id", auth, requireAdmin, updateBlog);
blogRouter.delete("/admin/delete/:id", auth, requireAdmin, deleteBlog);

export default blogRouter;
