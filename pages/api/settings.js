// pages/api/settings.js — public, read-only store settings.
import { getSettings, toPublicSettings } from '@/lib/settings/server';
import { readHomeContent } from '@/lib/home/content';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    res.setHeader('Cache-Control', 'no-store'); // maintenance mode must apply at once
    const [settings, home] = await Promise.all([getSettings(), readHomeContent()]);
    return res.status(200).json({ ...toPublicSettings(settings), announcement: home.content.announcement.text });
  } catch (err) {
    console.error('Public settings failed:', err);
    return res.status(500).json({ error: 'Could not load settings.' });
  }
}
