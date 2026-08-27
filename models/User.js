import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const AddressSchema = new mongoose.Schema({
  label: { type: String, default: "" },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  city: { type: String, required: true },
  address: { type: String, required: true },
  isDefault: { type: Boolean, default: false }
});

const UserSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone:    { type: String, default: "" },
    image:    { type: String, default: "" },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    subRole: {
      type: String,
      enum: ["super_admin", "editor", "order_manager", "viewer"]
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    approved: {
      type: Boolean,
      default: false,
    },
    resetToken:       { type: String, default: null },
    resetTokenExpiry: { type: Date,   default: null },
    isVerified:       { type: Boolean, default: false },
    verificationCode: { type: String, default: null },
    verificationCodeExpiresAt: { type: Date, default: null },
    autoLoginToken:   { type: String, default: null },
    addresses: [AddressSchema],
    notifications: {
      orderUpdates: { type: Boolean, default: true },
      promotions: { type: Boolean, default: false },
      newArrivals: { type: Boolean, default: true },
    },
    adminNotifications: {
      newOrderAlert: { type: Boolean, default: true },
      newCustomerAlert: { type: Boolean, default: true },
      refundAlert: { type: Boolean, default: true },
    },
  },
  { timestamps: true, strict: false }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

if (mongoose.models.User) {
  delete mongoose.models.User;
}

export default mongoose.model("User", UserSchema);