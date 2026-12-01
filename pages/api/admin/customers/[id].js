// One customer in full: details, spending, addresses and a page of orders (?page).
import { adminRoute } from '@/lib/api/adminRoute';
import { getCustomer } from '@/lib/customers/server';

export default adminRoute('Customers', {
  async GET(req, res) {
    return res.status(200).json(await getCustomer(req.query.id, req.query.page));
  },
});
