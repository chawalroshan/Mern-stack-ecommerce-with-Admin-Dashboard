import { Router } from "express";
import auth from "../middlewares/auth.js";
import UserModel from "../models/user.model.js";
import { getSettings, updateSettings } from "../controllers/settings.controller.js";

const settingsRouter = Router();

const requireAdmin = async (request, response, next) => {
  const user = await UserModel.findById(request.userId).select("role").lean();
  if (user?.role !== "ADMIN") {
    return response.status(403).json({ success: false, error: true, message: "Admin access only" });
  }
  next();
};

// Public read (footer/header/logo on the storefront), admin-only write (CMS).
settingsRouter.get("/settings", getSettings);
settingsRouter.put("/settings", auth, requireAdmin, updateSettings);

export default settingsRouter;
