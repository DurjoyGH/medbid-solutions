// pages/api/users/addresses/[id].js
import dbConnect from '@/lib/mongodb';
import Address from '@/models/Address';
import { requireCustomer } from '@/lib/auth/rbac';

// Only these may be changed by the customer (never `user`, for example).
const EDITABLE = ['label', 'recipientName', 'phone', 'addressLine1', 'addressLine2', 'city', 'district', 'postalCode', 'whatsapp', 'altPhone', 'cityId', 'zone', 'zoneId', 'area', 'areaId'];

export default async function handler(req, res) {
  const session = await requireCustomer(req, res);
  if (!session) return;

  await dbConnect();
  const { id } = req.query;

  const address = await Address.findOne({ _id: id, user: session.user.id });
  if (!address) return res.status(404).json({ error: 'Address not found.' });

  if (req.method === 'PUT') {
    const { isDefault } = req.body;
    const changes = Object.fromEntries(EDITABLE.filter((key) => key in req.body).map((key) => [key, req.body[key]]));
    if (isDefault) {
      await Address.updateMany({ user: session.user.id, isDefault: true, _id: { $ne: id } }, { $set: { isDefault: false } });
    }
    Object.assign(address, changes, { isDefault: isDefault ?? address.isDefault });
    await address.save();
    const addresses = await Address.find({ user: session.user.id }).sort({ isDefault: -1, createdAt: -1 });
    return res.status(200).json(addresses);
  }

  if (req.method === 'DELETE') {
    await address.deleteOne();
    const addresses = await Address.find({ user: session.user.id }).sort({ isDefault: -1, createdAt: -1 });
    return res.status(200).json(addresses);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
