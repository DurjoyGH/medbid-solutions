// constants/navigation.js
import { brands } from '@/data/home/brandsData';

// NOTE: `type=` query values below are URL-encoded to match the exact
// `product.type` strings in data/products/productsData.js (useFilters does
// a strict string match, so these must line up character-for-character).

export const navLinks = [
  { label: 'Home', href: '/' },
  {
    label: 'Shop',
    href: '/shop',
    megaMenu: [
      {
        title: 'Shop by Category',
        links: [
          {
            label: 'Electronics',
            href: '/shop?category=electronics',
            isAccordion: true,
            id: 'cat-electronics',
            subLinks: [
              { label: 'Mobile & Accessories', href: '/shop?category=electronics&type=Mobile%20%26%20Accessories' },
              { label: 'Audio', href: '/shop?category=electronics&type=Audio' },
              { label: 'Wearables', href: '/shop?category=electronics&type=Wearables' },
              { label: 'Computers', href: '/shop?category=electronics&type=Computers' },
            ],
          },
          {
            label: 'Home & Kitchen',
            href: '/shop?category=home-kitchen',
            isAccordion: true,
            id: 'cat-home-kitchen',
            subLinks: [
              { label: 'Furniture', href: '/shop?category=home-kitchen&type=Furniture' },
              { label: 'Kitchenware', href: '/shop?category=home-kitchen&type=Kitchenware' },
              { label: 'Home Decor', href: '/shop?category=home-kitchen&type=Home%20Decor' },
              { label: 'Bedding', href: '/shop?category=home-kitchen&type=Bedding' },
            ],
          },
          {
            label: 'Beauty & Personal Care',
            href: '/shop?category=beauty-personal-care',
            isAccordion: true,
            id: 'cat-beauty',
            subLinks: [
              { label: 'Skincare', href: '/shop?category=beauty-personal-care&type=Skincare' },
              { label: 'Makeup', href: '/shop?category=beauty-personal-care&type=Makeup' },
              { label: 'Haircare', href: '/shop?category=beauty-personal-care&type=Haircare' },
              { label: 'Fragrance', href: '/shop?category=beauty-personal-care&type=Fragrance' },
            ],
          },
          {
            label: 'Sports & Outdoor',
            href: '/shop?category=sports-outdoor',
            isAccordion: true,
            id: 'cat-sports',
            subLinks: [
              { label: 'Fitness Equipment', href: '/shop?category=sports-outdoor&type=Fitness%20Equipment' },
              { label: 'Outdoor Gear', href: '/shop?category=sports-outdoor&type=Outdoor%20Gear' },
              { label: 'Sportswear', href: '/shop?category=sports-outdoor&type=Sportswear' },
            ],
          },
          {
            label: 'Bags & Accessories',
            href: '/shop?category=accessories',
            isAccordion: true,
            id: 'cat-accessories',
            subLinks: [
              { label: 'Backpacks', href: '/shop?category=accessories&type=Backpacks' },
              { label: 'Wallets', href: '/shop?category=accessories&type=Wallets' },
              { label: 'Jewelry', href: '/shop?category=accessories&type=Jewelry' },
              { label: 'Watches', href: '/shop?category=accessories&type=Watches' },
            ],
          },
          {
            label: 'Books & Stationery',
            href: '/shop?category=books-stationery',
            isAccordion: true,
            id: 'cat-books',
            subLinks: [
              { label: 'Fiction', href: '/shop?category=books-stationery&type=Fiction' },
              { label: 'Non-Fiction', href: '/shop?category=books-stationery&type=Non-Fiction' },
              { label: 'Stationery', href: '/shop?category=books-stationery&type=Stationery' },
              { label: 'Office Supplies', href: '/shop?category=books-stationery&type=Office%20Supplies' },
            ],
          },
        ],
      },
      {
        title: 'Shop by Brand',
        links: [
          ...brands.slice(0, 6).map((b) => ({ label: b.name, href: `/shop?brand=${b.id}` })),
          { label: 'Show More...', href: '/shop' },
        ],
      },
      {
        title: 'Trending Now',
        links: [
          { label: 'New Arrivals', href: '/shop?sort=newest' },
          { label: 'Best Sellers', href: '/shop?sort=best-selling' },
          { label: "Today's Deals", href: '/shop?deals=true&sort=deals' },
        ],
      },
    ],
  },
  // "Deals" now filters to products with an active salePrice, sorted by
  // discount depth — not just a re-sort of the full, unfiltered catalog.
  { label: 'Deals', href: '/shop?deals=true&sort=deals' },
  { label: 'Blog', href: '/read-into' },
];