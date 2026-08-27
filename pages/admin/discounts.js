import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, AdminBtn, AdminSearch,
  AdminTable, Td, StatusBadge, SectionTitle,
  AdminField, AdminInput, AdminTextarea, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiTag, FiPercent } from "react-icons/fi";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";

const empty = { code: "", type: "Percentage", value: "", minOrder: "", usageLimit: "", expiry: "", description: "", status: "Active" };

export default function DiscountsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [discounts, setDiscounts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/coupons")
      .then(res => res.json())
      .then(setDiscounts)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = discounts.filter((d) =>
    d.code.toLowerCase().includes(search.toLowerCase()) || d.description.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => { setForm(empty); setEditingId(null); setShowForm(true); };
  const openEdit = (d) => { setForm({ ...d, value: String(d.value), minOrder: String(d.minOrder), usageLimit: String(d.usageLimit) }); setEditingId(d._id); setShowForm(true); };
  
  const handleDelete = (id) => { 
    confirmDelete(async () => {
      const toastId = toast.loading("Deleting coupon...");
      try {
        const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete coupon");
        setDiscounts((prev) => prev.filter((d) => d._id !== id));
        toast.success("Coupon deleted.", { id: toastId });
      } catch (err) {
        toast.error(err.message, { id: toastId });
      }
    });
  };

  const handleSave = async () => {
    if (!form.code || !form.value) return toast.error("Code and value are required.");
    const toastId = toast.loading("Saving coupon...");
    
    const payload = {
      ...form,
      value: Number(form.value),
      minOrder: Number(form.minOrder) || 0,
      usageLimit: Number(form.usageLimit) || 0,
    };

    try {
      const res = await fetch(editingId ? `/api/admin/coupons/${editingId}` : "/api/admin/coupons", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save coupon");

      if (editingId) {
        setDiscounts(prev => prev.map(d => d._id === editingId ? data : d));
      } else {
        setDiscounts(prev => [data, ...prev]);
      }
      setShowForm(false);
      toast.success("Coupon saved successfully.", { id: toastId });
    } catch (err) {
      toast.error(err.message, { id: toastId });
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-6xl space-y-6">
          <AdminPageHeader
            title="Discounts & Coupons"
            subtitle={`${discounts.filter((d) => d.status === "Active").length} active coupons`}
            action={<AdminBtn onClick={openNew}><FiPlus size={13} /> Create Coupon</AdminBtn>}
          />

          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: "Active",   value: discounts.filter((d) => d.status === "Active").length,  color: "text-emerald-600" },
              { label: "Expired",  value: discounts.filter((d) => d.status === "Expired").length, color: "text-red-500" },
              { label: "Inactive", value: discounts.filter((d) => d.status === "Inactive").length,color: "text-gray-400" },
              { label: "Total Used",value: discounts.reduce((a, d) => a + d.used, 0),              color: "text-[#4A1D11]" },
            ].map((s) => (
              <AdminCard key={s.label} className="text-center py-4">
                <p className={`font-['PP_New_Editorial'] text-2xl ${s.color}`}>{s.value}</p>
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#4A1D11]/50">{s.label}</p>
              </AdminCard>
            ))}
          </div>

          <AdminCard className="py-3">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search coupons…" />
          </AdminCard>

          <AdminCard className="p-0">
            {filtered.length === 0 ? (
              <EmptyState message="No coupons found." />
            ) : (
              <AdminTable headers={["Code", "Type", "Value", "Min. Order", "Used / Limit", "Expiry", "Status", ""]}>
                {filtered.map((d) => (
                  <tr key={d._id} className="hover:bg-[#4A1D11]/2">
                    <Td>
                      <div className="flex items-center gap-2">
                        <FiTag size={12} className="text-[#4A1D11]/40" />
                        <span className="font-mono font-bold text-[#4A1D11] tracking-widest">{d.code}</span>
                      </div>
                    </Td>
                    <Td>{d.type}</Td>
                    <Td>
                      {d.type === "Percentage" ? (
                        <span className="flex items-center gap-0.5"><FiPercent size={11} />{d.value}%</span>
                      ) : (
                        <span>৳{d.value}</span>
                      )}
                    </Td>
                    <Td>{d.minOrder > 0 ? `৳${d.minOrder.toLocaleString()}` : "None"}</Td>
                    <Td>
                      <div className="flex items-center gap-1">
                        <span className="text-[#4A1D11]">{d.used}</span>
                        <span className="text-[#4A1D11]/40">/</span>
                        <span className="text-[#4A1D11]/60">{d.usageLimit || "∞"}</span>
                      </div>
                      {d.usageLimit > 0 && (
                        <div className="mt-1 h-1 w-24 bg-[#4A1D11]/10">
                          <div
                            className="h-full bg-[#4A1D11]/40"
                            style={{ width: `${Math.min((d.used / d.usageLimit) * 100, 100)}%` }}
                          />
                        </div>
                      )}
                    </Td>
                    <Td><span className="text-[#4A1D11]/60">{d.expiry || "Never"}</span></Td>
                    <Td><StatusBadge status={d.status} /></Td>
                    <Td>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(d)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                        <button onClick={() => handleDelete(d._id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </AdminCard>

          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A1D11]/30 backdrop-blur-sm p-4">
              <div className="w-full max-w-md bg-white">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">
                    {editingId ? "Edit Coupon" : "Create Coupon"}
                  </h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>
                <div className="space-y-4 p-6">
                  <AdminField label="Coupon Code" required>
                    <AdminInput value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. LAUNCH20" />
                  </AdminField>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminField label="Discount Type">
                      <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        <option>Percentage</option>
                        <option>Fixed</option>
                      </select>
                    </AdminField>
                    <AdminField label={form.type === "Percentage" ? "Value (%)" : "Value (৳)"} required>
                      <AdminInput type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 20" />
                    </AdminField>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminField label="Min. Order (৳)">
                      <AdminInput type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="0" />
                    </AdminField>
                    <AdminField label="Usage Limit">
                      <AdminInput type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="100" />
                    </AdminField>
                  </div>
                  <AdminField label="Expiry Date">
                    <AdminInput type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
                  </AdminField>
                  <AdminField label="Description">
                    <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Internal note…" />
                  </AdminField>
                  <AdminField label="Status">
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                      {["Active", "Inactive"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </AdminField>
                  <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
                    <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                    <AdminBtn onClick={handleSave}>{editingId ? "Save Changes" : "Create Coupon"}</AdminBtn>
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

DiscountsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
