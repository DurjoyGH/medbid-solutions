// lib/admin/roles.js — shared validation and shaping for the role endpoints.
import { HttpError } from '@/lib/api/adminRoute';
import { ALL_PERMISSIONS } from '@/data/admin/rolesData';
import { canGrant, canManageRole } from './access';

export const toRole = (role, actor, accountCount = 0) => ({
  id: String(role._id),
  name: role.name,
  slug: role.slug,
  description: role.description,
  permissions: role.permissions,
  isSystemRole: role.isSystemRole,
  accountCount,
  canAssign: canManageRole(actor, role),
  // Nobody edits a built-in role, their own role, or one above them.
  canEdit: !role.isSystemRole && String(role._id) !== actor.roleId && canManageRole(actor, role),
});

export function parseDescription(value) {
  const description = typeof value === 'string' ? value.trim() : '';
  if (description.length > 200) throw new HttpError(400, 'Description must be 200 characters or fewer.');
  return description;
}

export function parsePermissions(value, actor) {
  if (!Array.isArray(value) || value.some((p) => !ALL_PERMISSIONS.includes(p))) {
    throw new HttpError(400, 'Unknown permission.');
  }
  const permissions = ALL_PERMISSIONS.filter((p) => value.includes(p));
  if (!permissions.length) throw new HttpError(400, 'Select at least one permission.');
  if (!canGrant(actor, permissions)) throw new HttpError(403, 'You cannot grant access that you do not have.');
  return permissions;
}
