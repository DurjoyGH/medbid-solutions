// lib/products/conflicts.js — server-only checks that need the database.
import mongoose from 'mongoose';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import { slugify } from '@/lib/utils/slugify';
import { isBaseSize, variantSkuFor } from './validation';

// Letters, numbers and - _ . only: a SKU is printed, searched and used in each size's own SKU.
const SKU_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const same = (a, b) => String(a ?? '') === String(b ?? '');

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

  // The address of a product never changes once made, so two products could end up with the same
  // name; refuse that too (capital letters do not make names different).
  if (name && (await Product.exists({ name: String(name).trim(), ...notSelf }).collation({ locale: 'en', strength: 2 }))) {
    errors.name = 'Another product already uses this name.';
  }

  // The SKU of an existing product never changes; variants are named after it.
  const baseSku = product ? product.sku : String(sku || '').trim();
  if (!product && baseSku) {
    const taken = (await Product.exists({ sku: baseSku })) || (await ProductVariant.exists({ sku: baseSku }));
    if (!SKU_PATTERN.test(baseSku)) errors.sku = 'Use only letters, numbers, "-", "_" and "." in the SKU (no spaces).';
    else if (taken) errors.sku = `SKU "${baseSku}" already exists.`;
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

  // A product that already uses an inactive brand or category may keep it; a new choice may not.
  if (categoryId) {
    const category = mongoose.isValidObjectId(categoryId) ? await Category.findById(categoryId).select('isActive parentCategory').lean() : null;
    const parent = category?.parentCategory ? await Category.findById(category.parentCategory).select('isActive').lean() : null;
    if (!category) errors.categoryId = 'This category no longer exists.';
    else if (!same(product?.category, categoryId) && (category.isActive === false || parent?.isActive === false)) errors.categoryId = 'This category is inactive. Choose another, or make it active first.';
  }
  if (brandId) {
    const brand = mongoose.isValidObjectId(brandId) ? await Brand.findById(brandId).select('isActive').lean() : null;
    if (!brand) errors.brandId = 'This brand no longer exists.';
    else if (!same(product?.brand, brandId) && brand.isActive === false) errors.brandId = 'This brand is inactive. Choose another, or make it active first.';
  }

  return errors;
}
