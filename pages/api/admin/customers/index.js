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
    const isDev = process.env.NODE_ENV !== 'production';
    if (!isDev && (!session || session.user?.accountType !== 'admin')) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // 1. Fetch Registered Customers from User collection
    const users = await User.find({}).sort({ createdAt: -1 }).lean();

    const registeredCustomers = await Promise.all(
      users.map(async (user) => {
        const [orders, addresses] = await Promise.all([
          Order.find({ user: user._id }).sort({ placedAt: -1, createdAt: -1 }).lean(),
          Address.find({ user: user._id }).lean(),
        ]);

        const formattedOrders = orders.map((o) => {
          const grandTotal =
            o.grandTotal != null && typeof o.grandTotal === 'object'
              ? parseFloat(o.grandTotal.toString())
              : parseFloat(o.grandTotal) || parseFloat(o.total) || 0;

          const dateVal = o.placedAt || o.createdAt || new Date();

          return {
            orderId: o.orderId,
            date: new Date(dateVal).toISOString(),
            product:
              (o.items || [])
                .map((i) => i.productNameSnapshot || i.name)
                .filter(Boolean)
                .join(', ') || 'Items',
            amount: grandTotal,
            status: o.status,
          };
        });

        const formattedAddresses = addresses.map((a) => ({
          label: a.label || 'Home',
          isDefault: a.isDefault,
          address: a.addressLine1 || a.address || '',
          city: a.city || '',
          phone: a.phone || '',
        }));

        const totalOrders = orders.length;
        const totalSpent = formattedOrders.reduce((sum, o) => sum + o.amount, 0);

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email || 'N/A',
          phone: user.phone || 'N/A',
          image: user.image || null,
          joined: (user.createdAt || new Date()).toISOString(),
          totalOrders,
          totalSpent,
          isGuest: false,
          isVerified: user.isVerified || false,
          addresses: formattedAddresses,
          orders: formattedOrders,
        };
      })
    );

    // 2. Fetch and aggregate Guest Customers from guest orders (user: null)
    const guestOrders = await Order.find({ user: null })
      .sort({ placedAt: -1, createdAt: -1 })
      .lean();

    const guestMap = {};

    guestOrders.forEach((o) => {
      const snap = o.shippingAddressSnapshot || {};
      const rawPhone = (o.guestPhone || snap.phone || o.altPhone || o.whatsapp || '').trim();
      const cleanPhone = rawPhone.replace(/[-\s]/g, '');
      const rawEmail = (o.guestEmail || o.customerEmail || snap.email || '').trim().toLowerCase();

      // Unique guest key (prefer clean phone, then email, then orderId)
      const guestKey = cleanPhone || rawEmail || o.orderId;

      if (!guestMap[guestKey]) {
        const guestName = snap.fullName || o.guestName || 'Guest Customer';
        guestMap[guestKey] = {
          id: `guest_${guestKey}`,
          name: guestName,
          email: rawEmail || 'N/A',
          phone: rawPhone || 'N/A',
          image: null,
          isGuest: true,
          isVerified: false,
          joined: (o.placedAt || o.createdAt || new Date()).toISOString(),
          totalOrders: 0,
          totalSpent: 0,
          addresses: [],
          orders: [],
        };
      }

      const g = guestMap[guestKey];

      // Update earliest joined date
      const orderDate = new Date(o.placedAt || o.createdAt || new Date());
      if (new Date(g.joined) > orderDate) {
        g.joined = orderDate.toISOString();
      }

      const grandTotal =
        o.grandTotal != null && typeof o.grandTotal === 'object'
          ? parseFloat(o.grandTotal.toString())
          : parseFloat(o.grandTotal) || parseFloat(o.total) || 0;

      g.orders.push({
        orderId: o.orderId,
        date: orderDate.toISOString(),
        product:
          (o.items || [])
            .map((i) => i.productNameSnapshot || i.name)
            .filter(Boolean)
            .join(', ') || 'Items',
        amount: grandTotal,
        status: o.status,
      });

      g.totalOrders += 1;
      g.totalSpent += grandTotal;

      // Collect delivery address
      if (snap.address) {
        const fullAddr = [snap.address, snap.area, snap.zone, snap.city]
          .filter(Boolean)
          .join(', ');

        if (!g.addresses.find((a) => a.address === fullAddr)) {
          g.addresses.push({
            label: 'Shipping Address',
            isDefault: g.addresses.length === 0,
            address: fullAddr,
            city: snap.city || '',
            phone: snap.phone || rawPhone || '',
          });
        }
      }
    });

    const guestCustomers = Object.values(guestMap);

    // Combine registered and guest customers
    const allCustomers = [...registeredCustomers, ...guestCustomers].sort(
      (a, b) => new Date(b.joined) - new Date(a.joined)
    );

    return res.status(200).json(allCustomers);
  } catch (err) {
    console.error('Error fetching customers:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

