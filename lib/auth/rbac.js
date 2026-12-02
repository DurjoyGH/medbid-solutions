// lib/auth/rbac.js
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';
import dbConnect from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import Role from '@/models/Role';
import { STAFF_SHOPPING_MESSAGE } from '@/constants/auth';

export async function getAuthSession(req, res) {
  return getServerSession(req, res, authOptions);
}

/** Guards a route for logged-in customers only. Writes the 401 itself. */
export async function requireCustomer(req, res) {
  const session = await getAuthSession(req, res);
  // A signed-in admin is told why, instead of a bare "Unauthorized".
  if (session?.user?.accountType === 'admin') {
    res.status(403).json({ error: STAFF_SHOPPING_MESSAGE, message: STAFF_SHOPPING_MESSAGE });
    return null;
  }
  if (!session || session.user.accountType !== 'customer') {
    res.status(401).json({ error: 'Please sign in to continue.', message: 'Please sign in to continue.' });
    return null;
  }
  return session;
}

/**
 * Guards a route for admins, optionally requiring a specific permission
 * (matching the exact nav-item label, e.g. "Orders", "Coupons & Discounts").
 * Pass a list when any one of several permissions is enough.
 * Writes the 401/403 itself.
 *
 * The account is re-read on every request: a locked, deleted or demoted admin
 * loses access immediately, not when their session token is next refreshed.
 */
export async function requireAdmin(req, res, permission = null) {
  const session = await getAuthSession(req, res);
  if (!session || session.user.accountType !== 'admin') {
    res.status(401).json({ error: 'Unauthorized', message: 'Please sign in again.' });
    return null;
  }

  await dbConnect();
  const admin = await AdminUser.findById(session.user.id).select('name isActive role').populate({ path: 'role', model: Role }).lean();
  if (!admin?.isActive || !admin.role) {
    res.status(401).json({ error: 'Unauthorized', message: 'Your admin access has been removed.' });
    return null;
  }

  session.user.name = admin.name;
  session.user.roleId = String(admin.role._id);
  session.user.roleSlug = admin.role.slug;
  session.user.permissions = admin.role.permissions;

  const accepted = [permission].flat().filter(Boolean);
  if (accepted.length && !accepted.some((p) => admin.role.permissions.includes(p))) {
    const message = `Forbidden — missing permission: ${accepted.join(' or ')}`;
    res.status(403).json({ error: message, message });
    return null;
  }
  return session;
}
