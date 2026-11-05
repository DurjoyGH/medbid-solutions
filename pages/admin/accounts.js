// pages/admin/accounts.js
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  AdminField,
  AdminInput,
  AdminTextarea,
  SectionTitle,
  EmptyState,
  AdminLoading
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, Lock, Unlock, ShieldAlert, AlertCircle } from 'lucide-react';
import { PERMISSION_GROUPS } from '@/data/admin/rolesData';
import axios from 'axios';
import useConfirm from '@/hooks/useConfirm';

const emptyAccountForm = { name: '', email: '', role: 'viewer' };
const emptyRoleForm = { name: '', description: '', permissions: [] };

// NOTE (MVP Step 1 — Frontend): Local state only, seeded with the 4 real
// subRole values already wired into middleware.js, plus mock admin
// accounts. Creating a new custom role or account here is a UI preview —
// middleware.js's RBAC check only recognizes super_admin/editor/
// order_manager/viewer today, and account creation doesn't create a real
// User document. lib/email/emails.js already has an unused
// sendAdminInvitationEmail(to, password, role, name) function built for
// exactly this — Step 3 should wire "Create Account" directly to it.
export default function AdminAccountsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [activeTab, setActiveTab] = useState('accounts');
  const [isLoading, setIsLoading] = useState(true);

  const [accounts, setAccounts] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [rRes, uRes] = await Promise.all([
        axios.get('/api/admin/accounts/roles'),
        axios.get('/api/admin/accounts/users')
      ]);
      setRoles(rRes.data);
      setAccounts(uRes.data);
    } catch (err) {
      toast.error('Failed to load accounts and roles.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const [showAccountForm, setShowAccountForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState(null);
  const [accountForm, setAccountForm] = useState(emptyAccountForm);

  const [showRoleForm, setShowRoleForm] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleForm, setRoleForm] = useState(emptyRoleForm);

  const getRole = (id) => roles.find((r) => r.id === id);

  const filteredAccounts = accounts.filter(
    (a) => a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase())
  );

  // ---------------- Accounts ----------------
  const openNewAccount = () => { setAccountForm(emptyAccountForm); setEditingAccountId(null); setShowAccountForm(true); };
  const openEditAccount = (a) => { setAccountForm({ name: a.name, email: a.email, role: a.role }); setEditingAccountId(a.id); setShowAccountForm(true); };

  const handleSaveAccount = async () => {
    if (!accountForm.name.trim() || !accountForm.email.trim()) return toast.error('Name and email are required.');

    const toastId = toast.loading('Saving account...');
    try {
      if (editingAccountId) {
        const res = await axios.put(`/api/admin/accounts/users/${editingAccountId}`, accountForm);
        setAccounts((prev) => prev.map((a) => (a.id === editingAccountId ? res.data : a)));
        toast.success('Account updated successfully.', { id: toastId });
      } else {
        const res = await axios.post('/api/admin/accounts/users', accountForm);
        setAccounts((prev) => [...prev, res.data]);
        toast.success(`Account created — an invitation email was sent to ${res.data.email}.`, { id: toastId });
      }
      setShowAccountForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save account.', { id: toastId });
    }
  };

  const toggleAccountLock = async (a) => {
    const newStatus = a.status === 'Active' ? 'Locked' : 'Active';
    const toastId = toast.loading('Updating account status...');
    try {
      const res = await axios.put(`/api/admin/accounts/users/${a.id}`, { status: newStatus });
      setAccounts((prev) => prev.map((x) => (x.id === a.id ? res.data : x)));
      toast.success(newStatus === 'Locked' ? `${a.name}'s access has been locked.` : `${a.name}'s access has been restored.`, { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update account status.', { id: toastId });
    }
  };

  const handleDeleteAccount = (a) => {
    confirmDelete(async () => {
      const toastId = toast.loading('Deleting account...');
      try {
        await axios.delete(`/api/admin/accounts/users/${a.id}`);
        setAccounts((prev) => prev.filter((x) => x.id !== a.id));
        toast.success('Account removed successfully.', { id: toastId });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete account.', { id: toastId });
      }
    });
  };

  // ---------------- Roles ----------------
  const openNewRole = () => { setRoleForm(emptyRoleForm); setEditingRoleId(null); setShowRoleForm(true); };
  const openEditRole = (r) => {
    if (r.isSystemRole) {
      toast.error(`"${r.name}" is a core system role and cannot be modified. If you need different permissions, please create a new custom role instead.`);
      return;
    }
    setRoleForm({ name: r.name, description: r.description, permissions: [...r.permissions] });
    setEditingRoleId(r.id);
    setShowRoleForm(true);
  };

  const togglePermission = (perm) => {
    setRoleForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm) ? prev.permissions.filter((p) => p !== perm) : [...prev.permissions, perm],
    }));
  };

  const handleSaveRole = async () => {
    if (!roleForm.name.trim()) return toast.error('Role name is required.');

    const toastId = toast.loading('Saving role...');
    try {
      if (editingRoleId) {
        const res = await axios.put(`/api/admin/accounts/roles/${editingRoleId}`, roleForm);
        setRoles((prev) => prev.map((r) => (r.id === editingRoleId ? res.data : r)));
        toast.success('Role updated successfully.', { id: toastId });
      } else {
        const res = await axios.post('/api/admin/accounts/roles', roleForm);
        setRoles((prev) => [...prev, res.data]);
        toast.success('Role created successfully.', { id: toastId });
      }
      setShowRoleForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save role.', { id: toastId });
    }
  };

  const handleDeleteRole = (r) => {
    if (r.isSystemRole) return toast.error(`"${r.name}" is a system role and cannot be deleted.`);
    
    confirmDelete(async () => {
      const toastId = toast.loading('Deleting role...');
      try {
        await axios.delete(`/api/admin/accounts/roles/${r.id}`);
        setRoles((prev) => prev.filter((x) => x.id !== r.id));
        toast.success('Role deleted successfully.', { id: toastId });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete role.', { id: toastId });
      }
    });
  };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-5xl space-y-6">
        <AdminPageHeader title="Admin Accounts & Roles" subtitle={`${accounts.length} admin accounts, ${roles.length} roles`} />

        <div className="flex gap-0 overflow-x-auto border-b border-[#272930]/20">
          {['accounts', 'roles'].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`whitespace-nowrap px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] transition ${
                activeTab === t ? 'border-b border-[#272930]/20 bg-black text-white' : 'text-black/50 hover:bg-black/5 hover:text-black'
              }`}
              style={activeTab === t ? { marginBottom: '-2px' } : {}}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ---------------- Accounts Tab ---------------- */}
        {activeTab === 'accounts' && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1"><AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search accounts…" /></div>
              <AdminBtn onClick={openNewAccount}><Plus size={13} strokeWidth={2} /> Add Admin Account</AdminBtn>
            </div>

            {filteredAccounts.length === 0 ? (
              <EmptyState message="No admin accounts found." />
            ) : (
              <AdminTable headers={['Name', 'Email', 'Role', 'Last Login', 'Status', '']}>
                {filteredAccounts.map((a) => (
                  <tr key={a.id} className="transition hover:bg-black/[0.02]">
                    <Td className="font-bold">{a.name}</Td>
                    <Td className="text-black/60">{a.email}</Td>
                    <Td>{getRole(a.role)?.name || a.role}</Td>
                    <Td className="whitespace-nowrap text-black/50">{a.lastLogin ? new Date(a.lastLogin).toLocaleString() : 'Never'}</Td>
                    <Td><StatusBadge status={a.status} /></Td>
                    <Td>
                      <div className="flex items-center gap-3">
                        <button onClick={() => toggleAccountLock(a)} className="text-black/40 hover:text-black" title={a.status === 'Active' ? 'Lock account' : 'Unlock account'}>
                          {a.status === 'Active' ? <Lock size={14} strokeWidth={1.75} /> : <Unlock size={14} strokeWidth={1.75} />}
                        </button>
                        <button onClick={() => openEditAccount(a)} className="text-black/40 hover:text-black"><Pencil size={13} strokeWidth={1.75} /></button>
                        <button onClick={() => handleDeleteAccount(a)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={13} strokeWidth={1.75} /></button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </div>
        )}

        {/* ---------------- Roles Tab ---------------- */}
        {activeTab === 'roles' && (
          <div className="space-y-5">
            <div className="flex items-start gap-2.5 border-2 border-dashed border-[#272930]/20 bg-white p-4 text-[11px] leading-relaxed text-black/60">
              <AlertCircle size={14} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-[#8A6B00]" />
              <p>
                Roles marked as <strong>System</strong> are core to the platform and cannot be renamed or deleted. 
                If you need a role with different permissions, you can create a custom role and assign it to your staff.
              </p>
            </div>

            <div className="flex justify-end">
              <AdminBtn onClick={openNewRole}><Plus size={13} strokeWidth={2} /> Create Custom Role</AdminBtn>
            </div>

            <div className="space-y-4">
              {roles.map((r) => (
                <AdminCard key={r.id}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-black">{r.name}</p>
                        {r.isSystemRole && (
                          <span className="flex items-center gap-1 border border-black px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-black">
                            <ShieldAlert size={9} strokeWidth={2} /> System
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[12px] text-black/60">{r.description}</p>
                      <p className="mt-1 text-[11px] text-black/40">{accounts.filter((a) => a.role === r.id).length} account(s) using this role</p>
                    </div>
                    <div className="flex flex-wrap flex-shrink-0 items-center gap-3">
                      <button onClick={() => openEditRole(r)} className="text-black/40 hover:text-black"><Pencil size={13} strokeWidth={1.75} /></button>
                      {!r.isSystemRole && (
                        <button onClick={() => handleDeleteRole(r)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={13} strokeWidth={1.75} /></button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#272930]/20/10 pt-3">
                    {r.permissions.map((p) => (
                      <span key={p} className="border border-black/20 px-2 py-0.5 text-[10px] text-black/70">{p}</span>
                    ))}
                  </div>
                </AdminCard>
              ))}
            </div>
          </div>
        )}

        {/* Account Form Modal */}
        {showAccountForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md bg-white border border-[#272930]/20">
              <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">{editingAccountId ? 'Edit Account' : 'Add Admin Account'}</h3>
                <button onClick={() => setShowAccountForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
              </div>
              <div className="space-y-4 p-6">
                <AdminField label="Full Name" required>
                  <AdminInput value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} />
                </AdminField>
                <AdminField label="Email" required>
                  <AdminInput type="email" value={accountForm.email} onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })} disabled={!!editingAccountId} />
                </AdminField>
                <AdminField label="Role">
                  <select value={accountForm.role} onChange={(e) => setAccountForm({ ...accountForm, role: e.target.value })} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none">
                    {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </AdminField>
                {!editingAccountId && (
                  <p className="text-[10px] text-black/40">
                    A temporary password will be generated and emailed to this address (simulated for now).
                  </p>
                )}
                <div className="flex justify-end gap-3 border-t border-[#272930]/20/10 pt-4">
                  <AdminBtn variant="ghost" onClick={() => setShowAccountForm(false)}>Cancel</AdminBtn>
                  <AdminBtn onClick={handleSaveAccount}>{editingAccountId ? 'Save Changes' : 'Create Account'}</AdminBtn>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Role Form Modal */}
        {showRoleForm && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-10">
            <div className="mb-10 w-full max-w-xl bg-white border border-[#272930]/20">
              <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">{editingRoleId ? 'Edit Role' : 'Create Custom Role'}</h3>
                <button onClick={() => setShowRoleForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
              </div>
              <div className="space-y-5 p-6">
                <AdminField label="Role Name" required>
                  <AdminInput value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} placeholder="e.g. Marketing Team" disabled={!!editingRoleId} />
                </AdminField>
                <AdminField label="Description">
                  <AdminTextarea value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} rows={2} />
                </AdminField>

                <div>
                  <SectionTitle>Permissions</SectionTitle>
                  <div className="space-y-4">
                    {PERMISSION_GROUPS.map((g) => (
                      <div key={g.group}>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">{g.group}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {g.items.map((item) => (
                            <label key={item} className="flex cursor-pointer items-center gap-2 text-[12px]">
                              <input type="checkbox" checked={roleForm.permissions.includes(item)} onChange={() => togglePermission(item)} className="accent-black" />
                              {item}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-[#272930]/20/10 pt-4">
                  <AdminBtn variant="ghost" onClick={() => setShowRoleForm(false)}>Cancel</AdminBtn>
                  <AdminBtn onClick={handleSaveRole}>{editingRoleId ? 'Save Changes' : 'Create Role'}</AdminBtn>
                </div>
              </div>
            </div>
          </div>
        )}
        <ConfirmModal />
      </div>
    </>
  );
}

AdminAccountsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
