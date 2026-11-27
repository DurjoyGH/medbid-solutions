// Changes (PUT) or removes (DELETE) a custom role.
import mongoose from 'mongoose';
import Role from '@/models/Role';
import AdminUser from '@/models/AdminUser';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { parseDescription, parsePermissions, toRole } from '@/lib/admin/roles';
import { canManageRole } from '@/lib/admin/access';
import { recordAudit } from '@/lib/audit';

async function findEditableRole(id, actor) {
  const role = mongoose.isValidObjectId(id) ? await Role.findById(id) : null;
  if (!role) throw new HttpError(404, 'Role not found.');
  if (role.isSystemRole) throw new HttpError(403, 'Built-in roles cannot be changed or deleted.');
  if (String(role._id) === actor.roleId) throw new HttpError(403, 'You cannot change your own role.');
  if (!canManageRole(actor, role)) throw new HttpError(403, 'You cannot manage a role with more access than yours.');
  return role;
}

export default adminRoute('Admin Accounts & Roles', {
  async PUT(req, res, session) {
    const role = await findEditableRole(req.query.id, session.user);
    const before = { description: role.description, permissions: [...role.permissions] };

    role.description = parseDescription(req.body?.description);
    role.permissions = parsePermissions(req.body?.permissions, session.user);
    await role.save();

    await recordAudit(session, 'role.updated', 'Role', role.name, before, { description: role.description, permissions: [...role.permissions] });
    const accountCount = await AdminUser.countDocuments({ role: role._id });
    return res.status(200).json(toRole(role, session.user, accountCount));
  },

  async DELETE(req, res, session) {
    const role = await findEditableRole(req.query.id, session.user);
    const inUse = await AdminUser.countDocuments({ role: role._id });
    if (inUse) throw new HttpError(409, `${inUse} account(s) still use this role. Change them first.`);

    await role.deleteOne();
    await recordAudit(session, 'role.deleted', 'Role', role.name, { permissions: [...role.permissions] }, null);
    return res.status(200).json({ success: true });
  },
});
