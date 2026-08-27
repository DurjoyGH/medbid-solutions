// data/home/featuredProductsData.js
// Derives the homepage "Best Sellers" section from the single master catalog
// (data/products/productsData.js) instead of maintaining a separate,
// duplicate product list. Keeps Home and Shop always in sync.

import { products } from '@/data/products/productsData';

export const bestSellerProducts = products.filter((p) => p.isBestSeller).slice(0, 4);
