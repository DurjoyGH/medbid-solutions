// pages/api/admin/accounts/[id].js
import dbConnect from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import Role from '@/models/Role';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Admin Accounts & Roles');
  if (!session) return;

  await dbConnect();
  const { id } = req.query;
  const account = await AdminUser.findById(id);
  if (!account) return res.status(404).json({ error: 'Account not found.' });

  if (req.method === 'PUT') {
    const { name, roleId, isActive } = req.body;
    const previousValue = { name: account.name, role: account.role, isActive: account.isActive };

    if (isActive === false) {
      const superAdminRole = await Role.findOne({ slug: 'super_admin' });
      if (String(account.role) === String(superAdminRole?._id)) {
        const otherActiveSuperAdmins = await AdminUser.countDocuments({ _id: { $ne: id }, role: superAdminRole._id, isActive: true });
        if (otherActiveSuperAdmins === 0) {
          return res.status(400).json({ error: 'Cannot lock the last active Super Admin account.' });
        }
      }
    }

    if (name !== undefined) account.name = name;
    if (roleId !== undefined) account.role = roleId;
    if (isActive !== undefined) account.isActive = isActive;
    await account.save();

    await AuditLog.create({
      adminUser: session.user.id,
      action: isActive === false ? 'admin_account.locked' : isActive === true ? 'admin_account.unlocked' : 'admin_account.updated',
      targetEntity: 'AdminUser',
      targetId: account._id.toString(),
      previousValue,
      newValue: { name: account.name, role: account.role, isActive: account.isActive },
    });

    return res.status(200).json(account);
  }

  if (req.method === 'DELETE') {
    if (session.user.id === id) return res.status(400).json({ error: 'You cannot remove your own admin account.' });
    await account.deleteOne();
    await AuditLog.create({
      adminUser: session.user.id,
      action: 'admin_account.deleted',
      targetEntity: 'AdminUser',
      targetId: id,
      previousValue: { email: account.email },
      newValue: null,
    });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
