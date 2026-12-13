import { Router } from "express";
import NewsletterModel from "../models/newsletter.model.js";

const newsletterRouter = Router();

// Footer subscribe form posts here. ponytail: store the email only —
// sending campaigns is a later feature (needs a mailer decision).
newsletterRouter.post("/subscribe", async (request, response) => {
  const email = String(request.body?.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ success: false, error: true, message: "Please enter a valid email address" });
  }
  try {
    await NewsletterModel.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
    return response.json({ success: true, error: false, message: "Subscribed successfully!" });
  } catch (error) {
    return response.status(500).json({ success: false, error: true, message: error.message || "Subscription failed" });
  }
});

export default newsletterRouter;
