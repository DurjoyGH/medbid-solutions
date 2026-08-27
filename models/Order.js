//models/Order.js

import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true },
  image: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  salePrice: { type: Number },
  color: { type: String },
  size: { type: String },
});

const OrderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [OrderItemSchema],
    subtotal: { type: Number, required: true, default: 0 },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String },
    shippingFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Processing", "Shipped", "Delivered", "Cancelled", "Returned"],
      default: "Processing",
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      city: { type: String, required: true },
      zone: { type: String },
      area: { type: String },
      address: { type: String, required: true },
      cityId: { type: Number, required: true },
      zoneId: { type: Number, required: true },
      areaId: { type: Number }, 
    },
    pathao: {
    consignment_id: { type: String },
    delivery_fee: { type: Number },
    order_status: { type: String, default: "Pending" },
   },
    paymentMethod: { type: String, default: "Cash on Delivery" },
    isRead: { type: Boolean, default: false },
    inventoryRestored: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
