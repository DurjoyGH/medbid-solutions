// Lists roles (GET) and creates custom ones (POST).
import Role from '@/models/Role';
import AdminUser from '@/models/AdminUser';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { parseDescription, parsePermissions, toRole } from '@/lib/admin/roles';
import { canGrant } from '@/lib/admin/access';
import { ALL_PERMISSIONS } from '@/data/admin/rolesData';
import { recordAudit } from '@/lib/audit';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default adminRoute('Admin Accounts & Roles', {
  async GET(req, res, session) {
    const [roles, counts] = await Promise.all([
      Role.find().sort({ isSystemRole: -1, name: 1 }).lean(),
      AdminUser.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    ]);
    const countByRole = new Map(counts.map((c) => [String(c._id), c.count]));
    return res.status(200).json({
      roles: roles.map((role) => toRole(role, session.user, countByRole.get(String(role._id)) || 0)),
      grantable: ALL_PERMISSIONS.filter((p) => canGrant(session.user, [p])),
    });
  },

  async POST(req, res, session) {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (name.length < 2 || name.length > 50 || !slug) throw new HttpError(400, 'Role name must be 2–50 characters, with letters or numbers.');

    const description = parseDescription(req.body.description);
    const permissions = parsePermissions(req.body.permissions, session.user);

    if (await Role.exists({ $or: [{ slug }, { name: new RegExp(`^${escapeRegex(name)}$`, 'i') }] })) {
      throw new HttpError(409, 'A role with this name already exists.');
    }

    const role = await Role.create({ name, slug, description, permissions, isSystemRole: false });
    await recordAudit(session, 'role.created', 'Role', name, null, { permissions });
    return res.status(201).json(toRole(role, session.user));
  },
});
