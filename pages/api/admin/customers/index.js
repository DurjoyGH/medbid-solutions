// Customers, a page at a time: ?search&type&verified&sort&page&limit
// Registered customers and guests (found from their orders) in one list.
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { listCustomers } from '@/lib/customers/server';

// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');
const oneOf = (value, allowed, label) => {
  if (value && !allowed.includes(value)) throw new HttpError(400, `Unknown ${label}.`);
  return value;
};

export default adminRoute('Customers', {
  async GET(req, res) {
    const result = await listCustomers({
      search: param(req.query.search).slice(0, 100),
      type: oneOf(param(req.query.type), ['account', 'guest'], 'customer type'),
      verified: oneOf(param(req.query.verified), ['verified', 'unverified'], 'status'),
      sort: oneOf(param(req.query.sort), ['newest', 'orders', 'spent'], 'sort') || 'newest',
      page: req.query.page,
      limit: req.query.limit,
    });
    return res.status(200).json(result);
  },
});
