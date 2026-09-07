// data/admin/returnsData.js
// Mock return/refund requests (Step 1 — Frontend). Real persistence needs
// the DB Design doc's return_requests table (order_id, reason, status,
// reviewed_by, created_at, resolved_at) — doesn't exist in models/ yet.
// Cross-referenced with the Refund Report on the Analytics page (#2) so
// the same order IDs/amounts/statuses appear consistently in both places.

export const RETURN_REASONS_REFERENCE = [
  'Item damaged or defective',
  'Wrong item received',
  "Item doesn't match description",
  'No longer needed / changed my mind',
  'Size or fit issue',
  'Other',
];

// FR-012 alt flow: COD orders can't use an automatic gateway reversal since
// no gateway transaction exists to reverse — only manual methods apply.
export const REFUND_METHODS = ['Gateway Reversal', 'Bank Transfer', 'Wallet Payout', 'Store Credit'];

export function getAllowedRefundMethods(originalPaymentMethod) {
  if (originalPaymentMethod === 'Cash on Delivery') {
    return REFUND_METHODS.filter((m) => m !== 'Gateway Reversal');
  }
  return REFUND_METHODS;
}

export const initialReturns = [
  {
    id: 'RET-0001',
    orderId: 'ORD-260841',
    customerName: 'Nabil S.',
    customerEmail: 'nabil.s@email.com',
    originalPaymentMethod: 'Bank Transfer',
    orderTotal: 1910,
    items: [{ name: 'Fast-Charge Power Bank 20000mAh', size: '20000mAh', color: 'black', quantity: 1, price: 1800 }],
    reason: 'Item damaged or defective',
    details: 'The casing arrived cracked on one corner and the unit does not charge properly.',
    status: 'Refunded',
    refundMethod: 'Bank Transfer',
    refundAmount: 1800,
    requestedAt: '2026-08-25T10:00:00Z',
    resolvedAt: '2026-08-26T10:00:00Z',
    reviewedBy: 'Admin (Nusrat)',
    history: [
      { action: 'Requested', by: 'Customer', at: '2026-08-25T10:00:00Z', note: 'Return request submitted' },
      { action: 'Approved', by: 'Admin (Nusrat)', at: '2026-08-25T15:20:00Z', note: 'Approved — refund method: Bank Transfer' },
      { action: 'Refunded', by: 'Admin (Nusrat)', at: '2026-08-26T10:00:00Z', note: 'Refund completed via bank transfer' },
    ],
  },
  {
    id: 'RET-0002',
    orderId: 'ORD-260812',
    customerName: 'Sajid M.',
    customerEmail: 'sajid.m@email.com',
    originalPaymentMethod: 'bKash',
    orderTotal: 2900,
    items: [{ name: 'Ceramic Pour-Over Coffee Set', size: 'Standard', color: 'white', quantity: 1, price: 2100 }],
    reason: 'Wrong item received',
    details: 'Ordered the white coffee set but received a different color entirely.',
    status: 'Refunded',
    refundMethod: 'Wallet Payout',
    refundAmount: 2100,
    requestedAt: '2026-08-22T09:00:00Z',
    resolvedAt: '2026-08-24T14:00:00Z',
    reviewedBy: 'Admin (Rafiq)',
    history: [
      { action: 'Requested', by: 'Customer', at: '2026-08-22T09:00:00Z', note: 'Return request submitted' },
      { action: 'Approved', by: 'Admin (Rafiq)', at: '2026-08-23T11:00:00Z', note: 'Approved — refund method: Wallet Payout' },
      { action: 'Refunded', by: 'Admin (Rafiq)', at: '2026-08-24T14:00:00Z', note: 'Refund completed via bKash wallet payout' },
    ],
  },
  {
    id: 'RET-0003',
    orderId: 'ORD-260790',
    customerName: 'Rafiul K.',
    customerEmail: 'rafiul.karim@email.com',
    originalPaymentMethod: 'Card',
    orderTotal: 9330,
    items: [{ name: 'Classic Analog Chronograph Watch', size: 'One Size', color: 'black', quantity: 1, price: 9200 }],
    reason: "Item doesn't match description",
    details: 'Listing said stainless steel strap, but the item received has a leather strap.',
    status: 'Pending Review',
    refundMethod: null,
    refundAmount: null,
    requestedAt: '2026-08-30T08:15:00Z',
    resolvedAt: null,
    reviewedBy: null,
    history: [
      { action: 'Requested', by: 'Customer', at: '2026-08-30T08:15:00Z', note: 'Return request submitted' },
    ],
  },
  {
    id: 'RET-0004',
    orderId: 'ORD-260765',
    customerName: 'Farhan A.',
    customerEmail: 'farhan.a@email.com',
    originalPaymentMethod: 'SSLCommerz',
    orderTotal: 1280,
    items: [{ name: 'Vitamin C Brightening Serum', size: '30ml', color: 'gold', quantity: 1, price: 1150 }],
    reason: 'No longer needed / changed my mind',
    details: 'Decided I don\'t need this after all.',
    status: 'Rejected',
    refundMethod: null,
    refundAmount: null,
    requestedAt: '2026-08-19T09:30:00Z',
    resolvedAt: '2026-08-20T11:00:00Z',
    reviewedBy: 'Admin (Rafiq)',
    history: [
      { action: 'Requested', by: 'Customer', at: '2026-08-19T09:30:00Z', note: 'Return request submitted' },
      { action: 'Rejected', by: 'Admin (Rafiq)', at: '2026-08-20T11:00:00Z', note: 'Opened skincare product — not eligible for change-of-mind return per policy' },
    ],
  },
  {
    id: 'RET-0005',
    orderId: 'ORD-260850',
    customerName: 'Sajid M.',
    customerEmail: 'sajid.m@email.com',
    originalPaymentMethod: 'bKash',
    orderTotal: 1800,
    items: [{ name: 'Premium A5 Hardcover Notebook (Set of 3)', size: 'A5', color: 'navy', quantity: 2, price: 850 }],
    reason: 'Size or fit issue',
    details: 'Expected the A4 size, notebooks are too small for my use case.',
    status: 'Pending Review',
    refundMethod: null,
    refundAmount: null,
    requestedAt: '2026-09-01T13:40:00Z',
    resolvedAt: null,
    reviewedBy: null,
    history: [
      { action: 'Requested', by: 'Customer', at: '2026-09-01T13:40:00Z', note: 'Return request submitted' },
    ],
  },
  {
    id: 'RET-0006',
    orderId: 'ORD-260880',
    customerName: 'Sajid M.',
    customerEmail: 'sajid.m@email.com',
    originalPaymentMethod: 'Cash on Delivery',
    orderTotal: 5380,
    items: [{ name: 'Non-Stick Cookware Set (7-Piece)', size: '7-Piece', color: 'black', quantity: 1, price: 5200 }],
    reason: 'Item damaged or defective',
    details: 'One of the lids arrived with a chipped edge.',
    status: 'Approved',
    refundMethod: 'Bank Transfer',
    refundAmount: 5200,
    requestedAt: '2026-09-03T10:00:00Z',
    resolvedAt: '2026-09-04T09:00:00Z',
    reviewedBy: 'Admin (Nusrat)',
    history: [
      { action: 'Requested', by: 'Customer', at: '2026-09-03T10:00:00Z', note: 'Return request submitted' },
      { action: 'Approved', by: 'Admin (Nusrat)', at: '2026-09-04T09:00:00Z', note: 'Approved — refund method: Bank Transfer (COD order, gateway reversal not applicable)' },
    ],
  },
];
