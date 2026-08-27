// data/home/trustBadgesData.js
// Trust strip content mapping directly to SRS functional requirements:
// FR-017 (shipping), FR-013 (payments), FR-010/FR-012 (cancellation/returns),
// FR-016 (verified reviews).

export const trustBadges = [
  {
    id: 'delivery',
    icon: 'Truck',
    title: 'Fast, Reliable Delivery',
    description: 'Own-fleet and trusted courier partners get every order to your door, nationwide.',
  },
  {
    id: 'payments',
    icon: 'CreditCard',
    title: 'Flexible Payment Options',
    description: 'Mobile wallets, cards, or Cash on Delivery — checkout the way that works for you.',
  },
  {
    id: 'returns',
    icon: 'RotateCcw',
    title: 'Easy Cancellations & Returns',
    description: 'Cancel within 12 hours of ordering, or request a return after delivery — no hassle.',
  },
  {
    id: 'secure',
    icon: 'ShieldCheck',
    title: 'Secure & Verified',
    description: 'Encrypted checkout and product reviews from verified buyers only.',
  },
];
