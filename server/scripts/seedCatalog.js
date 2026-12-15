// Seeds the storefront catalogue: category tree + a realistic demo product set.
// Idempotent and safe to re-run — this is the single source of truth for demo
// data (see issue #9: hand-edited prices had drifted to Rs. 2,00,000 bracelets).
//
// Products are matched by name. Existing records keep their Cloudinary photos
// and _id, so carts, wishlists and order history keep pointing at real rows —
// only the commercial fields (price, stock, rating, featured) are corrected.
//
// Usage (from server/):  npm run seed:catalog
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import mongoose from "mongoose";
import CategoryModel from "../models/category.model.js";
import ProductModel from "../models/product.model.js";

// Category tree mirrors what the storefront navigation expects. `aliases` lets
// the seed repair older typo'd rows ("jwellery", "Makup") instead of creating
// duplicate branches next to them.
const CATEGORY_TREE = [
    { name: "Fashion", image: "/images/category-fashion.png", children: ["Men", "Women", "Kids"] },
    { name: "Electronics", image: "/images/category-electronics.png", children: ["Mobile Phones", "Laptops", "Tablets", "Cameras", "Headphones & Earbuds", "Smart Watches", "Home Appliances"] },
    { name: "Bags", image: "/images/category-bags.png", children: ["Handbags", "Backpacks"] },
    { name: "Beauty", image: "/images/category-beauty.png", children: ["Makeup", "Skincare"], aliases: [{ name: "Makup", children: { Makeup: "Makup" } }] },
    { name: "Footwear", image: "/images/category-footwear.png", children: ["Mens footwear", "Womens footwear", "Kids footwear"] },
    { name: "Groceries", image: "/images/category-groceries.png", children: ["Fruits", "Vegetables", "Dairy"] },
    { name: "Wellness", image: "/images/category-wellness.png", children: ["Vitamins", "Nutrition"] },
    { name: "Jewellery", image: "/images/category-jewellery.png", children: ["Golds", "Silver"], aliases: [{ name: "jwellery" }] }
];

