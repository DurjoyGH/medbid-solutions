import { useState, useEffect } from 'react';
import { AdminPageHeader, AdminCard, AdminBtn, AdminSearch,
  AdminTable, Td, StatusBadge, SectionTitle,
  AdminField, AdminInput, AdminSelect, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { useSession } from "next-auth/react";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiShield } from "react-icons/fi";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";

const ROLES = [
  { value: "super_admin", label: "Super Admin" },
  { value: "editor",      label: "Content Editor" },
  { value: "order_manager",label: "Order Manager" },
  { value: "viewer",      label: "View Only" },
];

const PERMISSIONS = {
  super_admin: [
    "Dashboard", "Analytics", "Categories", "Products", "Bulk Upload", "Schedule & Status",
    "Orders", "Customers", "Discounts & Coupons", "Homepage & Banners", "Manage Archives",
    "Policies & FAQs", "Size Guides", "Admin Accounts", "Settings"
  ],
  editor: [
    "Dashboard", "Analytics", "Categories", "Products", "Homepage & Banners",
    "Policies & FAQs", "Size Guides"
  ],
  order_manager: [
    "Dashboard", "Analytics", "Orders", "Customers", "Schedule & Status"
  ],
  viewer: [
    "Dashboard", "Analytics"
  ],
};

const ALL_PERMISSIONS = PERMISSIONS.super_admin;

const emptyForm = { name: "", email: "", subRole: "editor", status: "Active", password: "" };

