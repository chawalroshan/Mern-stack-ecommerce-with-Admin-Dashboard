import ProductModel from "../models/product.model.js";
import OrderModel from "../models/order.model.js";
import UserModel from "../models/user.model.js";
import SettingsModel from "../models/settings.model.js";

// Resolve AI keys from CMS settings first, falling back to server .env.
async function resolveAiKeys() {
  const settings = await SettingsModel.findOne().lean().catch(() => null);
  return {
    openaiApiKey: settings?.ai?.openaiApiKey || process.env.OPENAI_API_KEY || "",
    geminiApiKey: settings?.ai?.geminiApiKey || process.env.GEMINI_API_KEY || "",
    model: settings?.ai?.model || process.env.OPENAI_MODEL || "gpt-4o-mini",
  };
}

// Simple in-memory rate limit for the public storefront chat (10 req/min per IP).
// ponytail: reset interval is crude; upgrade to Redis/window store if traffic grows.
const rateLimits = new Map();
setInterval(() => rateLimits.clear(), 60 * 60 * 1000);
function rateLimited(ip) {
  const now = Date.now();
  const entry = rateLimits.get(ip) || { count: 0, reset: now + 60000 };
  if (now > entry.reset) entry = { count: 0, reset: now + 60000 };
  entry.count++;
  rateLimits.set(ip, entry);
  return entry.count > 10;
}

// Admin AI assistant (EVNepal-style floating chat in the admin panel).
// Works with no API key: answers come from live store stats below.
// Set OPENAI_API_KEY (or GEMINI_API_KEY) in server/.env for free-form AI
// answers — no SDK needed, plain fetch.
async function getStoreStats() {
  const [totalProducts, totalUsers, totalOrders, revenueAgg, lowStock, recentOrders] = await Promise.all([
    ProductModel.countDocuments(),
    UserModel.countDocuments(),
    OrderModel.countDocuments(),
    OrderModel.aggregate([{ $group: { _id: null, total: { $sum: "$totalAmount" } } }]),
    ProductModel.find({ countInStock: { $lte: 5 } }).select("name countInStock price").limit(10).lean(),
    OrderModel.find().sort({ createdAt: -1 }).limit(5).select("orderId totalAmount orderStatus paymentStatus createdAt").lean(),
  ]);
  return {
    totalProducts,
    totalUsers,
    totalOrders,
    totalRevenue: revenueAgg[0]?.total ?? 0,
    lowStock,
    recentOrders: recentOrders.map((o) => ({
      orderId: o.orderId, totalAmount: o.totalAmount, orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus, date: o.createdAt,
    })),
  };
}

const rs = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN')}`;

function localReply(message, s) {
  const q = message.toLowerCase();
  if (/stock|inventory|running out|low/.test(q)) {
    if (!s.lowStock.length) return `Good news — no product is at ${'≤'}5 units. Total products in store: ${s.totalProducts}.`;
    const list = s.lowStock.map((p) => `• ${p.name} — ${p.countInStock} left (${rs(p.price)})`).join("\n");
    return `Low stock (≤5 units):\n${list}\nRestock these from Products → Edit.`;
  }
  if (/revenue|sales|earn|income/.test(q)) {
    return `All-time revenue is ${rs(s.totalRevenue)} across ${s.totalOrders} orders.`;
  }
  if (/order/.test(q)) {
    if (!s.recentOrders.length) return "No orders yet.";
    const list = s.recentOrders.map((o) => `• ${o.orderId || '—'} — ${rs(o.totalAmount)} — ${o.orderStatus}/${o.paymentStatus}`).join("\n");
    return `Latest orders:\n${list}`;
  }
  if (/user|customer/.test(q)) return `You have ${s.totalUsers} registered user${s.totalUsers === 1 ? '' : 's'}.`;
  if (/product/.test(q)) return `You have ${s.totalProducts} products live. Ask me about "low stock" to see what needs restocking.`;
  if (/summary|today|overview|report|how.*(going|business)/.test(q)) {
    return `Store summary — Products: ${s.totalProducts} | Orders: ${s.totalOrders} | Revenue: ${rs(s.totalRevenue)} | Users: ${s.totalUsers} | Low-stock items: ${s.lowStock.length}.`;
  }
  if (/hi|hello|hey|namaste/.test(q)) return `Namaste! Ask me about stock, orders, revenue or users — e.g. "low stock?", "total sales?", "recent orders?".`;
  return `I can help with live store data. Try: "summary", "low stock", "total sales", "recent orders", or "how many users?". (Add OPENAI_API_KEY/GEMINI_API_KEY in server/.env for free-form AI answers.)`;
}

