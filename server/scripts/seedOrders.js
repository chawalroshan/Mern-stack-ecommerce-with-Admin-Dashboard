// Repairs demo orders so the admin dashboard shows believable revenue.
//
// The stored order lines keep the price that was on screen at checkout, which is
// correct for real trade — but these are demo orders captured while testing the
// payment flow, back when the catalogue still had Rs. 2,00,000 bracelets. Live,
// that summed to Rs. 37,77,000 across 18 orders. Paid orders are never touched.
//
// Idempotent: it re-reads the catalogue each run, so it can run as often as the
// seed does.
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import mongoose from "mongoose";
import OrderModel from "../models/order.model.js";
import ProductModel from "../models/product.model.js";

/**
 * Rewrites an order's line prices from the catalogue and recomputes the totals.
 * Pure on purpose so it can be tested without a database.
 *
 * @param {object} order                 order document or plain object (mutated)
 * @param {Map<string, number>} prices   product id -> current price
 * @returns {boolean} whether anything changed
 */
export function applyCataloguePrices(order, prices) {
    let changed = false;

    for (const item of order.items || []) {
        const id = String(item.product?._id ?? item.product ?? "");
        const price = prices.get(id);
        if (price === undefined) continue; // product deleted since: leave the line alone
        if (item.price !== price) {
            item.price = price;
            changed = true;
        }
    }

    const subtotal = (order.items || []).reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalAmount = subtotal + (order.shippingCost || 0);

    if (order.subtotal !== subtotal) {
        order.subtotal = subtotal;
        changed = true;
    }
    if (order.totalAmount !== totalAmount) {
        order.totalAmount = totalAmount;
        changed = true;
    }

    return changed;
}

export async function seedOrders({ log = console.log } = {}) {
    const products = await ProductModel.find({}, "name price").lean();
    const prices = new Map(products.map((product) => [String(product._id), product.price]));

    // A paid order is history and stays exactly as it was captured.
    const orders = await OrderModel.find({ paymentStatus: { $ne: "paid" } });

    let repaired = 0;
    let untouched = 0;

    for (const order of orders) {
        if (applyCataloguePrices(order, prices)) {
            await order.save();
            repaired += 1;
        } else {
            untouched += 1;
        }
    }

    log(`Orders checked: ${orders.length} unpaid, ${repaired} repriced to catalogue, ${untouched} already correct.`);
    return { checked: orders.length, repaired, untouched };
}

// Run directly: `node scripts/seedOrders.js`
const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
    dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env") });

    if (!process.env.MONGODB_URI) {
        console.error("Missing MONGODB_URI in server/.env");
        process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB connected to ${mongoose.connection.name}`);
    await seedOrders();
    await mongoose.disconnect();
    console.log("✅ Order repair complete.");
    process.exit(0);
}

export default seedOrders;
