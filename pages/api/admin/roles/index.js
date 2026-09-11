// pages/api/admin/roles/index.js
import dbConnect from '@/lib/mongodb';
import Role from '@/models/Role';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Admin Accounts & Roles');
  if (!session) return;

  await dbConnect();

  if (req.method === 'GET') {
    const roles = await Role.find().sort({ isSystemRole: -1, name: 1 });
    return res.status(200).json(roles);
  }

  if (req.method === 'POST') {
    const { name, description, permissions } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Role name is required.' });

    const slug = name.toLowerCase().trim().replace(/\s+/g, '_');
    if (await Role.findOne({ slug })) return res.status(409).json({ error: 'A role with this name already exists.' });

    const role = await Role.create({ name: name.trim(), slug, description, permissions: permissions || [], isSystemRole: false });
    return res.status(201).json(role);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
