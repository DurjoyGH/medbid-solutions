import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema({
  general: {
    siteName: { type: String, default: "64/4 Ateliers" },
    tagline: { type: String, default: "The Essence of Purposeful Design" },
    supportEmail: { type: String, default: "support@64ateliers.com" },
    phone: { type: String, default: "+880 1711-234567" },
    address: { type: String, default: "House 12, Road 7, Banani, Dhaka 1213, Bangladesh" },
    currency: { type: String, default: "BDT" },
    timezone: { type: String, default: "Asia/Dhaka" },
    maintenanceMode: { type: Boolean, default: false },
  },
  shipping: {
    standardDays: { type: String, default: "3–5 business days" },
    insideDhakaCityCost: { type: Number, default: 0 },
    outsideDhakaCityCost: { type: Number, default: 0 },
    outsideDhakaDivisionCost: { type: Number, default: 0 }
  }
}, { timestamps: true });

if (mongoose.models.Settings) {
  delete mongoose.models.Settings;
}
export default mongoose.model("Settings", settingsSchema);
