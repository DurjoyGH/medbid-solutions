// pages/api/admin/roles/[id].js
import dbConnect from '@/lib/mongodb';
import Role from '@/models/Role';
import AdminUser from '@/models/AdminUser';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Admin Accounts & Roles');
  if (!session) return;

  await dbConnect();
  const { id } = req.query;
  const role = await Role.findById(id);
  if (!role) return res.status(404).json({ error: 'Role not found.' });

  if (req.method === 'PUT') {
    if (role.isSystemRole && req.body.name && req.body.name !== role.name) {
      return res.status(403).json({ error: 'System roles cannot be renamed — they are wired directly into route access control.' });
    }
    const { description, permissions } = req.body;
    if (description !== undefined) role.description = description;
    if (permissions !== undefined) role.permissions = permissions;
    await role.save();
    return res.status(200).json(role);
  }

  if (req.method === 'DELETE') {
    if (role.isSystemRole) return res.status(403).json({ error: 'System roles cannot be deleted.' });
    const inUse = await AdminUser.countDocuments({ role: id });
    if (inUse > 0) return res.status(409).json({ error: `${inUse} admin account(s) still use this role. Reassign them first.` });
    await role.deleteOne();
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
