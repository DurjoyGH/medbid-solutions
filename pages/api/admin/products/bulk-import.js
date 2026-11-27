// pages/api/admin/products/bulk-import.js
// POST { categoryId, rows, dryRun }: dryRun reports problems without saving.
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { MAX_BULK_ROWS } from '@/lib/products/bulkCsv';
import { checkRows } from '@/lib/products/bulkImport';
import { createProduct } from '@/lib/products/createProduct';

export const config = { api: { bodyParser: { sizeLimit: '2mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const session = await requireAdmin(req, res, 'Bulk Import');
  if (!session) return;

  const { categoryId, rows, dryRun } = req.body || {};
  if (!mongoose.isValidObjectId(categoryId) || !Array.isArray(rows) || rows.length === 0) {
    return res.status(400).json({ error: 'Choose a category and a file with at least one product.' });
  }
  if (rows.length > MAX_BULK_ROWS) {
    return res.status(400).json({ error: `Import at most ${MAX_BULK_ROWS} products at a time.` });
  }

  try {
    await dbConnect();
    const rootCategory = await Category.findOne({ _id: categoryId, parentCategory: null }).lean();
    if (!rootCategory) return res.status(400).json({ error: 'Invalid category.' });

    const results = await checkRows(rows, rootCategory);

    if (dryRun) {
      return res.status(200).json({
        results: results.map(({ line, name, sku, errors, preview }) => ({ line, name, sku, errors, preview })),
      });
    }

    const created = [];
    const failed = [];
    for (const row of results) {
      if (!row.fields) {
        failed.push({ line: row.line, error: row.errors.join(' ') });
        continue;
      }
      try {
        const product = await createProduct(row.fields, row.sizes);
        created.push(product.sku);
      } catch (err) {
        console.error(`Bulk import line ${row.line} failed:`, err);
        failed.push({ line: row.line, error: err.code === 11000 ? 'This name or SKU already exists.' : 'Could not be saved.' });
      }
    }

    if (created.length) {
      await AuditLog.create({
        adminUser: session.user.id, action: 'product.bulk_imported', targetEntity: 'Product', targetId: `${created.length} products`,
        previousValue: null, newValue: { created: created.length, failed: failed.length, skus: created },
      });
    }

    return res.status(200).json({ created, failed });
  } catch (err) {
    console.error('Bulk import failed:', err);
    return res.status(500).json({ error: 'Import failed. Please try again.' });
  }
}
