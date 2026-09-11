// pages/api/nav/menu.js

import dbConnect from '@/lib/dbConnect';
import Category from '@/models/Category';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end();
  }

  await dbConnect();

  const collections = []; // Legacy field
  const archives = []; // Legacy field

  return res.status(200).json({ collections, archives });
}
