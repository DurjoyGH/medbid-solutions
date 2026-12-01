// Orders, a page at a time: ?search&status&payment&from&to&sort&page&limit
import { adminRoute } from '@/lib/api/adminRoute';
import { listOrders } from '@/lib/orders/admin';

// Query values may arrive as arrays; only a single string is ever used.
const one = (value) => (typeof value === 'string' ? value : '');

export default adminRoute('Orders', {
  async GET(req, res) {
    const { search, status, payment, from, to, sort, page, limit } = req.query;
    return res.status(200).json(await listOrders({ search: one(search), status: one(status), payment: one(payment), from: one(from), to: one(to), sort: one(sort), page, limit }));
  },
});
