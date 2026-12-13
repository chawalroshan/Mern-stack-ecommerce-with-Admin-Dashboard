// Create / update the single admin account (idempotent, safe to re-run).
// Usage (from server/):  npm run seed:admin
// Override without editing code:
//   ADMIN_NAME="Roshan Chawal" ADMIN_EMAIL=chawalroshan@gmail.com ADMIN_PASSWORD=roshan123 npm run seed:admin
// ponytail: the requested default is baked in for one-command local setup —
// set ADMIN_PASSWORD in .env (and a strong value) before any shared/prod DB.
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import UserModel from "../models/user.model.js";

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env") });

const name = process.env.ADMIN_NAME || "Roshan Chawal";
const email = (process.env.ADMIN_EMAIL || "chawalroshan@gmail.com").toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || "roshan123";

if (!process.env.MONGODB_URI) {
  console.error("Missing MONGODB_URI in server/.env");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const hash = await bcryptjs.hash(password, await bcryptjs.genSalt(10));
const admin = await UserModel.findOneAndUpdate(
  { email },
  { $set: { name, email, password: hash, role: "ADMIN", verify_email: true, status: "Active" } },
  { upsert: true, new: true }
);
console.log(`Admin ready: ${admin.name} <${admin.email}> role=${admin.role} id=${admin._id}`);
await mongoose.disconnect();
