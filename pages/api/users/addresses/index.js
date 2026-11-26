// pages/api/users/addresses/index.js
import dbConnect from '@/lib/mongodb';
import Address from '@/models/Address';
import { requireCustomer } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireCustomer(req, res);
  if (!session) return;

  await dbConnect();

  if (req.method === 'GET') {
    const addresses = await Address.find({ user: session.user.id }).sort({ isDefault: -1, createdAt: -1 });
    return res.status(200).json(addresses);
  }

  if (req.method === 'POST') {
    const { label, recipientName, phone, addressLine1, addressLine2, city, district, postalCode, isDefault, whatsapp, altPhone, cityId, zone, zoneId, area, areaId } = req.body;
    if (!recipientName || !phone || !addressLine1 || !city) {
      return res.status(400).json({ error: 'Recipient name, phone, address, and city are required.' });
    }

    // The DB-level partial unique index (models/Address.js) prevents two
    // defaults from coexisting, but won't atomically "swap" one for you —
    // explicitly unset the old default first when the client requests a new one.
    if (isDefault) {
      await Address.updateMany({ user: session.user.id, isDefault: true }, { $set: { isDefault: false } });
    }

    const address = await Address.create({
      user: session.user.id, label, recipientName, phone, addressLine1, addressLine2, city, district, postalCode,
      whatsapp, altPhone, cityId, zone, zoneId, area, areaId,
      isDefault: !!isDefault,
    });

    const addresses = await Address.find({ user: session.user.id }).sort({ isDefault: -1, createdAt: -1 });
    return res.status(201).json(addresses);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
