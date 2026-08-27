// pages/api/nav/menu.js

import dbConnect from '@/lib/dbConnect';
import Category from '@/models/Category';
import Collection from '@/models/Collection';
import Archive from '@/models/Archive';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }

  await dbConnect();

  const [collections, archives] = await Promise.all([
    Collection.find({ status: 'Published' })
      .populate({ path: 'categories', select: 'name slug order' })
      .sort({ order: 1, name: 1 })
      .lean(),
    Archive.find({}).sort({ createdAt: -1 }).limit(3).lean(),
  ]);

  // Ensure categories within collections are strictly sorted by their own order
  collections.forEach((col) => {
    if (col.categories && Array.isArray(col.categories)) {
      col.categories.sort((a, b) => {
        const orderA = a.order || 0;
        const orderB = b.order || 0;
        if (orderA !== orderB) return orderA - orderB;
        return a.name.localeCompare(b.name);
      });
    }
  });

  return res.status(200).json({ collections, archives });
}
