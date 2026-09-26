import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Order from '@/models/Order';
import Address from '@/models/Address';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Admins are stored in AdminUser collection, so all documents in User are customers
    const users = await User.find({}).sort({ createdAt: -1 }).lean();

    const customers = await Promise.all(
      users.map(async (user) => {
        const [orders, addresses] = await Promise.all([
          Order.find({ user: user._id }).sort({ placedAt: -1, createdAt: -1 }).lean(),
          Address.find({ user: user._id }).lean()
        ]);

        const formattedOrders = orders.map((o) => {
          const grandTotal = o.grandTotal != null && typeof o.grandTotal === 'object' 
            ? parseFloat(o.grandTotal.toString()) 
            : parseFloat(o.grandTotal) || 0;

          return {
            orderId: o.orderId,
            date: (o.placedAt || o.createdAt).toISOString(),
            product: o.items.map((i) => i.productNameSnapshot).join(', ') || 'Unknown',
            amount: grandTotal,
            status: o.status,
          };
        });

        const formattedAddresses = addresses.map((a) => ({
          label: a.label || 'Home',
          isDefault: a.isDefault,
          address: a.addressLine1,
          city: a.city,
          phone: a.phone
        }));

        const totalOrders = orders.length;
        const totalSpent = formattedOrders.reduce((sum, o) => sum + o.amount, 0);

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email || 'N/A',
          phone: user.phone || 'N/A',
          image: user.image || null,
          joined: user.createdAt.toISOString(),
          totalOrders,
          totalSpent,
          isVerified: user.isVerified || false,
          addresses: formattedAddresses,
          orders: formattedOrders,
        };
      })
    );

    return res.status(200).json(customers);
  } catch (err) {
    console.error('Error fetching customers:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
