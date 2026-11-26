// pages/api/users/avatar.js — a customer's profile photo upload. Kept apart from
// /api/admin/upload: one image, always into the avatars folder.
import formidable from 'formidable';
import fs from 'fs';
import { requireCustomer } from '@/lib/auth/rbac';
import { uploadToCloudinary } from '@/lib/cloudinary';

export const config = { api: { bodyParser: false } };

const MAX_BYTES = 8 * 1024 * 1024;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!(await requireCustomer(req, res))) return;

  const form = formidable({
    maxFiles: 1,
    maxFileSize: MAX_BYTES,
    filter: ({ mimetype }) => Boolean(mimetype?.startsWith('image/') && !mimetype.includes('svg')),
  });

  let file;
  try {
    const [, files] = await form.parse(req);
    file = files.images?.[0];
  } catch {
    return res.status(400).json({ error: 'Upload one image of up to 8 MB.' });
  }
  if (!file) return res.status(400).json({ error: 'No image received.' });

  try {
    const url = await uploadToCloudinary(fs.readFileSync(file.filepath), 'avatars');
    return res.status(200).json({ urls: [url] });
  } catch (err) {
    console.error('Avatar upload failed:', err);
    return res.status(500).json({ error: 'Failed to upload photo.' });
  } finally {
    fs.unlink(file.filepath, () => {});
  }
}
