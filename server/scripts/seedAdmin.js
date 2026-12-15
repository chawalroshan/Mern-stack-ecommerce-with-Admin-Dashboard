// Create / update admin accounts and seed blog posts + home sliders (idempotent, safe to re-run).
// Usage (from server/):  npm run seed:admin
// Override without editing code:
//   ADMIN_NAME="Roshan Chawal" ADMIN_EMAIL=chawalroshan@gmail.com ADMIN_PASSWORD=roshan123 npm run seed:admin
//   TEST_ADMIN_EMAIL=testadmin@gmail.com TEST_ADMIN_PASSWORD=testAdmin123 npm run seed:admin
// ponytail: test admin is temporary for portfolio testing — delete after use.
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import UserModel from "../models/user.model.js";
import BlogModel from "../models/blog.model.js";
import HomeSliderModel from "../models/homeSlider.model.js";
import { seedCatalog } from "./seedCatalog.js";
import { seedOrders } from "./seedOrders.js";

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env") });

const mainAdmin = {
    name: process.env.ADMIN_NAME || "Roshan Chawal",
    email: (process.env.ADMIN_EMAIL || "chawalroshan@gmail.com").toLowerCase().trim(),
    password: process.env.ADMIN_PASSWORD || "roshan123"
};

const testAdmin = {
    name: "Test Admin",
    email: (process.env.TEST_ADMIN_EMAIL || "testadmin@gmail.com").toLowerCase().trim(),
    password: process.env.TEST_ADMIN_PASSWORD || "testAdmin123"
};

if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI in server/.env");
    process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
console.log("✅ MongoDB connected");

// --- Seed main admin ---
const hash1 = await bcryptjs.hash(mainAdmin.password, await bcryptjs.genSalt(10));
const admin1 = await UserModel.findOneAndUpdate(
    { email: mainAdmin.email },
    { $set: { name: mainAdmin.name, email: mainAdmin.email, password: hash1, role: "ADMIN", verify_email: true, status: "Active" } },
    { upsert: true, new: true }
);
console.log(`Admin ready: ${admin1.name} <${admin1.email}> role=${admin1.role} id=${admin1._id}`);

// --- Seed temporary test admin (for portfolio testing) ---
const hash2 = await bcryptjs.hash(testAdmin.password, await bcryptjs.genSalt(10));
const expiresAt = new Date(Date.now() + 5 * 60 * 60 * 1000); // 5 hours from now
const admin2 = await UserModel.findOneAndUpdate(
    { email: testAdmin.email },
    {
        $set: {
            name: testAdmin.name,
            email: testAdmin.email,
            password: hash2,
            role: "ADMIN",
            verify_email: true,
            status: "Active",
            isTestAccount: true,
            expiresAt
        }
    },
    { upsert: true, new: true }
);
console.log(`Test admin ready: ${admin2.name} <${admin2.email}> role=${admin2.role} expiresAt=${expiresAt.toISOString()}`);
console.log("⚠️  Test admin is temporary — delete after portfolio testing.");

