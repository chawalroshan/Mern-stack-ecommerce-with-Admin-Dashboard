import mongoose from "mongoose";

// Single-record CMS settings: the whole storefront + admin read from here,
// the admin panel writes here. No per-page CMS tables (ponytail: one doc).
const settingsSchema = new mongoose.Schema({
  storeName: { type: String, default: "MannerStyle" },
  tagline: { type: String, default: "Premium Shopping" },
  logoUrl: { type: String, default: "" }, // empty = local /logo.svg wordmark
  faviconUrl: { type: String, default: "" },
  email: { type: String, default: "" },
  phone: { type: String, default: "(+977) 9843863054" },
  address: { type: String, default: "Kathmandu, Nepal" },
  supportHours: { type: String, default: "24/7" },
  copyright: { type: String, default: "" }, // empty = generated "© year storeName"
  freeShippingThreshold: { type: Number, default: 2000 },
  announcement: {
    enabled: { type: Boolean, default: true },
    text: { type: String, default: "Free shipping on orders over Rs.1000" },
  },
  hero: {
    title: { type: String, default: "" }, // empty = hero strip hidden
    subtitle: { type: String, default: "" },
    buttonText: { type: String, default: "" },
    buttonLink: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
  },
  socialLinks: {
    facebook: { type: String, default: "" },
    youtube: { type: String, default: "" },
    twitter: { type: String, default: "" },
    instagram: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
  },
  // AI assistant API keys — owner configurable via Admin → Site Settings.
  // Excluded from the public GET response (masked below) so visitors can't read them.
  ai: {
    openaiApiKey: { type: String, default: "" },
    geminiApiKey: { type: String, default: "" },
    model: { type: String, default: "" },
  },
  deliveryInfo: { type: String, default: "Delivery across Nepal in 2-5 working days. Free delivery on orders over Rs.2000." },
  returnPolicy: { type: String, default: "7-day easy returns on unused items in original packaging. Contact support to start a return." },
}, { timestamps: true });

const SettingsModel = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);

export default SettingsModel;
