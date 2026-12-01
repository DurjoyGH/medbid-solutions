// How many of one product were sold, and what is left, for each size.
import mongoose from 'mongoose';
import Inventory from '@/models/Inventory';
import Order from '@/models/Order';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';

// Orders that did not (or will not) bring in money are not sales.
const NOT_SOLD = ['cancelled', 'returned', 'pending_payment'];

export default adminRoute('Products', {
  async GET(req, res) {
    const { id } = req.query;
    if (typeof id !== 'string' || !mongoose.isValidObjectId(id) || !(await Product.exists({ _id: id }))) throw new HttpError(404, 'Product not found.');
    const productId = new mongoose.Types.ObjectId(id);

    const variants = await ProductVariant.find({ product: productId }).lean();
    const inventories = await Inventory.find({ variant: { $in: variants.map((v) => v._id) } }).lean();
    const stockOf = new Map(inventories.map((i) => [String(i.variant), i.availableQuantity]));

    const soldAgg = await Order.aggregate([
      { $match: { 'items.product': productId, status: { $nin: NOT_SOLD } } },
      { $unwind: '$items' },
      { $match: { 'items.product': productId } },
      { $group: { _id: '$items.variant', unitsSold: { $sum: '$items.quantity' }, revenue: { $sum: { $toDouble: '$items.lineTotal' } } } },
    ]);
    const soldOf = new Map(soldAgg.map((row) => [String(row._id), row]));

    const sizesStats = variants.map((v) => {
      const sold = soldOf.get(String(v._id))?.unitsSold || 0;
      const currentStock = stockOf.get(String(v._id)) ?? 0;
      return { size: v.size, initialAdded: sold + currentStock, sold, currentStock };
    });

    const totalSold = soldAgg.reduce((sum, row) => sum + row.unitsSold, 0); // includes sizes that were removed since
    const totalRevenue = soldAgg.reduce((sum, row) => sum + row.revenue, 0);
    const currentStock = sizesStats.reduce((sum, row) => sum + row.currentStock, 0);

    return res.status(200).json({ totalAdded: totalSold + currentStock, totalSold, currentStock, totalRevenue, sizesStats });
  },
});