// --- Seed blog posts ---
const sampleBlogs = [
    {
        title: "Summer Fashion Trends 2024",
        excerpt: "Discover the hottest fashion trends for this summer season. From bold colors to lightweight fabrics, here's what's in style.",
        content: "<p>Summer is here and it's time to refresh your wardrobe. This season brings bold colors, lightweight fabrics, and versatile pieces that work for any occasion. From breezy linen shirts to flowing maxi dresses, discover the key trends that will keep you cool and stylish all season long.</p><p>Key trends include: pastel palettes, sustainable materials, oversized silhouettes, and statement accessories. Whether you're heading to the beach or a rooftop party, these looks have you covered.</p>",
        image: "/images/blog-1.svg",
        author: "Admin Team",
        status: "published",
        category: "Fashion"
    },
    {
        title: "How to Style Casual Outfits",
        excerpt: "Tips and tricks for perfect casual styling that keeps you comfortable and confident every day.",
        content: "<p>Casual doesn't mean boring. Learn how to elevate your everyday looks with simple styling tricks that make a big difference. The secret is in the details — the right fit, thoughtful layering, and accessories that complement rather than overwhelm.</p><p>Start with well-fitting basics: a classic white tee, slim jeans, and clean sneakers. Add layers like a denim jacket or lightweight cardigan. Finish with a statement watch or minimal jewelry for a polished finish.</p>",
        image: "/images/blog-2.svg",
        author: "Style Team",
        status: "published",
        category: "Styling"
    },
    {
        title: "The Rise of Sustainable Fashion",
        excerpt: "How eco-friendly fashion is changing the industry and why you should care about where your clothes come from.",
        content: "<p>Sustainability is no longer just a buzzword — it's becoming a necessity in the fashion industry. From organic cotton to recycled polyester, brands are rethinking how clothes are made, and consumers are demanding transparency.</p><p>Learn about the most sustainable fabrics, ethical manufacturing practices, and how to build a capsule wardrobe that lasts. Small changes in your shopping habits can make a big impact on the planet.</p>",
        image: "/images/blog-3.svg",
        author: "Eco Team",
        status: "published",
        category: "Sustainability"
    },
    {
        title: "Accessorizing Your Look",
        excerpt: "Complete your outfit with perfect accessories — from statement jewelry to timeless bags and shoes.",
        content: "<p>The right accessories can transform any outfit from simple to spectacular. A statement necklace, a structured handbag, or the perfect pair of shoes ties everything together and shows off your personal style.</p><p>In this guide, we cover the must-have accessories for every season, how to mix metals and textures, and the one bag you need for every occasion. Start building your accessory collection today.</p>",
        image: "/images/blog-4.svg",
        author: "Style Team",
        status: "published",
        category: "Accessories"
    },
    {
        title: "Building a Capsule Wardrobe",
        excerpt: "Less is more. Learn how to create a versatile capsule wardrobe that simplifies your morning routine.",
        content: "<p>A capsule wardrobe is a curated collection of essential pieces that work together effortlessly. By focusing on quality over quantity, you'll spend less time deciding what to wear and more time enjoying your day.</p><p>Start with neutral colors, invest in timeless pieces, and choose items that can be mixed and matched. A well-planned capsule wardrobe typically includes 30-40 pieces that cover all seasons and occasions.</p>",
        image: "/images/blog-5.svg",
        author: "Admin Team",
        status: "published",
        category: "Lifestyle"
    }
];

for (const blogData of sampleBlogs) {
    const existing = await BlogModel.findOne({ title: blogData.title });
    if (!existing) {
        await BlogModel.create(blogData);
        console.log(`Blog seeded: ${blogData.title}`);
    } else {
        console.log(`Blog already exists: ${blogData.title}`);
    }
}

// --- Seed home sliders (the banners that used to be hardcoded on the home page) ---
// These are client-relative paths so the storefront serves them from its own /public.
const sampleSliders = [
    { title: "Big Saving Days Sale", image: "/images/banner-sale.svg", link: "/productListing", status: true },
    { title: "New Arrivals", image: "/images/banner-arrivals.svg", link: "/productListing", status: true },
    { title: "Free Delivery", image: "/images/banner-shipping.svg", link: "/productListing", status: true }
];

for (const sliderData of sampleSliders) {
    const existing = await HomeSliderModel.findOne({ image: sliderData.image });
    if (!existing) {
        await HomeSliderModel.create(sliderData);
        console.log(`Slider seeded: ${sliderData.title} (${sliderData.image})`);
    } else {
        console.log(`Slider already exists: ${sliderData.title} (${sliderData.image})`);
    }
}

// --- Seed categories + demo products (the storefront is empty without these) ---
await seedCatalog();

// --- Keep demo order totals in line with the catalogue prices ---
await seedOrders();

await mongoose.disconnect();
console.log("✅ Seeding complete.");
