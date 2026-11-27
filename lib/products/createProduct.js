// lib/products/createProduct.js — the one way a product and its stock records
// are created, for both "Add Product" and bulk import. Validate first.
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import { isBaseSize, variantSkuFor } from './validation';

/** One ProductVariant (with inventory) per size; colours are not stock-tracked. */
async function createStock(product, sizes) {
  for (const entry of sizes) {
    const size = typeof entry === 'string' ? entry : entry.size;
    const quantity = typeof entry === 'string' ? 0 : Number(entry.quantity) || 0;
    const sku = variantSkuFor(product.sku, size);

    const variant = await ProductVariant.create({ product: product._id, sku, size: isBaseSize(size) ? null : size, color: null });
    await Inventory.create({ variant: variant._id, sku, availableQuantity: quantity });
  }
}

async function removeProduct(product) {
  const variants = await ProductVariant.find({ product: product._id }).select('_id');
  await Inventory.deleteMany({ variant: { $in: variants.map((v) => v._id) } });
  await ProductVariant.deleteMany({ product: product._id });
  await Product.deleteOne({ _id: product._id });
}

/** All or nothing: a product is never left half-created. */
export async function createProduct(fields, sizes = []) {
  const product = await Product.create(fields);
  try {
    await createStock(product, sizes);
  } catch (err) {
    await removeProduct(product).catch((cleanup) => console.error('Half-created product not removed:', product.sku, cleanup));
    throw err;
  }
  return product;
}
