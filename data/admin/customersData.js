// data/admin/customersData.js
// Mock customers (Step 1 — Frontend). Order history/totals are derived
// directly from the same initialOrders used on the Orders page (#8) by
// matching phone number, so a customer's order list here is always
// consistent with what's shown there — not a second, disconnected dataset.

import { initialOrders } from './ordersData';

const seedCustomers = [
  { id: 'c1', name: 'Tahmid Rahman', email: 'tahmid.rahman@email.com', phone: '01712345678', image: null, isVerified: true, joined: '2025-01-14',
    addresses: [{ label: 'Home', fullName: 'Tahmid Rahman', phone: '01712345678', address: 'House 12, Road 4, Dhanmondi', city: 'Dhaka', isDefault: true }] },
  { id: 'c2', name: 'Farhana Akter', email: 'farhana.akter@email.com', phone: '01898765432', image: null, isVerified: true, joined: '2025-03-02',
    addresses: [{ label: 'Home', fullName: 'Farhana Akter', phone: '01898765432', address: 'Flat 3B, Green Road', city: 'Dhaka', isDefault: true }] },
  { id: 'c3', name: 'Imran Hossain', email: 'imran.hossain@email.com', phone: '01911223344', image: null, isVerified: true, joined: '2024-11-20',
    addresses: [{ label: 'Home', fullName: 'Imran Hossain', phone: '01911223344', address: 'House 5, Sector 7, Uttara', city: 'Dhaka', isDefault: true }] },
  { id: 'c4', name: 'Rafiul Karim', email: 'rafiul.karim@email.com', phone: '01611998877', image: null, isVerified: false, joined: '2026-02-10',
    addresses: [{ label: 'Home', fullName: 'Rafiul Karim', phone: '01611998877', address: 'House 22, Block C, Bashundhara', city: 'Dhaka', isDefault: true }] },
  { id: 'c5', name: 'Nusrat Jahan', email: 'nusrat.jahan@email.com', phone: '01722334455', image: null, isVerified: true, joined: '2025-06-18',
    addresses: [{ label: 'Home', fullName: 'Nusrat Jahan', phone: '01722334455', address: 'House 9, Road 11, Banani', city: 'Dhaka', isDefault: true }] },
  { id: 'c6', name: 'Sadia Islam', email: 'sadia.islam@email.com', phone: '01533445566', image: null, isVerified: true, joined: '2025-09-05',
    addresses: [
      { label: 'Home', fullName: 'Sadia Islam', phone: '01533445566', address: 'Flat 4C, Mirpur 10', city: 'Dhaka', isDefault: true },
      { label: 'Office', fullName: 'Sadia Islam', phone: '01533445566', address: 'Level 6, Gulshan Avenue', city: 'Dhaka', isDefault: false },
    ] },
  { id: 'c7', name: 'Sajid M.', email: 'sajid.m@email.com', phone: '01477889900', image: null, isVerified: true, joined: '2025-12-01',
    addresses: [{ label: 'Home', fullName: 'Sajid M.', phone: '01477889900', address: 'House 18, Chattogram Road', city: 'Chattogram', isDefault: true }] },
  { id: 'c8', name: 'Nabil S.', email: 'nabil.s@email.com', phone: '01399887766', image: null, isVerified: false, joined: '2026-04-22',
    addresses: [{ label: 'Home', fullName: 'Nabil S.', phone: '01399887766', address: 'House 3, Road 2, Dhanmondi', city: 'Dhaka', isDefault: true }] },
  { id: 'c9', name: 'Farhan A.', email: 'farhan.a@email.com', phone: '01288776655', image: null, isVerified: true, joined: '2026-05-30',
    addresses: [{ label: 'Home', fullName: 'Farhan A.', phone: '01288776655', address: 'Flat 2A, Sylhet Road', city: 'Sylhet', isDefault: true }] },
  { id: 'c10', name: 'Mahin Chowdhury', email: 'mahin.c@email.com', phone: '01755112233', image: null, isVerified: true, joined: '2026-07-08', addresses: [] },
];

export const customers = seedCustomers.map((c) => {
  const orders = initialOrders.filter((o) => o.shippingAddress.phone === c.phone);
  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  return {
    ...c,
    totalOrders: orders.length,
    totalSpent,
    orders: orders
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((o) => ({
        orderId: o.orderId,
        product: o.items[0]?.name + (o.items.length > 1 ? ` +${o.items.length - 1} more` : ''),
        date: o.createdAt,
        amount: o.total,
        status: o.status,
      })),
  };
});
