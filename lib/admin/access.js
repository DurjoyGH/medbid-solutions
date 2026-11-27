// lib/admin/access.js — who may manage whom. The rule that prevents privilege
// escalation: nobody can hand out, or take control of, more than they hold.
import AdminUser from '@/models/AdminUser';

export const SUPER_ADMIN = 'super_admin';

export const isSuperAdmin = (actor) => actor.roleSlug === SUPER_ADMIN;

export const canGrant = (actor, permissions = []) =>
  isSuperAdmin(actor) || permissions.every((permission) => actor.permissions.includes(permission));

/** May this admin assign the role, edit it, or manage accounts that hold it? */
export function canManageRole(actor, role) {
  if (!role) return isSuperAdmin(actor);
  if (role.slug === SUPER_ADMIN) return isSuperAdmin(actor);
  return canGrant(actor, role.permissions);
}

/** True if no other Super Admin could sign in were this account removed. */
export async function isLastSuperAdmin(account) {
  if (account.role?.slug !== SUPER_ADMIN || !account.isActive) return false;
  const others = await AdminUser.countDocuments({
    _id: { $ne: account._id },
    role: account.role._id,
    isActive: true,
    invitePending: { $ne: true },
  });
  return others === 0;
}
