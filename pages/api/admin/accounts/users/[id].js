// Changes (PUT) or removes (DELETE) one admin account.
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { findAssignableRole, findManageableAccount, parseName, toAccount } from '@/lib/admin/accounts';
import { isLastSuperAdmin } from '@/lib/admin/access';
import { recordAudit } from '@/lib/audit';

const snapshot = (account) => ({ name: account.name, role: account.role?.name, active: account.isActive });

export default adminRoute('Admin Accounts & Roles', {
  async PUT(req, res, session) {
    const account = await findManageableAccount(req.query.id, session.user);
    const { name, role, status } = req.body || {};
    const isSelf = String(account._id) === session.user.id;
    const before = snapshot(account);

    const nextRole = role !== undefined && String(role) !== String(account.role?._id)
      ? await findAssignableRole(role, session.user)
      : null;
    if (status !== undefined && !['Active', 'Locked'].includes(status)) throw new HttpError(400, 'Invalid status.');
    const locking = status === 'Locked';

    if (isSelf && (nextRole || locking)) throw new HttpError(400, 'You cannot change your own role or lock yourself out.');
    if ((locking || nextRole) && (await isLastSuperAdmin(account))) {
      throw new HttpError(400, 'This is the only active Super Admin. Add another before changing this one.');
    }

    if (name !== undefined) account.name = parseName(name);
    if (nextRole) account.role = nextRole;
    if (status !== undefined) {
      account.isActive = !locking;
      if (!locking) {
        account.failedLoginCount = 0;
        account.lockedUntil = undefined;
      }
    }
    await account.save();

    const action = status === undefined || before.active === account.isActive ? 'account.updated' : locking ? 'account.locked' : 'account.unlocked';
    await recordAudit(session, action, 'AdminUser', account.email, before, snapshot(account));

    return res.status(200).json(toAccount(account, session.user));
  },

  async DELETE(req, res, session) {
    const account = await findManageableAccount(req.query.id, session.user);
    if (String(account._id) === session.user.id) throw new HttpError(400, 'You cannot delete your own account.');
    if (await isLastSuperAdmin(account)) throw new HttpError(400, 'You cannot remove the only active Super Admin.');

    await account.deleteOne();
    await recordAudit(session, 'account.deleted', 'AdminUser', account.email, snapshot(account), null);
    return res.status(200).json({ success: true });
  },
});
