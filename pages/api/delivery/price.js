import { calculatePathaoShippingCost } from '@/lib/services/pathaoService';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { recipient_city, recipient_zone } = req.body || {};
  if (!recipient_city || !recipient_zone) return res.status(400).json({ error: 'City and zone are required.' });
  const price = await calculatePathaoShippingCost({ cityId: recipient_city, zoneId: recipient_zone });
  return res.status(200).json({ price });
}