export default function AccountsPage() {
  const { data: session } = useSession();
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedAcc, setSelectedAcc] = useState(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/accounts');
      if (res.ok) {
        const data = await res.json();
        setAccounts(data);
      } else {
        toast.error("Failed to load accounts");
      }
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = accounts.filter((a) =>
    (a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase())) &&
    a.email !== session?.user?.email
  );
  
  const myAccount = accounts.find(a => a.email === session?.user?.email);

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (a) => { setForm({ ...a }); setEditingId(a.id); setShowForm(true); };
  
  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        const res = await fetch(`/api/admin/accounts/${id}`, { method: 'DELETE' });
        if (res.ok) {
          setAccounts((prev) => prev.filter((a) => a.id !== id));
          toast.success("Account deleted");
          if (selectedAcc?.id === id) setSelectedAcc(null);
        } else {
          const data = await res.json();
          toast.error(data.message || "Failed to delete account");
        }
      } catch (err) {
        toast.error("An error occurred");
      }
    });
  };

  const handleSave = async () => {
    if (!form.name || !form.email) return toast.error("Name and email are required.");
    
    setIsSaving(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/accounts/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
        if (res.ok) {
          const updated = await res.json();
          setAccounts((prev) => prev.map((a) => a.id === editingId ? updated : a));
          toast.success("Account updated.");
          setShowForm(false);
        } else {
          const data = await res.json();
          toast.error(data.message || "Failed to update account");
        }
      } else {
        const res = await fetch(`/api/admin/accounts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
        if (res.ok) {
          const created = await res.json();
          setAccounts((prev) => [...prev, created]);
          toast.success("Account created and invitation sent.");
          setShowForm(false);
        } else {
          const data = await res.json();
          toast.error(data.message || "Failed to create account");
        }
      }
    } catch (err) {
      toast.error("An error occurred while saving");
    } finally {
      setIsSaving(false);
    }
  };

  const getRoleLabel = (role) => ROLES.find((r) => r.value === role)?.label || role;

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-6xl space-y-6">
          <AdminPageHeader
            title="Admin Accounts"
            subtitle="Manage team members and permissions"
            action={<AdminBtn onClick={openNew}><FiPlus size={13} /> Add Account</AdminBtn>}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Accounts list */}
            <div className="lg:col-span-2 space-y-4">
              {myAccount && (
                <AdminCard className="bg-[#4A1D11]/5 border-[#4A1D11]/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4A1D11] text-[#ECE5DB]">
                        {myAccount.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/50 mb-0.5">Logged In As</p>
                        <p className="font-semibold text-[#4A1D11]">{myAccount.name}</p>
                        <p className="text-[11px] text-[#4A1D11]/60">{myAccount.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-medium text-[#4A1D11]">{getRoleLabel(myAccount.subRole)}</p>
                      <p className="text-[10px] text-[#4A1D11]/50">Last Login: {myAccount.lastLogin}</p>
                    </div>
                  </div>
                </AdminCard>
              )}

              <AdminCard className="py-3">
                <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search team members..." />
              </AdminCard>

              <AdminCard className="p-0">
                {filtered.length === 0 ? (
                  <EmptyState message="No admin accounts found." />
                ) : (
                  <AdminTable headers={["Admin", "Role", "Last Login", "Status", ""]}>
                    {filtered.map((a) => (
                      <tr
                        key={a.id}
                        className={`hover:bg-[#4A1D11]/2 cursor-pointer transition ${selectedAcc?.id === a.id ? "bg-[#4A1D11]/5" : ""}`}
                        onClick={() => setSelectedAcc(a)}
                      >
                        <Td>
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A1D11] text-[11px] text-[#ECE5DB]">
                              {a.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-[#4A1D11]">{a.name}</p>
                              <p className="text-[10px] text-[#4A1D11]/50">{a.email}</p>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          <span className="flex items-center gap-1.5 text-[#4A1D11]/70">
                            <FiShield size={11} />
                            {getRoleLabel(a.subRole)}
                          </span>
                        </Td>
                        <Td><span className="text-[#4A1D11]/60">{a.lastLogin}</span></Td>
                        <Td><StatusBadge status={a.status} /></Td>
                        <Td>
                          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <button onClick={() => openEdit(a)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                            <button onClick={() => handleDelete(a.id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </AdminTable>
                )}
              </AdminCard>
            </div>

            {/* Permission panel */}
            <div>
              <AdminCard>
                {selectedAcc ? (
                  <>
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4A1D11] text-[#ECE5DB]">
                        {selectedAcc.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-[#4A1D11]">{selectedAcc.name}</p>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#4A1D11]/50">{getRoleLabel(selectedAcc.subRole)}</p>
                      </div>
                    </div>
                    <SectionTitle>Access Permissions</SectionTitle>
                    <div className="space-y-1.5">
                      {PERMISSIONS[selectedAcc.subRole]?.map((p) => (
                        <div key={p} className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span className="text-[12px] text-[#4A1D11]/80">{p}</span>
                        </div>
                      ))}
                      {ALL_PERMISSIONS
                        .filter((p) => !PERMISSIONS[selectedAcc.subRole]?.includes(p))
                        .map((p) => (
                          <div key={p} className="flex items-center gap-2 opacity-40">
                            <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                            <span className="text-[12px] text-[#4A1D11]/60 line-through">{p}</span>
                          </div>
                        ))}
                    </div>
                  </>
                ) : (
                  <div className="py-8 text-center">
                    <FiShield size={24} className="mx-auto mb-2 text-[#4A1D11]/20" />
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#4A1D11]/35">Select an account to view permissions</p>
                  </div>
                )}
              </AdminCard>

              {/* Roles reference */}
              <AdminCard className="mt-4">
                <SectionTitle>Role Reference</SectionTitle>
                <div className="space-y-3">
                  {ROLES.map((r) => {
                    const count = accounts.filter(a => a.subRole === r.value).length;
                    return (
                      <div key={r.value} className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-medium text-[#4A1D11]">{r.label}</p>
                          <p className="text-[10px] text-[#4A1D11]/50">{PERMISSIONS[r.value]?.length} modules</p>
                        </div>
                        <div className="text-[10px] font-medium text-[#4A1D11]/70 bg-[#4A1D11]/5 px-2 py-0.5 rounded">
                          {count} {count === 1 ? 'account' : 'accounts'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </AdminCard>
            </div>
          </div>

          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A1D11]/30 backdrop-blur-sm p-4">
              <div className="w-full max-w-md bg-white">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">{editingId ? "Edit Account" : "New Admin Account"}</h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>
                <div className="space-y-4 p-6">
                  <AdminField label="Full Name" required>
                    <AdminInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Tasnim Reza" />
                  </AdminField>
                  <AdminField label="Email Address" required>
                    <AdminInput type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="tasnim@64ateliers.com" />
                  </AdminField>
                  {!editingId && (
                    <AdminField label="Temporary Password">
                      <AdminInput type="password" value={form.password || ""} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Leave empty to auto-generate" />
                    </AdminField>
                  )}
                  <AdminField label="Role">
                    <select
                      value={form.subRole}
                      onChange={(e) => setForm({ ...form, subRole: e.target.value })}
                      className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                    >
                      {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                  </AdminField>
                  <AdminField label="Status">
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                    >
                      {["Active", "Inactive"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </AdminField>

                  {/* Permission preview */}
                  <div className="border border-[#4A1D11]/12 p-3">
                    <p className="mb-2 text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/50">Permissions for {getRoleLabel(form.subRole)}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {PERMISSIONS[form.subRole]?.map((p) => (
                        <span key={p} className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em]">{p}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
                    <AdminBtn variant="ghost" onClick={() => setShowForm(false)} disabled={isSaving}>Cancel</AdminBtn>
                    <AdminBtn onClick={handleSave} disabled={isSaving}>
                      {isSaving ? "Saving..." : (editingId ? "Save Changes" : "Create Account")}
                    </AdminBtn>
                  </div>
                </div>
              </div>
            </div>
          )}
          <ConfirmModal />
        </div>
      
  );
}


import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

AccountsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
