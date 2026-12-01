// lib/sizeGuides/server.js — loading and shaping templates for the admin APIs.
import mongoose from 'mongoose';
import Category from '@/models/Category';
import SizeGuide from '@/models/SizeGuide';
import { HttpError } from '@/lib/api/adminRoute';

export const toGuide = (guide) => ({
  id: String(guide._id),
  name: guide.name,
  category: guide.category || guide.tag || '', // older records called it "tag"
  description: guide.description || '',
  headers: guide.headers || [],
  rows: guide.rows || [],
  tips: guide.tips || '',
  updatedAt: guide.updatedAt || guide.createdAt || null,
});

export async function findGuide(id) {
  const guide = typeof id === 'string' && mongoose.isValidObjectId(id) ? await SizeGuide.findById(id).lean() : null;
  if (!guide) throw new HttpError(404, 'Template not found.');
  return guide;
}

/** A name that is already taken (capitals ignored), by another template. */
export const nameTaken = (name, exceptId = null) =>
  SizeGuide.exists({ name, ...(exceptId ? { _id: { $ne: exceptId } } : {}) }).collation({ locale: 'en', strength: 2 });

/** The main categories a template can be tagged with. */
export async function categoryOptions() {
  const roots = await Category.find({ parentCategory: null, isActive: { $ne: false } }).select('name').sort({ displayOrder: 1, name: 1 }).lean();
  return roots.map((c) => c.name);
}

export const summary = (guide) => ({ name: guide.name, category: guide.category || '', columns: guide.headers?.length || 0, rows: guide.rows?.length || 0 });
