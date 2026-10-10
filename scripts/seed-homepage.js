const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

const Homepage = require('../models/Homepage').default || require('../models/Homepage');
const Category = require('../models/Category').default || require('../models/Category');

const heroContent = {
  eyebrow: 'NovaMart Marketplace',
  headline: 'Shop Everything. Delivered Fast.',
  subcopy: "Thousands of products across electronics, home, beauty, and more — with secure payments and nationwide delivery, all in one place.",
  searchPlaceholder: 'Search for products, brands and categories...',
};

const heroQuickLinks = [
  { label: 'Electronics', href: '/shop?category=electronics' },
  { label: 'Home & Kitchen', href: '/shop?category=home-kitchen' },
  { label: 'Beauty', href: '/shop?category=beauty-personal-care' },
  { label: 'Sports & Outdoor', href: '/shop?category=sports-outdoor' },
];

const heroStats = [
  { label: 'Products Listed', value: '3,000+' },
  { label: 'Categories', value: '50+' },
  { label: 'Delivery Coverage', value: 'Nationwide' },
  { label: 'Avg. Customer Rating', value: '4.8 / 5' },
];

const dealsPromo = {
  heading: "Today's Top Deals",
  ctaLabel: 'Shop All Deals',
  ctaLink: '/shop?deals=true&sort=deals',
  panels: [
    {
      image: 'https://picsum.photos/seed/novamart-deal-1/900/1100',
      alt: 'Featured deal collection one',
    },
    {
      image: 'https://picsum.photos/seed/novamart-deal-2/900/1100',
      alt: 'Featured deal collection two',
    },
  ],
};

const trustBadges = [
  {
    icon: 'Truck',
    title: 'Fast, Reliable Delivery',
    description: 'Own-fleet and trusted courier partners get every order to your door, nationwide.',
  },
  {
    icon: 'CreditCard',
    title: 'Flexible Payment Options',
    description: 'Mobile wallets, cards, or Cash on Delivery — checkout the way that works for you.',
  },
  {
    icon: 'RotateCcw',
    title: 'Easy Cancellations & Returns',
    description: 'Cancel within 12 hours of ordering, or request a return after delivery — no hassle.',
  },
  {
    icon: 'ShieldCheck',
    title: 'Secure & Verified',
    description: 'Encrypted checkout and product reviews from verified buyers only.',
  },
];

const mockCategories = [
  { id: 'electronics', image: 'https://picsum.photos/seed/novamart-electronics/720/960' },
  { id: 'home-kitchen', image: 'https://picsum.photos/seed/novamart-home/720/960' },
  { id: 'beauty-personal-care', image: 'https://picsum.photos/seed/novamart-beauty/720/960' },
  { id: 'sports-outdoor', image: 'https://picsum.photos/seed/novamart-sports/720/960' },
  { id: 'accessories', image: 'https://picsum.photos/seed/novamart-accessories/720/960' },
  { id: 'books-stationery', image: 'https://picsum.photos/seed/novamart-books/720/960' },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const hp = await Homepage.getSingleton();
  hp.hero = heroContent;
  hp.heroQuickLinks = heroQuickLinks;
  hp.heroStats = heroStats;
  hp.dealsPromo = dealsPromo;
  hp.trustBadges = trustBadges;
  
  const categories = await Category.find();
  const catMap = Object.fromEntries(categories.map(c => [c.slug, c._id]));
  
  const categorySelection = [];
  mockCategories.forEach((mockCat, index) => {
    if (catMap[mockCat.id]) {
      categorySelection.push({
        category: catMap[mockCat.id],
        image: mockCat.image,
        visible: true,
        order: index
      });
    }
  });
  
  hp.categorySelection = categorySelection;
  await hp.save();
  
  console.log("Homepage seeded!");
  process.exit(0);
}

seed().catch(console.error);
