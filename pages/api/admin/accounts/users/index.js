// Lists admin accounts (GET) and invites a new one (POST).
import crypto from 'crypto';
import AdminUser from '@/models/AdminUser';
import User from '@/models/User';
import '@/models/Role';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { findAssignableRole, parseEmail, parseName, sendPasswordLink, toAccount } from '@/lib/admin/accounts';
import { recordAudit } from '@/lib/audit';

export default adminRoute('Admin Accounts & Roles', {
  async GET(req, res, session) {
    const accounts = await AdminUser.find().populate('role').sort({ createdAt: 1 }).lean();
    return res.status(200).json(accounts.map((account) => toAccount(account, session.user)));
  },

  async POST(req, res, session) {
    const name = parseName(req.body?.name);
    const email = parseEmail(req.body?.email);
    const role = await findAssignableRole(req.body?.role, session.user);

    if (await AdminUser.exists({ email })) {
      throw new HttpError(409, 'An admin account with this email already exists.', { email: 'Already used by an admin.' });
    }
    // Sign-in checks admins first, so this would lock the customer out of their account.
    if (await User.exists({ email })) {
      throw new HttpError(409, 'This email belongs to a customer account. Use a different email.', { email: 'Used by a customer account.' });
    }

    const account = await AdminUser.create({
      name,
      email,
      role: role._id,
      password: crypto.randomBytes(32).toString('hex'), // unusable until they choose their own
      invitePending: true,
    });
    const emailSent = await sendPasswordLink(account, role.name);

    await recordAudit(session, 'account.created', 'AdminUser', email, null, { name, email, role: role.name, emailSent });

    account.role = role;
    return res.status(201).json({ account: toAccount(account, session.user), emailSent });
  },
});
