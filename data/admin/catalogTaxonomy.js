// Add this to the existing data/admin/catalogTaxonomy.js from the Products page turn.
// (Full file shown here for copy-paste convenience — only findBrandByName is new.)

import { brands as brandDirectory } from '@/data/home/brandsData';

export const CATEGORY_TAXONOMY = [
  { slug: 'electronics', name: 'Electronics', types: ['Mobile & Accessories', 'Audio', 'Wearables', 'Computers'] },
  { slug: 'home-kitchen', name: 'Home & Kitchen', types: ['Furniture', 'Kitchenware', 'Home Decor', 'Bedding'] },
  { slug: 'beauty-personal-care', name: 'Beauty & Personal Care', types: ['Skincare', 'Makeup', 'Haircare', 'Fragrance'] },
  { slug: 'sports-outdoor', name: 'Sports & Outdoor', types: ['Fitness Equipment', 'Outdoor Gear', 'Sportswear'] },
  { slug: 'accessories', name: 'Bags & Accessories', types: ['Backpacks', 'Wallets', 'Jewelry', 'Watches'] },
  { slug: 'books-stationery', name: 'Books & Stationery', types: ['Fiction', 'Non-Fiction', 'Stationery', 'Office Supplies'] },
];

export const DEFAULT_ESTIMATED_DELIVERY = 'Delivered in 3–5 business days within Dhaka, 5–7 days nationwide.';
export const DEFAULT_SHIPPING_NOTICE = 'Free delivery on orders over ৳2,000. Cash on Delivery available.';
export const DEFAULT_RETURN_POLICY = 'Eligible for return within 7 days of delivery if unused and in original packaging. See our Returns & Exchanges policy for details.';

export function getMockProductStats(product) {
  const currentStock = product.sizes.reduce((sum, s) => sum + (s.quantity || 0), 0);
  const soldMultiplier = product.isBestSeller ? 3.5 : product.isNew ? 0.6 : 1.4;
  const totalSold = Math.round(currentStock * soldMultiplier) + 8;
  const totalAdded = currentStock + totalSold;
  const totalRevenue = totalSold * (product.salePrice ?? product.price);

  const sizesStats = product.sizes.map((s) => {
    const sold = Math.round((s.quantity || 0) * soldMultiplier * 0.9) + 2;
    return {
      size: s.size,
      initialAdded: (s.quantity || 0) + sold,
      sold,
      currentStock: s.quantity || 0,
    };
  });

  return { totalAdded, totalSold, currentStock, totalRevenue, sizesStats };
}

export function computeStockStatus(sizes) {
  const total = (sizes || []).reduce((sum, s) => sum + (Number(s.quantity) || 0), 0);
  if (total === 0) return 'out-of-stock';
  if (total <= 15) return 'low-stock';
  return 'in-stock';
}

// NEW — used by Bulk Import to validate the `brand` column case-insensitively
// against the real brand directory.
export function findBrandByName(name) {
  if (!name) return null;
  const target = name.trim().toLowerCase();
  return brandDirectory.find(
    (b) => b.name.toLowerCase() === target || b.id.toLowerCase() === target
  ) || null;
}
