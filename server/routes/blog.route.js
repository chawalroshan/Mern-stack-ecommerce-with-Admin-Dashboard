import { Router } from "express";
import auth, { requireAdmin } from "../middlewares/auth.js";
import {
    getAllBlogs,
    getBlogBySlug,
    getAllBlogsAdmin,
    getBlogByIdAdmin,
    createBlog,
    updateBlog,
    deleteBlog
} from "../controllers/blog.controller.js";

const blogRouter = Router();

// Admin routes MUST be registered before "/:slug", otherwise Express treats
// "admin" as a slug and every admin request 404s as "Blog not found".
blogRouter.get("/admin/all", auth, requireAdmin, getAllBlogsAdmin);
blogRouter.get("/admin/:id", auth, requireAdmin, getBlogByIdAdmin);
blogRouter.post("/admin/create", auth, requireAdmin, createBlog);
blogRouter.put("/admin/update/:id", auth, requireAdmin, updateBlog);
blogRouter.delete("/admin/delete/:id", auth, requireAdmin, deleteBlog);

// Public routes
blogRouter.get("/", getAllBlogs);
blogRouter.get("/:slug", getBlogBySlug);

export default blogRouter;
