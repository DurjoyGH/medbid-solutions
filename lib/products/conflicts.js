// lib/products/conflicts.js — server-only checks that need the database.
import mongoose from 'mongoose';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import { slugify } from '@/lib/utils/slugify';
import { isBaseSize, variantSkuFor } from './validation';

const exists = async (Model, id) => mongoose.isValidObjectId(id) && Boolean(await Model.exists({ _id: id }));

/**
 * @param {object} values  Payload fields; blank ones are skipped.
 * @param {object} [product] The product being edited, if any (its own SKUs are not conflicts).
 * @returns {Promise<Record<string, string>>}
 */
export async function findProductConflicts({ name, slug, sku, categoryId, brandId, sizes }, product = null) {
  const errors = {};
  const notSelf = product ? { _id: { $ne: product._id } } : {};
  const notOwnVariant = product ? { product: { $ne: product._id } } : {};

  const productSlug = slug || (name ? slugify(name) : '');
  if (productSlug && (await Product.exists({ slug: productSlug, ...notSelf }))) {
    errors.name = 'Another product already uses this name.';
  }

  // The SKU of an existing product never changes; variants are named after it.
  const baseSku = product ? product.sku : String(sku || '').trim();
  if (!product && baseSku) {
    const taken = (await Product.exists({ sku: baseSku })) || (await ProductVariant.exists({ sku: baseSku }));
    if (taken) errors.sku = `SKU "${baseSku}" already exists.`;
  }

  if (baseSku && Array.isArray(sizes)) {
    const skus = sizes
      .map((entry) => (typeof entry === 'string' ? entry : entry?.size))
      .filter((size) => !isBaseSize(size))
      .map((size) => variantSkuFor(baseSku, size));
    const clash =
      skus.length &&
      ((await Product.findOne({ sku: { $in: skus }, ...notSelf }).select('sku').lean()) ||
        (await ProductVariant.findOne({ sku: { $in: skus }, ...notOwnVariant }).select('sku').lean()));
    if (clash) errors.sizes = `Variant SKU "${clash.sku}" is already used by another product.`;
  }

  if (categoryId && !(await exists(Category, categoryId))) errors.categoryId = 'This category no longer exists.';
  if (brandId && !(await exists(Brand, brandId))) errors.brandId = 'This brand no longer exists.';

  return errors;
}
