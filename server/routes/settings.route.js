import { Router } from "express";
import auth, { requireAdmin } from "../middlewares/auth.js";
import { getSettings, updateSettings } from "../controllers/settings.controller.js";

const settingsRouter = Router();

// Public read (footer/header/logo on the storefront), admin-only write (CMS).
settingsRouter.get("/settings", getSettings);
settingsRouter.put("/settings", auth, requireAdmin, updateSettings);

export default settingsRouter;
