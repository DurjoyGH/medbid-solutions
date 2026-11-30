// data/content/home.js — the home page's starting text and pictures. Used only
// until it is first saved in Admin > Homepage & Banners.
export const DEFAULT_HOME = {
  announcement: { text: '' },
  hero: {
    headline: 'Shop Everything. Delivered Fast.',
    subcopy: 'Thousands of products across electronics, home, beauty, and more — with secure payments and nationwide delivery, all in one place.',
    eyebrow: '',
    searchPlaceholder: 'Search for products, brands and categories...',
    quickLinks: [{ label: 'Medical Equipment', href: '/shop?category=medical-equipment' }],
    figures: [
      { value: '4.9', label: 'Overall Rating' },
      { value: '12,800+', label: 'Customer Reviews' },
      { value: '3,500+', label: 'Verified Products' },
    ],
    cards: [
      { title: '100% Cash on Delivery', sub: 'Pay in cash when your order arrives' },
      { title: 'Nationwide Delivery', sub: 'Fast delivery across Bangladesh' },
    ],
  },
  newArrivals: { show: true, title: 'New Arrivals', description: 'Just landed in stock.' },
  bestSellers: { show: true, title: 'Best Selling Products', description: 'Customer favorites, ranked by orders.' },
  categories: { show: true, title: 'Choose Your Category', description: 'Browse by equipment type.', category: 'medical-equipment' },
  brands: { show: true, title: 'Shop by Brand', description: 'Trusted brands, verified sellers.' },
  trustBadges: {
    show: false,
    items: [{ icon: 'shield', title: 'Secure checkout', description: 'Your information is protected.' }],
  },
  deals: {
    show: false,
    heading: 'Featured Equipment',
    buttonLabel: 'Shop Now',
    buttonLink: '/shop',
    panels: [
      { image: 'https://picsum.photos/seed/medbid-deal-one/900/700', alt: 'Featured deal one' },
      { image: 'https://picsum.photos/seed/medbid-deal-two/900/700', alt: 'Featured deal two' },
    ],
  },
  articles: { show: true, title: 'Guides & Specs', description: 'Buying guides, delivery tips and payment explainers.' },
};
