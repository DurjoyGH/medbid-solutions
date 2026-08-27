// data/home/newArrivalsData.js
// Derives the homepage "New Arrivals" section from the single master catalog
// (data/products/productsData.js) instead of maintaining a separate,
// duplicate product list. Keeps Home and Shop always in sync.

import { products } from '@/data/products/productsData';

export const newArrivalProducts = products.filter((p) => p.isNew).slice(0, 4);
