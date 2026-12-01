// lib/api/adminRoute.js — one shape for admin endpoints: method check,
// permission check against the database, and errors that leak nothing.
import { requireAdmin } from '@/lib/auth/rbac';

export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

/**
 * @param {string} permission Role permission required, e.g. "Settings".
 * @param {Record<string, (req, res, session) => Promise<any>>} handlers Keyed by HTTP method.
 */
export function adminRoute(permission, handlers) {
  return async function handler(req, res) {
    const handle = handlers[req.method];
    if (!handle) {
      res.setHeader('Allow', Object.keys(handlers).join(', '));
      return res.status(405).json({ message: 'Method not allowed' });
    }

    res.setHeader('Cache-Control', 'no-store');
    try {
      const session = await requireAdmin(req, res, permission);
      if (!session) return undefined;
      return await handle(req, res, session);
    } catch (err) {
      if (err instanceof HttpError) return res.status(err.status).json({ message: err.message, errors: err.errors });
      console.error(`[admin api] ${req.method} ${req.url} failed:`, err);
      return res.status(500).json({ message: 'Something went wrong. Please try again.' });
    }
  };
}

/** For a handler that needs a permission beyond the route's own (e.g. read by many, changed by one). */
export function requirePermission(session, permission) {
  if (!session.user.permissions.includes(permission)) throw new HttpError(403, `Forbidden — missing permission: ${permission}`);
}