async function callAI(message, history, context) {
  const system = typeof context === 'string'
    ? context
    : `You are the assistant for a Nepali ecommerce store (prices in Rs.). Answer briefly using only this live data, never invent numbers: ${JSON.stringify(context)}`;
  const { openaiApiKey, geminiApiKey, model } = await resolveAiKeys();
  try {
    if (openaiApiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${openaiApiKey}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: system },
            ...(Array.isArray(history) ? history.slice(-6) : []),
            { role: "user", content: message },
          ],
        }),
      });
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || null;
    }
    if (geminiApiKey) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: message }] }],
        }),
      });
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    }
  } catch (err) {
    console.error("Assistant AI call failed, falling back to local:", err.message);
  }
  return null;
}

// ---- Storefront (customer-facing) assistant: public, no store stats ----
const STOP_WORDS = new Set(['show','me','find','search','want','need','buy','price','cost','of','the','a','an','for','in','under','below','is','are','any','please','do','you','have','looking','i','am','to','and','or','with','under']);

async function searchProducts(message) {
  const words = message.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  if (!words.length) return [];
  const pattern = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(pattern, 'i');
  return ProductModel.find({ $or: [{ name: regex }, { brand: regex }, { catName: regex }, { subCat: regex }] })
    .select('name price oldePrice countInStock brand catName')
    .limit(5)
    .lean();
}

function storefrontReply(message, settings, products) {
  const q = message.toLowerCase();
  const store = settings?.storeName || 'our store';
  if (/deliver|shipping|ship/.test(q)) return settings?.deliveryInfo || 'We deliver across Nepal in 2-5 working days.';
  if (/return|refund|exchange/.test(q)) return settings?.returnPolicy || 'We offer 7-day easy returns on unused items.';
  if (/payment|pay|esewa|cod|cash/.test(q)) return 'We accept Cash on Delivery and eSewa. You can pay securely at checkout.';
  if (/contact|phone|call|email|support|help|address|where/.test(q)) {
    return `You can reach ${store}: ${settings?.phone || ''} ${settings?.email || ''} ${settings?.address || ''} (Support: ${settings?.supportHours || '24/7'}).`;
  }
  if (/track|order status|my order/.test(q)) return 'To track your order, go to My Account → Orders after logging in, or use Order Tracking in the top bar.';
  if (products.length) {
    const list = products.map((p) => `• ${p.name} — ${rs(p.price)}${p.countInStock > 0 ? ` (${p.countInStock} in stock)` : ' (out of stock)'}`).join('\n');
    return `Here's what I found:\n${list}\nTap a product on the shop page to see full details.`;
  }
  if (/hi|hello|hey|namaste/.test(q)) return `Namaste! Welcome to ${store}. Ask me to find a product (e.g. "show me sneakers"), or about delivery, returns and payment.`;
  return `I can help you find products or answer about delivery, returns and payment. Try "show me ${'…'}" with a product name, or ask "what is the delivery time?"`;
}

export async function chatWithStorefrontAssistant(request, response) {
  try {
    const ip = request.ip || request.headers['x-forwarded-for'] || 'unknown';
    if (rateLimited(ip)) {
      return response.status(429).json({ success: false, error: true, message: 'Too many messages. Please wait a minute.' });
    }
    const message = String(request.body?.message || '').trim().slice(0, 500);
    if (!message) {
      return response.status(400).json({ success: false, error: true, message: 'Message is required' });
    }
    const [settings, products] = await Promise.all([
      SettingsModel.findOne().lean().catch(() => null),
      searchProducts(message),
    ]);
    // Strip secret AI keys before putting settings into the LLM context.
    const safeSettings = settings ? { ...settings, ai: undefined } : null;
    const context = `You are the customer assistant for ${settings?.storeName || 'the store'}, a Nepali ecommerce store (prices in Rs.). Answer briefly and helpfully using only this data, never invent products or prices: ${JSON.stringify({ store: safeSettings, matchingProducts: products })}`;
    const aiReply = await callAI(message, request.body?.history, context);
    return response.json({
      success: true,
      error: false,
      reply: aiReply || storefrontReply(message, settings, products),
      source: aiReply ? 'ai' : 'local',
      products,
    });
  } catch (error) {
    return response.status(500).json({ success: false, error: true, message: error.message || 'Assistant unavailable' });
  }
}

export async function chatWithAssistant(request, response) {
  try {
    const message = String(request.body?.message || "").trim().slice(0, 500);
    if (!message) {
      return response.status(400).json({ success: false, error: true, message: "Message is required" });
    }
    const stats = await getStoreStats();
    const aiReply = await callAI(message, request.body?.history, stats);
    return response.json({
      success: true,
      error: false,
      reply: aiReply || localReply(message, stats),
      source: aiReply ? "ai" : "local",
    });
  } catch (error) {
    return response.status(500).json({ success: false, error: true, message: error.message || "Assistant unavailable" });
  }
}
