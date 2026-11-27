// lib/admin/accounts.js — shared shaping and checks for the account endpoints.
import mongoose from 'mongoose';
import AdminUser from '@/models/AdminUser';
import Role from '@/models/Role';
import { HttpError } from '@/lib/api/adminRoute';
import { EMAIL_PATTERN } from '@/constants/auth';
import { sendAdminInvitationEmail } from '@/lib/email/emails';
import { issuePasswordLink } from '@/lib/auth/adminInvite';
import { canManageRole } from './access';

export function toAccount(account, actor) {
  return {
    id: String(account._id),
    name: account.name,
    email: account.email,
    role: account.role ? String(account.role._id) : '',
    roleName: account.role?.name || 'No role',
    status: !account.isActive ? 'Locked' : account.invitePending ? 'Invited' : 'Active',
    lastLogin: account.lastLogin || null,
    isSelf: String(account._id) === actor.id,
    canManage: canManageRole(actor, account.role),
  };
}

export function parseName(value) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (name.length < 2 || name.length > 80) throw new HttpError(400, 'Name must be 2–80 characters.', { name: 'Name must be 2–80 characters.' });
  return name;
}

export function parseEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(email) || email.length > 254 || /[,;<>"]/.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.', { email: 'Enter a valid email address.' });
  }
  return email;
}

/** The role the actor is trying to assign. */
export async function findAssignableRole(roleId, actor) {
  const role = mongoose.isValidObjectId(roleId) ? await Role.findById(roleId) : null;
  if (!role) throw new HttpError(400, 'Select a role.', { role: 'Select a role.' });
  if (!canManageRole(actor, role)) {
    throw new HttpError(403, `You cannot assign the "${role.name}" role: it has access you do not have.`);
  }
  return role;
}

/** The account being acted on, only if the actor outranks or matches it. */
export async function findManageableAccount(id, actor) {
  const account = mongoose.isValidObjectId(id) ? await AdminUser.findById(id).populate('role') : null;
  if (!account) throw new HttpError(404, 'Account not found.');
  if (String(account._id) !== actor.id && !canManageRole(actor, account.role)) {
    throw new HttpError(403, 'You cannot manage an account with more access than yours.');
  }
  return account;
}

/** @returns {Promise<boolean>} whether the email left the server. */
export async function sendPasswordLink(account, roleName) {
  const url = await issuePasswordLink(account._id);
  try {
    await sendAdminInvitationEmail(account.email, url, roleName, account.name);
    return true;
  } catch (err) {
    console.error('Admin password email failed:', err);
    return false;
  }
}
