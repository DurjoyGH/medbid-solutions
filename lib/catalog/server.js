// lib/catalog/server.js — loading and shaping brands and categories for the admin APIs.
import mongoose from 'mongoose';
import Brand from '@/models/Brand';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { HttpError } from '@/lib/api/adminRoute';

const NOT_ARCHIVED = { status: { $ne: 'Archived' } };
const byName = { locale: 'en', strength: 2 }; // capital letters do not make names different

export const toBrand = (brand, productCount = 0) => ({
  _id: String(brand._id),
  name: brand.name,
  slug: brand.slug,
  logo: brand.logo || '',
  description: brand.description || '',
  isActive: brand.isActive !== false,
  productCount,
  updatedAt: brand.updatedAt || brand.createdAt || null,
});

export const toCategory = (category, productCount = 0) => ({
  _id: String(category._id),
  name: category.name,
  slug: category.slug,
  description: category.description || '',
  isActive: category.isActive !== false,
  displayOrder: category.displayOrder || 0,
  productCount,
});

const loadById = async (Model, id, label) => {
  const found = typeof id === 'string' && mongoose.isValidObjectId(id) ? await Model.findById(id).lean() : null;
  if (!found) throw new HttpError(404, `${label} not found.`);
  return found;
};
export const findBrand = (id) => loadById(Brand, id, 'Brand');
export const findCategory = (id) => loadById(Category, id, 'Category');

/** Products shown in the shop that use each brand (archived ones are not counted), by id. */
export async function brandCounts(ids) {
  const rows = await Product.aggregate([{ $match: { brand: { $in: ids }, ...NOT_ARCHIVED } }, { $group: { _id: '$brand', n: { $sum: 1 } } }]);
  return new Map(rows.map((row) => [String(row._id), row.n]));
}

/** Products using this brand or category at all, archived ones too: they still point to it. */
export const productsUsing = (field, id) => Product.countDocuments({ [field]: id });

/** Another record of the same kind with this name (capitals ignored). */
export const nameTaken = (Model, name, filter = {}, exceptId = null) =>
  Model.exists({ name, ...filter, ...(exceptId ? { _id: { $ne: exceptId } } : {}) }).collation(byName);

export const notArchived = NOT_ARCHIVED;
