/**
 * scripts/seedAdmin.js
 * Run once: node scripts/seedAdmin.js
 */

const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
require("dotenv").config({ path: ".env.local" });

const ADMIN_EMAIL    = process.env.ADMIN_EMAIL    || "durjoy.dev.ai@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin12345";
const ADMIN_NAME     = process.env.ADMIN_NAME     || "Super Admin";

const UserSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    email:    { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone:    { type: String, default: "" },
    image:    { type: String, default: "" },
    role:     { type: String, enum: ["user", "admin"], default: "user" },
    subRole:  { type: String, enum: ["super_admin", "editor", "order_manager", "customer"], default: "customer" },
    approved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  const existing = await User.findOne({ email: ADMIN_EMAIL });

  if (existing) {
    if (existing.role !== "admin" || existing.subRole !== "super_admin") {
      existing.role     = "admin";
      existing.subRole  = "super_admin";
      existing.approved = true;
      await existing.save();
      console.log(`Updated "${ADMIN_EMAIL}" to super_admin.`);
    } else {
      console.log(`Admin "${ADMIN_EMAIL}" already exists as super_admin. Nothing to do.`);
    }
    await mongoose.disconnect();
    return;
  }

  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.create({
    name:     ADMIN_NAME,
    email:    ADMIN_EMAIL,
    password: hashed,
    role:     "admin",
    subRole:  "super_admin",
    approved: true,
  });

  console.log(`Admin created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log("Change the password after first login!");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});