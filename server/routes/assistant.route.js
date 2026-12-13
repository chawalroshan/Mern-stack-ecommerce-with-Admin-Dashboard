import { Router } from "express";
import auth from "../middlewares/auth.js";
import UserModel from "../models/user.model.js";
import { chatWithAssistant, chatWithStorefrontAssistant } from "../controllers/assistant.controller.js";

const assistantRouter = Router();

// Admin-only: the assistant reads live sales/stock data.
const requireAdmin = async (request, response, next) => {
  const user = await UserModel.findById(request.userId).select("role").lean();
  if (user?.role !== "ADMIN") {
    return response.status(403).json({ success: false, error: true, message: "Admin access only" });
  }
  next();
};

assistantRouter.post("/chat", auth, requireAdmin, chatWithAssistant);
// Customer-facing assistant on the storefront: product search + store FAQs, no login.
assistantRouter.post("/storefront", chatWithStorefrontAssistant);

export default assistantRouter;
