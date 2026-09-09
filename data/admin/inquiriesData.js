// data/admin/inquiriesData.js
// Mock contact inquiries (Step 1 — Frontend). Real persistence matching the
// DB Design doc's contact_inquiries table (name, email, phone, message,
// status, assigned_admin_id, created_at, updated_at) is Step 2/3. Replies
// here are simulated, but lib/email/emails.js already has a real,
// unused sendContactReplyEmail(to, name, subject, originalMessage,
// replyMessage) function built for exactly this — Step 3 should wire the
// reply action on this page directly to it.

export const initialInquiries = [
  {
    id: 'INQ-0001',
    name: 'Tahmid Rahman',
    email: 'tahmid.rahman@email.com',
    phone: '01712345678',
    subject: 'Question about delivery to Chattogram',
    message: 'Do you deliver to Chattogram within 3 days? I need this before Eid.',
    status: 'Open',
    assignedTo: null,
    createdAt: '2026-09-05T10:00:00Z',
    replies: [],
  },
  {
    id: 'INQ-0002',
    name: 'Farzana Yasmin',
    email: 'farzana.y@email.com',
    phone: '01888223344',
    subject: 'Order not received',
    message: 'I placed an order 6 days ago (ORD-260812) and it still shows Processing. Can you check?',
    status: 'In Progress',
    assignedTo: 'Admin (Rafiq)',
    createdAt: '2026-09-03T14:20:00Z',
    replies: [
      { by: 'Admin (Rafiq)', message: 'Hi Farzana, thanks for reaching out — checking with our warehouse now and will update you shortly.', at: '2026-09-03T16:00:00Z' },
    ],
  },
  {
    id: 'INQ-0003',
    name: 'Kamal Uddin',
    email: 'kamal.uddin@email.com',
    phone: '01611556677',
    subject: 'Bulk order inquiry',
    message: 'We run a small office and want to order 20 notebook sets. Any bulk discount available?',
    status: 'Resolved',
    assignedTo: 'Admin (Nusrat)',
    createdAt: '2026-08-28T09:15:00Z',
    replies: [
      { by: 'Admin (Nusrat)', message: "Hi Kamal, for orders over 15 units we can offer a 10% discount — I'll email you a coupon code separately.", at: '2026-08-28T13:40:00Z' },
    ],
  },
  {
    id: 'INQ-0004',
    name: 'Ayesha Siddika',
    email: 'ayesha.s@email.com',
    phone: '',
    subject: 'Website error on checkout',
    message: 'The coupon field keeps saying "Failed to apply coupon" even though the code should be valid.',
    status: 'Open',
    assignedTo: null,
    createdAt: '2026-09-06T08:30:00Z',
    replies: [],
  },
  {
    id: 'INQ-0005',
    name: 'Rezaul Karim',
    email: 'rezaul.k@email.com',
    phone: '01522334411',
    subject: 'Product suggestion',
    message: 'Would love to see more kitchen appliance brands added to the catalog.',
    status: 'Resolved',
    assignedTo: 'Admin (Rafiq)',
    createdAt: '2026-08-20T11:00:00Z',
    replies: [
      { by: 'Admin (Rafiq)', message: 'Thanks for the suggestion, Rezaul — passing this along to our catalog team!', at: '2026-08-21T09:00:00Z' },
    ],
  },
];

export const INQUIRY_STATUSES = ['Open', 'In Progress', 'Resolved'];
