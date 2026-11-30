// lib/contact/server.js — loading and shaping contact messages for the admin APIs.
import mongoose from 'mongoose';
import ContactInquiry from '@/models/ContactInquiry';
import AdminUser from '@/models/AdminUser';
import { HttpError } from '@/lib/api/adminRoute';

export const INQUIRY_POPULATE = [
  { path: 'assignedTo', model: AdminUser, select: 'name' },
  { path: 'replies.by', model: AdminUser, select: 'name' },
];

export const toInquiry = (inquiry) => ({
  id: String(inquiry._id),
  name: inquiry.name,
  email: inquiry.email,
  phone: inquiry.phone || '',
  subject: inquiry.subject || 'General Inquiry',
  message: inquiry.message,
  status: inquiry.status,
  assignedTo: inquiry.assignedTo?.name || null,
  replies: (inquiry.replies || []).map((reply) => ({ by: reply.by?.name || 'Admin', message: reply.message, at: reply.at })),
  createdAt: inquiry.createdAt,
});

export async function findInquiry(id) {
  const inquiry =
    typeof id === 'string' && mongoose.isValidObjectId(id) ? await ContactInquiry.findById(id).populate(INQUIRY_POPULATE).lean() : null;
  if (!inquiry) throw new HttpError(404, 'This message was not found.');
  return inquiry;
}
