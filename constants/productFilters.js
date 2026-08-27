// constants/productFilters.js

export const SORT_OPTIONS = [
  { id: 'most-relevant', label: 'Most Relevant' },
  { id: 'best-selling', label: 'Best Selling' },
  { id: 'deals', label: 'On Sale / Deals' },
  { id: 'newest', label: 'Newest First' },
  { id: 'oldest', label: 'Oldest First' },
  { id: 'price-low-high', label: 'Price Low To High' },
  { id: 'price-high-low', label: 'Price High To Low' },
  { id: 'az', label: 'A-Z' },
  { id: 'za', label: 'Z-A' },
];

// Bumped from 20,000 to accommodate a general marketplace catalog
// (electronics, furniture, etc.) rather than a single price-tier niche.
export const PRICE_RANGE = { min: 0, max: 100000 };

export const PRODUCTS_PER_PAGE = 12;
