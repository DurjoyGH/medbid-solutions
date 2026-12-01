// pages/admin/accounts.js — admin accounts and roles.
import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import axios from 'axios';
import { Plus, Pencil, Trash2, Lock, Unlock, ShieldAlert, KeyRound } from 'lucide-react';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminSearch, AdminTable, Td, StatusBadge,
  AdminField, AdminInput, AdminTextarea, AdminSelect, EmptyState, AdminLoading,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import useConfirm from '@/hooks/useConfirm';
import { PERMISSION_GROUPS } from '@/data/admin/rolesData';
import { EMAIL_PATTERN } from '@/constants/auth';
import { formatDateTime } from '@/utils/format';

const messageOf = (err, fallback) => err.response?.data?.message || fallback;

function IconButton({ label, icon: Icon, onClick, disabled, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`flex h-9 w-9 items-center justify-center rounded-lg text-ink/55 transition-colors disabled:cursor-not-allowed disabled:opacity-25 ${danger ? 'hover:bg-danger/10 hover:text-danger' : 'hover:bg-mist hover:text-ink'}`}
    >
      <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

function SubmitFooter({ busy, label, onCancel, formId }) {
  return (
    <>
      <AdminBtn variant="ghost" onClick={onCancel} disabled={busy}>Cancel</AdminBtn>
      <AdminBtn type="submit" form={formId} disabled={busy} aria-busy={busy || undefined}>
        {busy ? <><Spinner size={14} /> Saving…</> : label}
      </AdminBtn>
    </>
  );
}

function AccountForm({ account, roles, onClose, onSaved }) {
  const [form, setForm] = useState({ name: account?.name || '', email: account?.email || '', role: account?.role || '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = 'Name must be at least 2 characters.';
    if (!account && !EMAIL_PATTERN.test(form.email.trim())) found.email = 'Enter a valid email address.';
    if (!form.role) found.role = 'Select a role.';
    if (Object.keys(found).length) return setErrors(found);

    setBusy(true);
    try {
      if (account) {
        const change = { name: form.name, ...(account.isSelf ? {} : { role: form.role }) };
        const { data } = await axios.put(`/api/admin/accounts/users/${account.id}`, change);
        toast.success('Account updated.');
        onSaved(data);
      } else {
        const { data } = await axios.post('/api/admin/accounts/users', form);
        if (data.emailSent) toast.success(`Invitation sent to ${data.account.email}.`);
        else toast.error('Account created, but the invitation email failed. Use "Send password link" to retry.');
        onSaved(data.account);
      }
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(messageOf(err, 'Failed to save account.'));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} size="sm" title={account ? 'Edit account' : 'Add admin account'} footer={<SubmitFooter busy={busy} formId="account-form" onCancel={onClose} label={account ? 'Save changes' : 'Send invitation'} />}>
      <form id="account-form" onSubmit={submit} className="space-y-4" noValidate>
        <AdminField label="Full name" required error={errors.name}>
          <AdminInput value={form.name} onChange={(e) => set({ name: e.target.value })} aria-invalid={Boolean(errors.name)} autoComplete="off" />
        </AdminField>
        <AdminField label="Email" required error={errors.email} hint={account ? 'The email cannot be changed.' : 'They will get a link to choose their own password.'}>
          <AdminInput type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} disabled={Boolean(account)} aria-invalid={Boolean(errors.email)} autoComplete="off" />
        </AdminField>
        <AdminField label="Role" required error={errors.role} hint={account?.isSelf ? 'You cannot change your own role.' : undefined}>
          <AdminSelect value={form.role} onChange={(e) => set({ role: e.target.value })} disabled={account?.isSelf} placeholder="Select a role" aria-invalid={Boolean(errors.role)} className="w-full">
            {roles.filter((r) => r.canAssign || r.id === account?.role).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </AdminSelect>
        </AdminField>
      </form>
    </Modal>
  );
}

function RoleForm({ role, grantable, onClose, onSaved }) {
  const [form, setForm] = useState({ name: role?.name || '', description: role?.description || '', permissions: role?.permissions || [] });
  const [busy, setBusy] = useState(false);

  const toggle = (permission) =>
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission) ? prev.permissions.filter((p) => p !== permission) : [...prev.permissions, permission],
    }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Role name must be at least 2 characters.');
    if (!form.permissions.length) return toast.error('Select at least one permission.');

    setBusy(true);
    try {
      const { data } = role ? await axios.put(`/api/admin/accounts/roles/${role.id}`, form) : await axios.post('/api/admin/accounts/roles', form);
      toast.success(role ? 'Role updated.' : 'Role created.');
      onSaved(data);
    } catch (err) {
      toast.error(messageOf(err, 'Failed to save role.'));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={role ? 'Edit role' : 'Create role'} footer={<SubmitFooter busy={busy} formId="role-form" onCancel={onClose} label={role ? 'Save changes' : 'Create role'} />}>
      <form id="role-form" onSubmit={submit} className="space-y-5" noValidate>
        <AdminField label="Role name" required>
          <AdminInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} disabled={Boolean(role)} maxLength={50} placeholder="e.g. Marketing Team" />
        </AdminField>
        <AdminField label="Description">
          <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} maxLength={200} />
        </AdminField>
        {PERMISSION_GROUPS.map((group) => (
          <fieldset key={group.group}>
            <legend className="mb-2 text-xs font-semibold text-ink/55">{group.group}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {group.items.map((item) => {
                const allowed = grantable.includes(item);
                return (
                  <label key={item} className={`flex items-center gap-2 text-[13px] ${allowed ? 'cursor-pointer' : 'cursor-not-allowed text-ink/35'}`} title={allowed ? undefined : 'You do not have this access yourself.'}>
                    <input type="checkbox" checked={form.permissions.includes(item)} onChange={() => toggle(item)} disabled={!allowed} className="accent-black" />
                    {item}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </form>
    </Modal>
  );
}

export default function AdminAccountsPage() {
  const { confirmDelete, confirmAction, ConfirmModal } = useConfirm();
  const [tab, setTab] = useState('accounts');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [roles, setRoles] = useState([]);
  const [grantable, setGrantable] = useState([]);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [accountForm, setAccountForm] = useState(null); // { account } while open
  const [roleForm, setRoleForm] = useState(null); // { role } while open

  const load = useCallback(async () => {
    try {
      const [roleRes, accountRes] = await Promise.all([axios.get('/api/admin/accounts/roles'), axios.get('/api/admin/accounts/users')]);
      setRoles(roleRes.data.roles);
      setGrantable(roleRes.data.grantable);
      setAccounts(accountRes.data);
      setLoadError('');
    } catch (err) {
      setLoadError(messageOf(err, 'Failed to load accounts and roles.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const query = search.trim().toLowerCase();
  const visible = accounts.filter((a) => a.name.toLowerCase().includes(query) || a.email.toLowerCase().includes(query));

  /** Runs one row action with a spinner, then reloads so counts stay right. */
  const run = async (id, request, success, failure) => {
    setBusyId(id);
    try {
      await request();
      toast.success(success);
      await load();
    } catch (err) {
      toast.error(messageOf(err, failure));
    } finally {
      setBusyId(null);
    }
  };

  const toggleLock = (a) => {
    const locking = a.status !== 'Locked';
    confirmAction({
      title: locking ? 'Lock account?' : 'Unlock account?',
      message: locking ? `${a.name} will lose admin access immediately.` : `${a.name} will be able to sign in again.`,
      confirmText: locking ? 'Lock' : 'Unlock',
      onConfirm: () =>
        run(a.id, () => axios.put(`/api/admin/accounts/users/${a.id}`, { status: locking ? 'Locked' : 'Active' }), locking ? 'Account locked.' : 'Account unlocked.', 'Failed to update the account.'),
    });
  };

  const sendLink = (a) =>
    confirmAction({
      title: 'Send password link?',
      message: `A one-time link to choose a new password will be emailed to ${a.email}. It expires in 24 hours.`,
      confirmText: 'Send link',
      onConfirm: () => run(a.id, () => axios.post(`/api/admin/accounts/users/${a.id}/invite`), `Link sent to ${a.email}.`, 'Failed to send the link.'),
    });

  const deleteAccount = (a) =>
    confirmDelete(
      () => run(a.id, () => axios.delete(`/api/admin/accounts/users/${a.id}`), 'Account deleted.', 'Failed to delete the account.'),
      `${a.name} (${a.email}) will be permanently removed.`
    );

  const deleteRole = (r) =>
    confirmDelete(
      () => run(r.id, () => axios.delete(`/api/admin/accounts/roles/${r.id}`), 'Role deleted.', 'Failed to delete the role.'),
      `The role "${r.name}" will be permanently removed.`
    );

  const saved = () => {
    setAccountForm(null);
    setRoleForm(null);
    load();
  };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-5xl space-y-6">
        <AdminPageHeader title="Admin Accounts & Roles" subtitle={`${accounts.length} accounts, ${roles.length} roles`} />

        {loadError && (
          <AdminCard className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-danger" role="alert">{loadError}</p>
            <AdminBtn variant="ghost" onClick={load}>Try again</AdminBtn>
          </AdminCard>
        )}

        <div role="tablist" className="flex gap-1 border-b border-ink/10">
          {['accounts', 'roles'].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`relative h-11 px-4 text-sm font-semibold capitalize transition-colors ${tab === t ? 'text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-signal' : 'text-ink/55 hover:text-ink'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'accounts' && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1"><AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" /></div>
              <AdminBtn onClick={() => setAccountForm({ account: null })}><Plus size={14} aria-hidden="true" /> Add admin account</AdminBtn>
            </div>

            {visible.length === 0 ? <EmptyState message="No admin accounts found." /> : (
              <AdminTable headers={['Name', 'Email', 'Role', 'Last login', 'Status', 'Actions']}>
                {visible.map((a) => (
                  <tr key={a.id}>
                    <Td className="font-semibold">{a.name}{a.isSelf && <span className="ml-2 text-xs font-normal text-ink/45">(you)</span>}</Td>
                    <Td className="text-ink/65">{a.email}</Td>
                    <Td>{a.roleName}</Td>
                    <Td className="whitespace-nowrap text-ink/55">{a.lastLogin ? formatDateTime(a.lastLogin) : 'Never'}</Td>
                    <Td><StatusBadge status={a.status} /></Td>
                    <Td>
                      {busyId === a.id ? (
                        <span role="status" aria-label="Working" className="flex h-9 items-center"><Spinner size={15} /></span>
                      ) : (
                        <div className="flex items-center">
                          <IconButton label={`Edit ${a.name}`} icon={Pencil} disabled={!a.canManage && !a.isSelf} onClick={() => setAccountForm({ account: a })} />
                          <IconButton label={`Send password link to ${a.name}`} icon={KeyRound} disabled={(!a.canManage && !a.isSelf) || a.status === 'Locked'} onClick={() => sendLink(a)} />
                          <IconButton label={`${a.status === 'Locked' ? 'Unlock' : 'Lock'} ${a.name}`} icon={a.status === 'Locked' ? Unlock : Lock} disabled={!a.canManage || a.isSelf} onClick={() => toggleLock(a)} />
                          <IconButton label={`Delete ${a.name}`} icon={Trash2} danger disabled={!a.canManage || a.isSelf} onClick={() => deleteAccount(a)} />
                        </div>
                      )}
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </div>
        )}

        {tab === 'roles' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink/55">Built-in roles cannot be changed. Create a custom role for different access.</p>
              <AdminBtn onClick={() => setRoleForm({ role: null })}><Plus size={14} aria-hidden="true" /> Create role</AdminBtn>
            </div>
            {roles.map((r) => (
              <AdminCard key={r.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                      {r.name}
                      {r.isSystemRole && <span className="badge gap-1 bg-mist text-ink/70"><ShieldAlert size={11} aria-hidden="true" /> Built-in</span>}
                    </p>
                    {r.description && <p className="mt-1 text-[13px] text-ink/60">{r.description}</p>}
                    <p className="mt-1 text-xs text-ink/45">{r.accountCount} account(s)</p>
                  </div>
                  {!r.isSystemRole && (
                    <div className="flex shrink-0">
                      <IconButton label={`Edit role ${r.name}`} icon={Pencil} disabled={!r.canEdit} onClick={() => setRoleForm({ role: r })} />
                      <IconButton label={`Delete role ${r.name}`} icon={Trash2} danger disabled={!r.canEdit || busyId === r.id} onClick={() => deleteRole(r)} />
                    </div>
                  )}
                </div>
                <ul className="mt-3 flex flex-wrap gap-1.5 border-t border-ink/10 pt-3">
                  {r.permissions.map((p) => <li key={p} className="rounded-full border border-ink/15 px-2.5 py-0.5 text-xs text-ink/70">{p}</li>)}
                </ul>
              </AdminCard>
            ))}
          </div>
        )}

        {accountForm && <AccountForm account={accountForm.account} roles={roles} onClose={() => setAccountForm(null)} onSaved={saved} />}
        {roleForm && <RoleForm role={roleForm.role} grantable={grantable} onClose={() => setRoleForm(null)} onSaved={saved} />}
        <ConfirmModal />
      </div>
    </>
  );
}

AdminAccountsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
