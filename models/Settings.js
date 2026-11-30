// models/Settings.js
import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema(
  {
    general: {
      storeName: { type: String, default: 'MedBid Solutions' },
      supportEmail: { type: String, default: '' },
      supportPhone: { type: String, default: '' },
      address: { type: String, default: '' },
    },
    taxCurrency: {
      currencyCode: { type: String, default: 'BDT' },
      currencySymbol: { type: String, default: '৳' },
      taxName: { type: String, default: 'VAT' },
      taxRate: { type: Number, default: 0 },
      pricesIncludeTax: { type: Boolean, default: true },
    },
    ordersShipping: {
      cancellationWindowHours: { type: Number, default: 12 }, // FR-010 — currently hardcoded in the API route; Step 3 should read this instead
      freeShippingThreshold: { type: Number, default: 2000 },
      shippingFeeDhakaCity: { type: Number, default: 60 },
      shippingFeeDhakaDivision: { type: Number, default: 90 },
      shippingFeeOutsideDhaka: { type: Number, default: 120 },
      deliveryDaysDhakaCity: { type: String, default: '1–2' },
      deliveryDaysDhakaDivision: { type: String, default: '2–3' },
      deliveryDaysOutsideDhaka: { type: String, default: '3–5' },
      lowStockThreshold: { type: Number, default: 15 },
      returnWindowDays: { type: Number, default: 7 },
    },
    notifications: {
      newOrderAlerts: { type: Boolean, default: true },
      refundAlerts: { type: Boolean, default: true },
      lowStockAlerts: { type: Boolean, default: true },
      newCustomerAlerts: { type: Boolean, default: false },
      contactMessageAlerts: { type: Boolean, default: true },
      alertRecipients: { type: String, default: '' },
    },
    maintenance: {
      maintenanceMode: { type: Boolean, default: false }, // already has a real consumer: AnnouncementBar.jsx
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  },
  { timestamps: true }
);

// Singleton accessor — Settings should only ever have one document.
SettingsSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) doc = await this.create({});
  return doc;
};

export default mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
