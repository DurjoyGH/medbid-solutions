// data/admin/settingsData.js
// Mock platform settings (Step 1 — Frontend). Real persistence needs a
// Settings/PlatformConfig model — Step 2/3. Two fields here aren't purely
// hypothetical: `maintenanceMode` already has a real consumer
// (components/layout/AnnouncementBar.jsx fetches /api/settings and shows a
// maintenance banner when true), and `cancellationWindowHours` /
// `freeShippingThreshold` are currently hardcoded elsewhere in the codebase
// (pages/api/orders/[id]/index.js, pages/account/orders.js, productsData.js,
// AnnouncementBar's fallback text) rather than read from any settings
// source — this page is where FR-029 says those should live, but actually
// replacing the hardcoded values is Step 3 work.

export const initialSettings = {
  general: {
    storeName: 'MedBid Solutions',
    supportEmail: 'support@medbidsolutions.com',
    supportPhone: '+880 1570-237565',
    address: 'Dhaka, Bangladesh',
  },
  taxCurrency: {
    currencyCode: 'BDT',
    currencySymbol: '৳',
    taxName: 'VAT',
    taxRate: 0,
    pricesIncludeTax: true,
  },
  ordersShipping: {
    cancellationWindowHours: 12,
    freeShippingThreshold: 2000,
    lowStockThreshold: 15,
    returnWindowDays: 7,
  },
  notifications: {
    newOrderAlerts: true,
    refundAlerts: true,
    lowStockAlerts: true,
    newCustomerAlerts: false,
    alertRecipients: 'rafiq@medbidsolutions.com, nusrat.admin@medbidsolutions.com',
  },
  maintenance: {
    maintenanceMode: false,
  },
};

// Read-only — these are env-var-based integrations. Never expose actual
// secrets/API keys in an admin UI form; this is a status check only.
export const integrationStatus = [
  { name: 'Pathao Courier API', status: 'Connected', detail: 'Used for delivery cost calculation and consignment creation.' },
  { name: 'Cloudinary (Image Uploads)', status: 'Connected', detail: 'Used for product, brand, and blog image uploads.' },
  { name: 'Email (SMTP via Nodemailer)', status: 'Connected', detail: 'Used for OTP, order, and admin notification emails.' },
  { name: 'SSLCommerz', status: 'Not Configured', detail: 'Payment gateway — needs merchant credentials before it can process real payments.' },
  { name: 'bKash / Nagad / Rocket', status: 'Not Configured', detail: 'Mobile wallet payments — needs provider API credentials.' },
];
