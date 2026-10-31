// data/home/heroData.js
// Generic marketplace hero content — replaces old sector-specific copy.
// Will be made admin-editable via the Homepage model in Step 2 (Database).

export const heroContent = {
  eyebrow: 'MedBid Solutions Marketplace',
  headline: 'Shop Everything. Delivered Fast.',
  subcopy:
    "Thousands of products across electronics, home, beauty, and more — with secure payments and nationwide delivery, all in one place.",
  searchPlaceholder: 'Search for products, brands and categories...',
};

export const heroQuickLinks = [
  { label: 'Electronics', href: '/shop?category=electronics' },
  { label: 'Home & Kitchen', href: '/shop?category=home-kitchen' },
  { label: 'Beauty', href: '/shop?category=beauty-personal-care' },
  { label: 'Sports & Outdoor', href: '/shop?category=sports-outdoor' },
];

export const heroStats = [
  { label: 'Products Listed', value: '3,000+' },
  { label: 'Categories', value: '50+' },
  { label: 'Delivery Coverage', value: 'Nationwide' },
  { label: 'Avg. Customer Rating', value: '4.8 / 5' },
];
