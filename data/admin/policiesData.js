// data/admin/policiesData.js
// Mock policy/FAQ/about content (Step 1 — Frontend). Real persistence
// (matching the DB Design doc's faq_entries table: question, answer,
// category, locale, display_order, is_active) is Step 2/3.

export const initialPolicies = [
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    route: '/privacy-policy',
    lastUpdated: '2026-07-01',
    content: 'We collect only the information needed to process your orders and improve your shopping experience — your name, contact details, delivery address, and order history. We never sell your personal information to third parties. Payment details are processed securely through our payment partners and are never stored on our servers in full.',
  },
  {
    id: 'terms-of-service',
    title: 'Terms of Service',
    route: '/terms-of-service',
    lastUpdated: '2026-07-01',
    content: 'By using MedBid Solutions, you agree to provide accurate information at checkout, use the platform only for lawful purchases, and respect our pricing and promotional terms. MedBid Solutions reserves the right to cancel orders that appear fraudulent or violate these terms.',
  },
  {
    id: 'shipping',
    title: 'Shipping & Delivery',
    route: '/shipping',
    lastUpdated: '2026-08-15',
    content: 'Orders are delivered nationwide via trusted courier partners or, where available, our own delivery fleet. Delivery typically takes 3–5 business days within Dhaka and 5–7 business days nationwide. Shipping cost is calculated automatically at checkout based on your delivery zone and order weight.',
  },
  {
    id: 'returns',
    title: 'Returns & Exchanges',
    route: '/returns',
    lastUpdated: '2026-08-15',
    content: 'Items can be returned within 7 days of delivery if unused and in original packaging. Once approved, refunds for digital payments are returned to the original payment method; Cash on Delivery orders are refunded via bank transfer or mobile wallet payout instead.',
  },
];

export const FAQ_CATEGORIES = ['Orders & Shipping', 'Payments', 'Returns & Refunds', 'Account & Security', 'General'];

export const initialFaqs = [
  { id: 'faq1', question: 'How long does delivery take?', answer: 'Most orders arrive within 3–5 business days in Dhaka, and 5–7 days nationwide.', category: 'Orders & Shipping', order: 0, isActive: true },
  { id: 'faq2', question: 'What payment methods do you accept?', answer: 'We accept Cash on Delivery, bKash, Nagad, Rocket, Card payments, and SSLCommerz.', category: 'Payments', order: 1, isActive: true },
  { id: 'faq3', question: 'Can I cancel my order after placing it?', answer: 'Yes — orders can be cancelled within 12 hours of placing them, as long as they have not yet been dispatched.', category: 'Orders & Shipping', order: 2, isActive: true },
  { id: 'faq4', question: 'How do I return an item?', answer: 'Once your order is delivered, you can request a return within 7 days from your Order History page.', category: 'Returns & Refunds', order: 3, isActive: true },
  { id: 'faq5', question: 'Do I need an account to place an order?', answer: 'No — you can check out as a guest using just your name, phone number, and delivery address.', category: 'Account & Security', order: 4, isActive: true },
  { id: 'faq6', question: 'How do I track my order?', answer: 'Use the Track Your Order page with your order number and phone number, or check your Order History if you have an account.', category: 'Orders & Shipping', order: 5, isActive: true },
  { id: 'faq7', question: 'Is my payment information secure?', answer: 'Yes — all checkout pages are encrypted, and we never store your full card details on our servers.', category: 'Payments', order: 6, isActive: false },
];

export const initialAbout = {
  title: 'About MedBid Solutions',
  subtitle: 'One Marketplace. Everything You Need.',
  body: "MedBid Solutions brings together everyday essentials — electronics, home goods, beauty, and more — into one place, backed by secure payments and dependable delivery across Bangladesh.",
  missionStatement: "We believe online shopping should be simple, honest, and fast — no matter what you're looking for.",
};
