import SettingsModel from "../models/settings.model.js";

// Whitelisted fields only — PUT can never write arbitrary keys into the doc.
const STRING_FIELDS = ["storeName", "tagline", "logoUrl", "faviconUrl", "email", "phone", "address", "supportHours", "copyright", "deliveryInfo", "returnPolicy"];
const NUMBER_FIELDS = ["freeShippingThreshold"];
const AI_FIELDS = ["openaiApiKey", "geminiApiKey", "model"];
const NESTED_FIELDS = {
  announcement: ["text"],
  hero: ["title", "subtitle", "buttonText", "buttonLink", "imageUrl"],
  socialLinks: ["facebook", "youtube", "twitter", "instagram", "whatsapp"],
};

async function getOrCreateSettings() {
  return SettingsModel.findOneAndUpdate(
    {},
    { $setOnInsert: {} },
    { upsert: true, new: true, includeResultMetadata: false }
  );
}

function withGeneratedCopyright(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  if (!obj.copyright) obj.copyright = `© ${new Date().getFullYear()} ${obj.storeName}. All rights reserved.`;
  // Public storefront must never receive secret AI keys — mask them.
  if (obj.ai) {
    obj.ai = { ...obj.ai, openaiApiKey: obj.ai.openaiApiKey ? "••••••••" : "", geminiApiKey: obj.ai.geminiApiKey ? "••••••••" : "" };
  }
  return obj;
}

// Full (unmasked) settings for the admin CMS page only (PUT already requires ADMIN).
async function getFullSettings() {
  return getOrCreateSettings();
}

export async function getSettings(request, response) {
  try {
    const settings = await getOrCreateSettings();
    return response.json({ success: true, error: false, data: withGeneratedCopyright(settings) });
  } catch (error) {
    return response.status(500).json({ success: false, error: true, message: error.message || "Could not load settings" });
  }
}

export async function updateSettings(request, response) {
  try {
    const settings = await getFullSettings();
    const body = request.body || {};
    for (const field of STRING_FIELDS) {
      if (typeof body[field] === "string") settings[field] = body[field].trim().slice(0, 500);
    }
    for (const field of NUMBER_FIELDS) {
      const n = Number(body[field]);
      if (!Number.isNaN(n)) settings[field] = n;
    }
    settings.ai = settings.ai || {};
    for (const field of AI_FIELDS) {
      // Only overwrite when the frontend sends a real, non-masked value.
      // Masked placeholder "••••••••" or empty means "keep existing".
      if (typeof body[field] === "string" && body[field] && body[field] !== "••••••••") {
        settings.ai[field] = body[field].trim();
      }
    }
    for (const [group, fields] of Object.entries(NESTED_FIELDS)) {
      if (!body[group] || typeof body[group] !== "object") continue;
      for (const field of fields) {
        if (typeof body[group][field] === "string") settings[group][field] = body[group][field].trim().slice(0, 500);
      }
    }
    if (typeof body.announcement?.enabled === "boolean") settings.announcement.enabled = body.announcement.enabled;
    await settings.save();
    return response.json({ success: true, error: false, message: "Settings saved", data: withGeneratedCopyright(settings) });
  } catch (error) {
    return response.status(500).json({ success: false, error: true, message: error.message || "Could not save settings" });
  }
}


