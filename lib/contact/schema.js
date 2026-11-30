// lib/contact/schema.js — rules for contact messages, shared by the public form,
// the model, the APIs and the admin screen. Safe to import in the browser.

export const INQUIRY_STATUSES = ['Open', 'In Progress', 'Resolved'];

export const CONTACT_LIMITS = { name: 100, email: 254, phone: 30, subject: 150, message: 5000, reply: 5000 };

export const EMAIL_PATTERN = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

// Invisible control characters, apart from tab and new line.
const CONTROL = /[\x00-\x08\x0B-\x1F\x7F]/g;

/** Text as typed, with line breaks kept. */
export const cleanText = (value) => String(value ?? '').replace(/\r\n?/g, '\n').replace(CONTROL, '').trim();

/** Text that must stay on one line, such as a name or subject. */
export const cleanLine = (value) => cleanText(value).replace(/\s+/g, ' ');
