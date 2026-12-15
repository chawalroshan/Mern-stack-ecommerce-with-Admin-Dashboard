import { Router } from "express";
import auth, { requireAdmin } from "../middlewares/auth.js";
import { chatWithAssistant, chatWithStorefrontAssistant } from "../controllers/assistant.controller.js";

const assistantRouter = Router();

// Admin-only: the assistant reads live sales/stock data.
assistantRouter.post("/chat", auth, requireAdmin, chatWithAssistant);
// Customer-facing assistant on the storefront: product search + store FAQs, no login.
assistantRouter.post("/storefront", chatWithStorefrontAssistant);

export default assistantRouter;
