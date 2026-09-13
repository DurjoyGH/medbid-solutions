// pages/api/admin/products/[id]/stats.js
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import Order from '@/models/Order';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;
  await dbConnect();
  const { id } = req.query;

  const variants = await ProductVariant.find({ product: id }).lean();
  const inventories = await Inventory.find({ variant: { $in: variants.map((v) => v._id) } }).lean();
  const invByVariant = Object.fromEntries(inventories.map((i) => [i.variant.toString(), i]));

  const soldAgg = await Order.aggregate([
    { $unwind: '$items' },
    { $match: { 'items.product': new mongoose.Types.ObjectId(id), status: { $ne: 'cancelled' } } },
    { $group: { _id: '$items.variant', unitsSold: { $sum: '$items.quantity' }, revenue: { $sum: { $toDouble: '$items.lineTotal' } } } },
  ]);
  const soldByVariant = Object.fromEntries(soldAgg.map((s) => [s._id.toString(), s]));

  const sizesStats = variants.map((v) => {
    const sold = soldByVariant[v._id.toString()]?.unitsSold || 0;
    const currentStock = invByVariant[v._id.toString()]?.availableQuantity ?? 0;
    return { size: v.size, initialAdded: sold + currentStock, sold, currentStock };
  });

  const totalSold = sizesStats.reduce((s, x) => s + x.sold, 0);
  const totalRevenue = soldAgg.reduce((s, x) => s + x.revenue, 0);
  const currentStock = sizesStats.reduce((s, x) => s + x.currentStock, 0);

  return res.status(200).json({ totalAdded: totalSold + currentStock, totalSold, currentStock, totalRevenue, sizesStats });
}
