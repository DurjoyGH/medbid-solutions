// Emails a fresh "set your password" link (new invitation or password reset).
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { findManageableAccount, sendPasswordLink } from '@/lib/admin/accounts';
import { wasJustSent } from '@/lib/auth/adminInvite';
import { recordAudit } from '@/lib/audit';

export default adminRoute('Admin Accounts & Roles', {
  async POST(req, res, session) {
    const account = await findManageableAccount(req.query.id, session.user);
    if (!account.isActive) throw new HttpError(400, 'Unlock this account first.');
    if (wasJustSent(account)) throw new HttpError(429, 'A link was just sent. Wait a minute and try again.');

    if (!(await sendPasswordLink(account, account.role?.name || 'admin'))) {
      throw new HttpError(502, 'The email could not be sent. Check the mail settings.');
    }
    await recordAudit(session, 'account.password_link_sent', 'AdminUser', account.email);
    return res.status(200).json({ success: true });
  },
});
