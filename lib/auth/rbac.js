// lib/auth/rbac.js
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export async function getAuthSession(req, res) {
  return getServerSession(req, res, authOptions);
}

/** Guards a route for logged-in customers only. Writes the 401 itself. */
export async function requireCustomer(req, res) {
  const session = await getAuthSession(req, res);
  if (!session || session.user.accountType !== 'customer') {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
  return session;
}

/**
 * Guards a route for admins, optionally requiring a specific permission
 * (matching the exact nav-item label, e.g. "Orders", "Coupons & Discounts").
 * Writes the 401/403 itself.
 */
export async function requireAdmin(req, res, permission = null) {
  const session = await getAuthSession(req, res);
  if (!session || session.user.accountType !== 'admin') {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
  if (permission && !session.user.permissions?.includes(permission)) {
    res.status(403).json({ error: `Forbidden — missing permission: ${permission}` });
    return null;
  }
  return session;
}