// Realistic Nepali-market prices. The first batch already exists in the live DB
// and is corrected in place; the rest fills out every category.
const PRODUCTS = [
    {
        name: "Bracelet",
        description: "A slim stainless-steel bracelet with a brushed gold finish. Light enough for daily wear and finished with a secure clasp.",
        brand: "Nepali Craft",
        price: 1850, oldePrice: 2600, countInStock: 24, rating: 4.4, isFeatured: true,
        cat: "Jewellery", subCat: "Golds", image: "/images/product-jewellery.svg"
    },
    {
        name: "Necklace",
        description: "Layered pendant necklace in gold-tone brass with an adjustable chain. Packaged in a gift box.",
        brand: "Nepali Craft",
        price: 3200, oldePrice: 4500, countInStock: 12, rating: 4.8, isFeatured: true,
        cat: "Jewellery", subCat: "Golds", image: "/images/product-jewellery.svg"
    },
    {
        name: "Gold Plated Earrings",
        description: "Pair of lightweight gold-plated studs with a matte finish. Hypoallergenic posts, suitable for sensitive ears.",
        brand: "Nepali Craft",
        price: 1290, oldePrice: 1800, countInStock: 28, rating: 4.2,
        cat: "Jewellery", subCat: "Silver", image: "/images/product-jewellery.svg"
    },
    {
        name: "shirt",
        description: "Regular-fit cotton shirt in a soft oxford weave. Button-down collar, single chest pocket, machine washable.",
        brand: "Denmark",
        price: 1450, oldePrice: 1990, countInStock: 40, rating: 4.6,
        cat: "Fashion", subCat: "Men", image: "/images/product-fashion.svg"
    },
    {
        name: "Kurthi",
        description: "Hand-block printed cotton kurthi with side slits and three-quarter sleeves. Breathable enough for Kathmandu summers.",
        brand: "Foska",
        price: 2400, oldePrice: 3200, countInStock: 18, rating: 4.7, isFeatured: true,
        cat: "Fashion", subCat: "Women", image: "/images/product-fashion.svg"
    },
    {
        name: "Cotton T-Shirt",
        description: "Everyday crew-neck tee in combed cotton. Pre-shrunk, mid-weight, and holds its shape after repeated washing.",
        brand: "NepMart Basics",
        price: 890, oldePrice: 1200, countInStock: 60, rating: 4.2,
        cat: "Fashion", subCat: "Men", image: "/images/product-fashion.svg"
    },
    {
        name: "Himalaya Face Wash",
        description: "Gentle herbal face wash with neem and turmeric. Lifts dirt and excess oil without leaving the skin tight.",
        brand: "Himalaya",
        price: 265, oldePrice: 349, countInStock: 55, rating: 4.5, isFeatured: true,
        cat: "Beauty", subCat: "Skincare", image: "/images/product-beauty.svg"
    },
    {
        name: "Matte Lipstick Set",
        description: "Set of four long-wear matte shades from nude to brick red. Transfer-resistant formula with a built-in moisturiser.",
        brand: "Glow Nepal",
        price: 1150, oldePrice: 1500, countInStock: 34, rating: 4.4,
        cat: "Beauty", subCat: "Makeup", image: "/images/product-beauty.svg"
    },
    {
        name: "Laptop",
        description: "Acer 14-inch laptop with 16 GB RAM and a 512 GB SSD. Weighs 1.4 kg, all-day battery, and a backlit keyboard.",
        brand: "Acer",
        price: 62990, oldePrice: 71000, countInStock: 9, rating: 4.6, isFeatured: true,
        cat: "Electronics", subCat: "Laptops"
    },
    {
        name: "Wireless Earbuds",
        description: "Bluetooth 5.3 earbuds with active noise cancellation and 28 hours of playback with the charging case.",
        brand: "Soundcore",
        price: 2799, oldePrice: 3999, countInStock: 45, rating: 4.5, isFeatured: true,
        cat: "Electronics", subCat: "Headphones & Earbuds", image: "/images/product-electronics.svg"
    },
    {
        name: "Smart Watch",
        description: "1.8-inch AMOLED fitness watch with heart-rate and SpO2 tracking, 100+ sports modes, and 10-day battery life.",
        brand: "Amazfit",
        price: 4999, oldePrice: 6499, countInStock: 26, rating: 4.3,
        cat: "Electronics", subCat: "Smart Watches", image: "/images/product-electronics.svg"
    },
    {
        name: "Kids Bags",
        description: "Water-resistant school backpack with a padded laptop sleeve, reflective strips, and a lightweight frame.",
        brand: "Unicorn bags",
        price: 1150, oldePrice: 1600, countInStock: 32, rating: 4.3, isFeatured: true,
        cat: "Bags", subCat: "Backpacks"
    },
    {
        name: "Laptop Backpack",
        description: "28-litre commuter backpack with a suspended 15.6-inch laptop compartment and a hidden anti-theft pocket.",
        brand: "Wildcraft",
        price: 1850, oldePrice: 2499, countInStock: 35, rating: 4.6,
        cat: "Bags", subCat: "Backpacks", image: "/images/product-bags.svg"
    },
    {
        name: "Leather Handbag",
        description: "Structured vegan-leather handbag with a detachable shoulder strap and two internal zip pockets.",
        brand: "Everest Leather",
        price: 3450, oldePrice: 4300, countInStock: 14, rating: 4.7,
        cat: "Bags", subCat: "Handbags", image: "/images/product-bags.svg"
    },
    {
        name: "Running Shoes",
        description: "Breathable mesh runners with a cushioned EVA midsole and a grippy rubber outsole for wet pavements.",
        brand: "Goldstar",
        price: 3899, oldePrice: 5200, countInStock: 30, rating: 4.5,
        cat: "Footwear", subCat: "Mens footwear", image: "/images/product-footwear.svg"
    },
    {
        name: "Women's Sandals",
        description: "Everyday flat sandals with a cushioned footbed and adjustable ankle strap. Flexible sole, easy to pack.",
        brand: "Goldstar",
        price: 1650, oldePrice: 2200, countInStock: 22, rating: 4.2,
        cat: "Footwear", subCat: "Womens footwear", image: "/images/product-footwear.svg"
    },
    {
        name: "Organic Vegetables Basket",
        description: "Weekly seasonal basket of locally grown vegetables, sourced from farms around the Kathmandu valley.",
        brand: "NepMart Fresh",
        price: 450, oldePrice: 600, countInStock: 40, rating: 4.1,
        cat: "Groceries", subCat: "Vegetables", image: "/images/product-groceries.svg"
    },
    {
        name: "Vitamin C Tablets",
        description: "60 chewable vitamin C tablets with zinc, 1000 mg per serving. Supports daily immunity.",
        brand: "Nutra Nepal",
        price: 950, oldePrice: 1250, countInStock: 38, rating: 4.4,
        cat: "Wellness", subCat: "Vitamins", image: "/images/product-wellness.svg"
    },
    {
        name: "Protein Powder 1kg",
        description: "Whey protein blend with 24 g of protein per scoop. Mixes clean in water or milk, chocolate flavour.",
        brand: "Nutra Nepal",
        price: 4250, oldePrice: 5500, countInStock: 16, rating: 4.6,
        cat: "Wellness", subCat: "Nutrition", image: "/images/product-wellness.svg"
    }
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nameMatcher = (names) => new RegExp(`^(${names.map(escapeRegex).join("|")})$`, "i");
const discountPercent = (price, oldePrice) =>
    oldePrice > price ? Math.round(((oldePrice - price) / oldePrice) * 100) : 0;

async function findOrCreateCategory({ name, aliases = [], parentId = null, level = 1, images = [], path = "" }) {
    const matcher = nameMatcher([name, ...aliases]);
    const existing = await CategoryModel.findOne({ name: matcher, parentId });

    if (existing) {
        // Repair the display name (typos) and make sure the storefront image is set.
        const updates = {};
        if (existing.name !== name) updates.name = name;
        if (images.length && (!existing.images || existing.images.length === 0)) updates.images = images;
        if (Object.keys(updates).length) {
            existing.set(updates);
            await existing.save();
        }
        return existing;
    }

    return CategoryModel.create({ name, images, parentId, level, path, isActive: true });
}

export async function seedCatalog({ log = console.log } = {}) {
    const stats = { categoriesAdded: 0, categoriesFixed: 0, productsAdded: 0, productsUpdated: 0 };
    const byName = new Map();

    for (const branch of CATEGORY_TREE) {
        const before = await CategoryModel.findOne({ name: nameMatcher([branch.name, ...(branch.aliases || []).map((a) => a.name)]), parentId: null });
        const parent = await findOrCreateCategory({
            name: branch.name,
            aliases: (branch.aliases || []).map((a) => a.name),
            images: [branch.image],
            level: 1
        });

        if (!before) stats.categoriesAdded += 1;
        else if (before.name !== branch.name) stats.categoriesFixed += 1;

        byName.set(branch.name, { doc: parent, children: new Map() });

        for (const childName of branch.children) {
            // A renamed sub-category (e.g. "Makup" -> "Makeup") is matched via the alias table.
            const childAliases = (branch.aliases || [])
                .map((alias) => alias.children?.[childName])
                .filter(Boolean);
            const child = await findOrCreateCategory({
                name: childName,
                aliases: childAliases,
                parentId: parent._id,
                level: 2,
                path: `${parent.name}`
            });
            byName.get(branch.name).children.set(childName, child);
        }
    }

    log(`Categories ready: ${CATEGORY_TREE.length} top level, ${stats.categoriesAdded} added, ${stats.categoriesFixed} renamed.`);

    for (const product of PRODUCTS) {
        const branch = byName.get(product.cat);
        if (!branch) {
            log(`Skipping ${product.name}: unknown category ${product.cat}`);
            continue;
        }
        const subCategory = branch.children.get(product.subCat);
        if (!subCategory) {
            log(`Skipping ${product.name}: unknown sub-category ${product.cat} / ${product.subCat}`);
            continue;
        }

        const fields = {
            name: product.name,
            description: product.description,
            brand: product.brand,
            price: product.price,
            oldePrice: product.oldePrice,
            countInStock: product.countInStock,
            rating: product.rating,
            isFeatured: Boolean(product.isFeatured),
            discount: discountPercent(product.price, product.oldePrice),
            catName: branch.doc.name,
            catId: branch.doc._id.toString(),
            subCat: subCategory.name,
            subCatId: subCategory._id.toString(),
            category: branch.doc._id
        };

        const existing = await ProductModel.findOne({ name: nameMatcher([product.name]) });

        if (existing) {
            // Leave real photos untouched, but replace the generic placeholder
            // with the category illustration when one exists.
            existing.set(fields);
            const currentImages = existing.images || [];
            const isPlaceholderOnly = currentImages.length === 0
                || currentImages.every((src) => src === "/images/product-placeholder.svg");
            if (product.image && isPlaceholderOnly) {
                existing.images = [product.image];
            }
            await existing.save();
            stats.productsUpdated += 1;
        } else {
            await ProductModel.create({
                ...fields,
                images: [product.image || "/images/product-placeholder.svg"]
            });
            stats.productsAdded += 1;
        }
    }

    const pruned = await pruneEmptyDuplicateCategories(log);

    log(`Products ready: ${stats.productsAdded} added, ${stats.productsUpdated} corrected (prices, stock, ratings, featured).`);
    if (pruned) log(`Removed ${pruned} empty duplicate categor${pruned === 1 ? "y" : "ies"}.`);
    return { ...stats, duplicatesRemoved: pruned };
}

/**
 * Older branches were created under a misspelled name ("jwellery") alongside the
 * correctly spelled one. Once the products point at the canonical branch the old
 * one is an empty ghost in the storefront navigation, so drop it — but only when
 * it genuinely has no products and no product-bearing children.
 */
async function pruneEmptyDuplicateCategories(log) {
    let removed = 0;

    for (const branch of CATEGORY_TREE) {
        for (const alias of branch.aliases || []) {
            if (alias.name.toLowerCase() === branch.name.toLowerCase()) continue;

            const duplicate = await CategoryModel.findOne({
                name: nameMatcher([alias.name]),
                parentId: null
            });
            if (!duplicate) continue;

            const children = await CategoryModel.find({ parentId: duplicate._id });
            const childIds = children.map((child) => child._id);
            const inUse = await ProductModel.countDocuments({
                $or: [
                    { category: duplicate._id },
                    { catId: duplicate._id.toString() },
                    { category: { $in: childIds } },
                    { catId: { $in: childIds.map((id) => id.toString()) } }
                ]
            });

            if (inUse > 0) {
                log(`Keeping "${duplicate.name}": still has ${inUse} product(s).`);
                continue;
            }

            await CategoryModel.deleteMany({ _id: { $in: [duplicate._id, ...childIds] } });
            log(`Removed empty duplicate category "${duplicate.name}" (superseded by "${branch.name}").`);
            removed += 1;
        }
    }

    return removed;
}

// Run directly: `node scripts/seedCatalog.js`
const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
    dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env") });

    if (!process.env.MONGODB_URI) {
        console.error("Missing MONGODB_URI in server/.env");
        process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB connected to ${mongoose.connection.name}`);
    await seedCatalog();
    await mongoose.disconnect();
    console.log("✅ Catalogue seeding complete.");
    process.exit(0);
}

export default seedCatalog;
