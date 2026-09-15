// data/admin/ordersData.js
// Mock orders for the admin Orders page (Step 1 — Frontend). Real orders
// will come from MongoDB in Step 2/3. Spans all 5 real Order.status values,
// all 6 real payment methods (FR-013), and a spread of dates/read-states so
// filtering, sorting, and pagination are all meaningfully testable.

export const initialOrders = [
  {
    orderId: 'ORD-260901', createdAt: '2026-09-06T09:12:00Z', isRead: false,
    status: 'Processing', paymentMethod: 'Cash on Delivery', paymentStatus: 'Due on Delivery',
    shippingAddress: { fullName: 'Tahmid Rahman', phone: '01712345678', address: 'House 12, Road 4, Dhanmondi', city: 'Dhaka', zone: 'Dhanmondi', area: 'Road 4' },
    items: [{ _id: 'i1', name: 'Wireless Noise-Cancelling Headphones', image: 'https://picsum.photos/seed/novamart-headphones-a/700/900', size: 'Standard', color: 'black', price: 6500, salePrice: 5200, quantity: 1, slug: 'wireless-noise-cancelling-headphones' }],
    subtotal: 5200, discountAmount: 0, couponCode: '', shippingFee: 120, total: 5320,
    pathao: null, trackingReference: null,
    statusHistory: [{ status: 'Processing', changedBy: 'System', changedAt: '2026-09-06T09:12:00Z', note: 'Order placed', isOverride: false }],
  },
  {
    orderId: 'ORD-260900', createdAt: '2026-09-06T07:40:00Z', isRead: false,
    status: 'Processing', paymentMethod: 'bKash', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Farhana Akter', phone: '01898765432', address: 'Flat 3B, Green Road', city: 'Dhaka', zone: 'Farmgate', area: 'Green Road' },
    items: [{ _id: 'i2', name: 'Egyptian Cotton Bedsheet Set', image: 'https://picsum.photos/seed/novamart-bedsheet-a/700/900', size: 'Queen', color: 'white', price: 3400, salePrice: 2900, quantity: 1, slug: 'egyptian-cotton-bedsheet-set' }],
    subtotal: 2900, discountAmount: 290, couponCode: 'WELCOME10', shippingFee: 100, total: 2710,
    pathao: null, trackingReference: null,
    statusHistory: [{ status: 'Processing', changedBy: 'System', changedAt: '2026-09-06T07:40:00Z', note: 'Order placed', isOverride: false }],
  },
  {
    orderId: 'ORD-260895', createdAt: '2026-09-05T18:05:00Z', isRead: true,
    status: 'Shipped', paymentMethod: 'Card', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Imran Hossain', phone: '01911223344', address: 'House 5, Sector 7, Uttara', city: 'Dhaka', zone: 'Uttara', area: 'Sector 7' },
    items: [{ _id: 'i3', name: 'UltraSlim Laptop 14-inch', image: 'https://picsum.photos/seed/novamart-laptop-a/700/900', size: '512GB SSD', color: 'grey', price: 62000, salePrice: 58000, quantity: 1, slug: 'ultraslim-laptop-14-inch' }],
    subtotal: 58000, discountAmount: 0, couponCode: '', shippingFee: 150, total: 58150,
    pathao: { consignment_id: 'PTH-88213', order_status: 'In Transit' }, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-09-04T10:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Rafiq)', changedAt: '2026-09-05T18:05:00Z', note: 'Sent to Pathao', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260888', createdAt: '2026-09-05T11:50:00Z', isRead: true,
    status: 'Shipped', paymentMethod: 'Nagad', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Rafiul Karim', phone: '01611998877', address: 'House 22, Block C, Bashundhara', city: 'Dhaka', zone: 'Bashundhara', area: 'Block C' },
    items: [{ _id: 'i4', name: 'Classic Analog Chronograph Watch', image: 'https://picsum.photos/seed/novamart-watch-a/700/900', size: 'One Size', color: 'black', price: 9200, salePrice: null, quantity: 1, slug: 'classic-analog-chronograph-watch' }],
    subtotal: 9200, discountAmount: 0, couponCode: '', shippingFee: 130, total: 9330,
    pathao: { consignment_id: 'PTH-88190', order_status: 'Pickup Requested' }, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-09-04T09:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Nusrat)', changedAt: '2026-09-05T11:50:00Z', note: 'Sent to Pathao', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260890', createdAt: '2026-09-04T19:05:00Z', isRead: true,
    status: 'Delivered', paymentMethod: 'Card', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Nusrat Jahan', phone: '01722334455', address: 'House 9, Road 11, Banani', city: 'Dhaka', zone: 'Banani', area: 'Road 11' },
    items: [{ _id: 'i5', name: 'Solid Oak Bookshelf', image: 'https://picsum.photos/seed/novamart-bookshelf-a/700/900', size: '3-Shelf', color: 'brown', price: 15500, salePrice: null, quantity: 1, slug: 'solid-oak-bookshelf' }],
    subtotal: 15500, discountAmount: 0, couponCode: '', shippingFee: 200, total: 15700,
    pathao: { consignment_id: 'PTH-88050', order_status: 'Delivered' }, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-09-02T08:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Rafiq)', changedAt: '2026-09-03T10:00:00Z', note: 'Sent to Pathao', isOverride: false },
      { status: 'Delivered', changedBy: 'Admin (Rafiq)', changedAt: '2026-09-04T19:05:00Z', note: 'Confirmed delivered', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260887', createdAt: '2026-08-31T14:10:00Z', isRead: true,
    status: 'Delivered', paymentMethod: 'Rocket', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Sadia Islam', phone: '01533445566', address: 'Flat 4C, Mirpur 10', city: 'Dhaka', zone: 'Mirpur', area: 'Mirpur 10' },
    items: [{ _id: 'i6', name: 'Ceramic Aroma Diffuser', image: 'https://picsum.photos/seed/novamart-diffuser-a/700/900', size: 'Standard', color: 'white', price: 1800, salePrice: null, quantity: 1, slug: 'ceramic-aroma-diffuser' }],
    subtotal: 1800, discountAmount: 0, couponCode: '', shippingFee: 100, total: 1900,
    pathao: { consignment_id: 'PTH-87990', order_status: 'Delivered' }, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-08-29T09:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Nusrat)', changedAt: '2026-08-30T10:00:00Z', note: 'Sent to Pathao', isOverride: false },
      { status: 'Delivered', changedBy: 'Admin (Nusrat)', changedAt: '2026-08-31T14:10:00Z', note: 'Confirmed delivered', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260880', createdAt: '2026-08-28T13:00:00Z', isRead: true,
    status: 'Delivered', paymentMethod: 'Cash on Delivery', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Sajid M.', phone: '01477889900', address: 'House 18, Chattogram Road', city: 'Chattogram', zone: 'Agrabad', area: '' },
    items: [{ _id: 'i7', name: 'Non-Stick Cookware Set (7-Piece)', image: 'https://picsum.photos/seed/novamart-cookware-a/700/900', size: '7-Piece', color: 'black', price: 5200, salePrice: null, quantity: 1, slug: 'non-stick-cookware-set-7-piece' }],
    subtotal: 5200, discountAmount: 0, couponCode: '', shippingFee: 180, total: 5380,
    pathao: { consignment_id: 'PTH-87820', order_status: 'Delivered' }, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-08-25T08:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Rafiq)', changedAt: '2026-08-26T10:00:00Z', note: 'Sent to Pathao', isOverride: false },
      { status: 'Delivered', changedBy: 'Admin (Rafiq)', changedAt: '2026-08-28T13:00:00Z', note: 'COD collected on delivery', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260841', createdAt: '2026-08-26T10:00:00Z', isRead: true,
    status: 'Returned', paymentMethod: 'Bank Transfer', paymentStatus: 'Refunded',
    shippingAddress: { fullName: 'Nabil S.', phone: '01399887766', address: 'House 3, Road 2, Dhanmondi', city: 'Dhaka', zone: 'Dhanmondi', area: 'Road 2' },
    items: [{ _id: 'i8', name: 'Fast-Charge Power Bank 20000mAh', image: 'https://picsum.photos/seed/novamart-powerbank-a/700/900', size: '20000mAh', color: 'black', price: 1800, salePrice: null, quantity: 1, slug: 'fast-charge-power-bank-20000mah' }],
    subtotal: 1800, discountAmount: 0, couponCode: '', shippingFee: 110, total: 1910,
    pathao: { consignment_id: 'PTH-87500', order_status: 'Delivered' }, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-08-20T08:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Rafiq)', changedAt: '2026-08-21T10:00:00Z', note: 'Sent to Pathao', isOverride: false },
      { status: 'Delivered', changedBy: 'Admin (Rafiq)', changedAt: '2026-08-24T12:00:00Z', note: 'Confirmed delivered', isOverride: false },
      { status: 'Returned', changedBy: 'Admin (Nusrat)', changedAt: '2026-08-26T10:00:00Z', note: 'Return approved — item damaged, refunded via bank transfer', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260888', createdAt: '2026-09-01T11:50:00Z', isRead: true,
    status: 'Cancelled', paymentMethod: 'Nagad', paymentStatus: 'Refunded',
    shippingAddress: { fullName: 'Rafiul Karim', phone: '01611998877', address: 'House 22, Block C, Bashundhara', city: 'Dhaka', zone: 'Bashundhara', area: 'Block C' },
    items: [{ _id: 'i9', name: 'Adjustable Dumbbell Set (5–25kg)', image: 'https://picsum.photos/seed/novamart-dumbbell-a/700/900', size: '5–25kg', color: 'black', price: 6800, salePrice: null, quantity: 1, slug: 'adjustable-dumbbell-set-5-25kg' }],
    subtotal: 6800, discountAmount: 0, couponCode: '', shippingFee: 160, total: 6960,
    pathao: null, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-09-01T09:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Cancelled', changedBy: 'Customer', changedAt: '2026-09-01T11:50:00Z', note: 'Cancelled within 12-hour window', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260765', createdAt: '2026-08-18T15:20:00Z', isRead: true,
    status: 'Cancelled', paymentMethod: 'SSLCommerz', paymentStatus: 'Failed',
    shippingAddress: { fullName: 'Farhan A.', phone: '01288776655', address: 'Flat 2A, Sylhet Road', city: 'Sylhet', zone: '', area: '' },
    items: [{ _id: 'i10', name: 'Vitamin C Brightening Serum', image: 'https://picsum.photos/seed/novamart-serum-a/700/900', size: '30ml', color: 'gold', price: 1450, salePrice: 1150, quantity: 1, slug: 'vitamin-c-brightening-serum' }],
    subtotal: 1150, discountAmount: 0, couponCode: '', shippingFee: 130, total: 1280,
    pathao: null, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-08-18T15:20:00Z', note: 'Order placed', isOverride: false },
      { status: 'Cancelled', changedBy: 'System', changedAt: '2026-08-18T15:25:00Z', note: 'Payment failed', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260899', createdAt: '2026-09-06T06:15:00Z', isRead: false,
    status: 'Processing', paymentMethod: 'Cash on Delivery', paymentStatus: 'Due on Delivery',
    shippingAddress: { fullName: 'Sadia Islam', phone: '01533445566', address: 'Flat 4C, Mirpur 10', city: 'Dhaka', zone: 'Mirpur', area: 'Mirpur 10' },
    items: [
      { _id: 'i11', name: 'Genuine Leather Bifold Wallet', image: 'https://picsum.photos/seed/novamart-wallet-a/700/900', size: 'One Size', color: 'brown', price: 1600, salePrice: null, quantity: 1, slug: 'genuine-leather-bifold-wallet' },
      { _id: 'i12', name: 'Sterling Silver Pendant Necklace', image: 'https://picsum.photos/seed/novamart-necklace-a/700/900', size: 'One Size', color: 'silver', price: 2400, salePrice: 1999, quantity: 1, slug: 'sterling-silver-pendant-necklace' },
    ],
    subtotal: 3599, discountAmount: 0, couponCode: '', shippingFee: 120, total: 3719,
    pathao: null, trackingReference: null,
    statusHistory: [{ status: 'Processing', changedBy: 'System', changedAt: '2026-09-06T06:15:00Z', note: 'Order placed', isOverride: false }],
  },
  {
    orderId: 'ORD-260896', createdAt: '2026-09-05T20:30:00Z', isRead: true,
    status: 'Processing', paymentMethod: 'Card', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Imran Hossain', phone: '01911223344', address: 'House 5, Sector 7, Uttara', city: 'Dhaka', zone: 'Uttara', area: 'Sector 7' },
    items: [{ _id: 'i13', name: '2-Person Camping Tent', image: 'https://picsum.photos/seed/novamart-tent-a/700/900', size: '2-Person', color: 'green', price: 8500, salePrice: 7200, quantity: 1, slug: '2-person-camping-tent' }],
    subtotal: 7200, discountAmount: 0, couponCode: '', shippingFee: 190, total: 7390,
    pathao: null, trackingReference: null,
    statusHistory: [{ status: 'Processing', changedBy: 'System', changedAt: '2026-09-05T20:30:00Z', note: 'Order placed', isOverride: false }],
  },
  {
    orderId: 'ORD-260893', createdAt: '2026-09-05T12:00:00Z', isRead: true,
    status: 'Shipped', paymentMethod: 'bKash', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Farhana Akter', phone: '01898765432', address: 'Flat 3B, Green Road', city: 'Dhaka', zone: 'Farmgate', area: 'Green Road' },
    items: [{ _id: 'i14', name: "Men's Running Jacket", image: 'https://picsum.photos/seed/novamart-runningjacket-a/700/900', size: 'L', color: 'navy', price: 3100, salePrice: null, quantity: 1, slug: 'mens-running-jacket' }],
    subtotal: 3100, discountAmount: 0, couponCode: '', shippingFee: 100, total: 3200,
    pathao: null, trackingReference: 'MANUAL-TRK-2291',
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-09-04T09:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Rafiq)', changedAt: '2026-09-05T12:00:00Z', note: 'Manual tracking reference attached', isOverride: false },
    ],
  },
  {
    orderId: 'ORD-260850', createdAt: '2026-08-27T09:00:00Z', isRead: true,
    status: 'Delivered', paymentMethod: 'bKash', paymentStatus: 'Paid',
    shippingAddress: { fullName: 'Sajid M.', phone: '01477889900', address: 'House 18, Chattogram Road', city: 'Chattogram', zone: 'Agrabad', area: '' },
    items: [{ _id: 'i15', name: 'Premium A5 Hardcover Notebook (Set of 3)', image: 'https://picsum.photos/seed/novamart-notebook-a/700/900', size: 'A5', color: 'navy', price: 850, salePrice: null, quantity: 2, slug: 'premium-a5-hardcover-notebook-set-of-3' }],
    subtotal: 1700, discountAmount: 0, couponCode: '', shippingFee: 100, total: 1800,
    pathao: { consignment_id: 'PTH-87700', order_status: 'Delivered' }, trackingReference: null,
    statusHistory: [
      { status: 'Processing', changedBy: 'System', changedAt: '2026-08-24T08:00:00Z', note: 'Order placed', isOverride: false },
      { status: 'Shipped', changedBy: 'Admin (Nusrat)', changedAt: '2026-08-25T10:00:00Z', note: 'Sent to Pathao', isOverride: false },
      { status: 'Delivered', changedBy: 'Admin (Nusrat)', changedAt: '2026-08-27T09:00:00Z', note: 'Confirmed delivered', isOverride: false },
    ],
  },
];

// FR-020: state machine — governs which status an order can move to next.
// Matches FR-011's rule that status never moves backward except through an
// explicit, audit-logged administrative override (see ORDER_OVERRIDE below).
export const ORDER_TRANSITIONS = {
  pending_payment: ['placed', 'cancelled'],
  placed: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery'],
  out_for_delivery: ['delivered'],
  delivered: ['returned'],
  cancelled: [],
  returned: [],
};

export const ALL_STATUSES = [
  'pending_payment', 'placed', 'confirmed', 'processing',
  'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'
];
export const PAYMENT_METHODS = ['Cash on Delivery', 'bKash', 'Nagad', 'Rocket', 'Card', 'SSLCommerz', 'Bank Transfer'];
