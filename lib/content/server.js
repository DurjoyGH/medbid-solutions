// lib/content/server.js — reads page content for the public pages.
import dbConnect from '@/lib/mongodb';
import ContentPage from '@/models/ContentPage';
import { getSettings } from '@/lib/settings/server';
import { DEFAULT_CONTENT, DEFAULT_CONTENT_DATE } from '@/data/content/defaults';
import { fillTokens, tokenValues } from './tokens';

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' });

/** The stored page, or the starting text while it has no record. */
export async function readPage(key) {
  await dbConnect();
  const saved = await ContentPage.findOne({ key }).lean();
  return {
    saved,
    content: saved?.content ?? DEFAULT_CONTENT[key],
    contentUpdatedAt: saved?.contentUpdatedAt ?? new Date(`${DEFAULT_CONTENT_DATE}T12:00:00+06:00`),
  };
}

/** Props for a public page: { content, updated } with the {words} filled in. */
export async function getPublicPage(key) {
  const [{ content, contentUpdatedAt }, { ordersShipping }] = await Promise.all([readPage(key), getSettings()]);
  const filled = fillTokens(content, tokenValues(ordersShipping));

  // Questions switched off in admin are not sent to the browser at all.
  if (key === 'faqs') {
    filled.groups = filled.groups
      .map((group) => ({ name: group.name, items: group.items.filter((item) => item.isActive !== false) }))
      .filter((group) => group.items.length > 0);
  }

  return JSON.parse(JSON.stringify({ content: filled, updated: monthYear.format(contentUpdatedAt) }));
}
