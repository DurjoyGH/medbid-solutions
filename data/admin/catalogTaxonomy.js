// data/admin/catalogTaxonomy.js
// Single source of truth for category → type taxonomy in the admin, mirroring
// exactly what's used in constants/navigation.js and data/products/productsData.js
// on the public site, so admin-created products stay consistent with the
// real catalog structure instead of the old hardcoded clothing taxonomy
// (Topwear/Bottomwear/Half Sleeve T-shirt/etc.).

export const CATEGORY_TAXONOMY = [
  { slug: 'electronics', name: 'Electronics', types: ['Mobile & Accessories', 'Audio', 'Wearables', 'Computers'] },
  { slug: 'home-kitchen', name: 'Home & Kitchen', types: ['Furniture', 'Kitchenware', 'Home Decor', 'Bedding'] },
  { slug: 'beauty-personal-care', name: 'Beauty & Personal Care', types: ['Skincare', 'Makeup', 'Haircare', 'Fragrance'] },
  { slug: 'sports-outdoor', name: 'Sports & Outdoor', types: ['Fitness Equipment', 'Outdoor Gear', 'Sportswear'] },
  { slug: 'accessories', name: 'Bags & Accessories', types: ['Backpacks', 'Wallets', 'Jewelry', 'Watches'] },
  { slug: 'books-stationery', name: 'Books & Stationery', types: ['Fiction', 'Non-Fiction', 'Stationery', 'Office Supplies'] },
];

// NOTE: The old default return policy here literally read "No return is
// possible after purchasing the product." — which directly contradicts
// FR-012 (Returns and Refund Requests). Every new product used to default
// to a policy statement the business doesn't actually enforce. Fixed to
// match the real policy used across the public product catalog.
export const DEFAULT_ESTIMATED_DELIVERY = 'Delivered in 3–5 business days within Dhaka, 5–7 days nationwide.';
export const DEFAULT_SHIPPING_NOTICE = 'Free delivery on orders over ৳2,000. Cash on Delivery available.';
export const DEFAULT_RETURN_POLICY = 'Eligible for return within 7 days of delivery if unused and in original packaging. See our Returns & Exchanges policy for details.';

// Mock stats generator for the Inventory Details drawer (Step 1 — no real
// historical Order data exists yet; Step 2/3 will compute this for real by
// aggregating OrderItem records against this product).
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
