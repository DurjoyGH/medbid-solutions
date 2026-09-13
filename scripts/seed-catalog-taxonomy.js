// scripts/seed-catalog-taxonomy.js
// Run once: node -r dotenv/config scripts/seed-catalog-taxonomy.js
import mongoose from 'mongoose';
import dbConnect from '../lib/mongodb.js';
import Category from '../models/Category.js';
import Brand from '../models/Brand.js';
import { slugify } from '../lib/utils/slugify.js';

const TAXONOMY = [
  { name: 'Electronics', types: ['Mobile & Accessories', 'Audio', 'Wearables', 'Computers'] },
  { name: 'Home & Kitchen', types: ['Furniture', 'Kitchenware', 'Home Decor', 'Bedding'] },
  { name: 'Beauty & Personal Care', types: ['Skincare', 'Makeup', 'Haircare', 'Fragrance'] },
  { name: 'Sports & Outdoor', types: ['Fitness Equipment', 'Outdoor Gear', 'Sportswear'] },
  { name: 'Bags & Accessories', types: ['Backpacks', 'Wallets', 'Jewelry', 'Watches'] },
  { name: 'Books & Stationery', types: ['Fiction', 'Non-Fiction', 'Stationery', 'Office Supplies'] },
];

const BRANDS = [
  { name: 'AURELIA', slug: 'aurelia' }, { name: 'NORTHPEAK', slug: 'northpeak' }, { name: 'LUMORA', slug: 'lumora' },
  { name: 'KESTREL & CO.', slug: 'kestrel' }, { name: 'VERDANT', slug: 'verdant' }, { name: 'PRIMEFORM', slug: 'primeform' },
];

async function seed() {
  await dbConnect();

  for (const [i, top] of TAXONOMY.entries()) {
    const topSlug = slugify(top.name);
    const topDoc = await Category.findOneAndUpdate(
      { slug: topSlug },
      { name: top.name, slug: topSlug, parentCategory: null, displayOrder: i, isActive: true },
      { upsert: true, new: true }
    );
    for (const [j, typeName] of top.types.entries()) {
      await Category.findOneAndUpdate(
        { name: typeName, parentCategory: topDoc._id },
        { name: typeName, slug: `${topSlug}-${slugify(typeName)}`, parentCategory: topDoc._id, displayOrder: j, isActive: true },
        { upsert: true }
      );
    }
  }
  console.log('Seeded category taxonomy.');

  for (const b of BRANDS) {
    await Brand.findOneAndUpdate({ slug: b.slug }, { name: b.name, slug: b.slug, isActive: true }, { upsert: true });
  }
  console.log('Seeded brands.');

  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
