import Product from '@/models/Product';

const CATEGORY_CODES = {
  'electronics': 'ELC', 'home-kitchen': 'HMK', 'beauty-personal-care': 'BPC',
  'sports-outdoor': 'SPO', 'accessories': 'ACC', 'books-stationery': 'BKS',
};

export async function generateSku(rootCategorySlug) {
  const code = CATEGORY_CODES[rootCategorySlug] || 'GEN';
  const count = await Product.countDocuments({ sku: new RegExp(`^MB-${code}-`) });
  return `MB-${code}-${String(count + 1).padStart(3, '0')}`;
}
