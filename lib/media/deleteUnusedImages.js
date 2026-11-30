// lib/media/deleteUnusedImages.js — removes uploaded images that no record
// shows any more. Server-only.
import Product from '@/models/Product';
import ProductDraft from '@/models/ProductDraft';
import Brand from '@/models/Brand';
import BlogPost from '@/models/BlogPost';
import mongoose from 'mongoose';
import User from '@/models/User';
import AdminUser from '@/models/AdminUser';
import ContentPage from '@/models/ContentPage';
import { deleteFromCloudinary } from '@/lib/cloudinary';

// Every field that can hold an uploaded image URL. Add new ones here.
const REFERENCES = [
  [Product, 'images.url'],
  [ProductDraft, 'data.images'],
  [Brand, 'logo'],
  [BlogPost, 'coverImage'],
  [BlogPost, 'sections.image'],
  [ContentPage, 'content.deals.panels.image'],
  [User, 'image'],
  [AdminUser, 'image'],
  [ContentPage, 'content.story.image'],
];

async function isInUse(url) {
  const hits = await Promise.all([
    ...REFERENCES.map(([Model, field]) => Model.exists({ [field]: url })),
    // The home page's pictures stay here until it is first saved again.
    mongoose.connection.db.collection('homepages').findOne({ 'dealsPromo.panels.image': url }, { projection: { _id: 1 } }),
  ]);
  return hits.some(Boolean);
}

/**
 * Call after the change that dropped the images has been saved.
 * @param {string[]} urls
 * @returns {Promise<string[]>} the URLs that were deleted
 */
export async function deleteUnusedImages(urls) {
  const deleted = [];
  for (const url of new Set(urls.filter((u) => typeof u === 'string' && u))) {
    if (!(await isInUse(url)) && (await deleteFromCloudinary(url))) deleted.push(url);
  }
  return deleted;
}
