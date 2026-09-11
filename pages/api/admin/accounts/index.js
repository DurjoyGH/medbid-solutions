// pages/api/admin/accounts/index.js
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import Role from '@/models/Role';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { sendAdminInvitationEmail } from '@/lib/email/emails';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Admin Accounts & Roles');
  if (!session) return;

  await dbConnect();

  if (req.method === 'GET') {
    const accounts = await AdminUser.find().populate('role', 'name').sort({ createdAt: -1 });
    return res.status(200).json(accounts);
  }

  if (req.method === 'POST') {
    const { name, email, roleId } = req.body;
    if (!name?.trim() || !email?.trim() || !roleId) {
      return res.status(400).json({ error: 'Name, email, and role are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (await AdminUser.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ error: 'An admin account with this email already exists.' });
    }

    const role = await Role.findById(roleId);
    if (!role) return res.status(400).json({ error: 'Invalid role.' });

    const tempPassword = crypto.randomBytes(9).toString('base64url');
    const account = await AdminUser.create({ name: name.trim(), email: normalizedEmail, password: tempPassword, role: role._id });

    try {
      await sendAdminInvitationEmail(account.email, tempPassword, role.name, account.name);
    } catch (err) {
      console.error('Failed to send admin invitation email:', err);
    }

    await AuditLog.create({
      adminUser: session.user.id,
      action: 'admin_account.created',
      targetEntity: 'AdminUser',
      targetId: account._id.toString(),
      previousValue: null,
      newValue: { email: account.email, role: role.name },
    });

    const { password, ...safeAccount } = account.toObject();
    return res.status(201).json(safeAccount);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
