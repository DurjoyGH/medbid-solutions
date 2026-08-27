import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, AdminBtn, AdminField,
  AdminInput, AdminTextarea, SectionTitle, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave } from "react-icons/fi";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";

const CATEGORIES = ["Topwear", "Bottomwear", "Outer Layers"];

const emptyGuide = {
  name: "", category: "", description: "", tips: "",
  headers: ["Size", "Chest (cm)", "Shoulder (cm)", "Length (cm)"],
  rows: [["", "", "", ""]],
};

export default function SizeGuidesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [guides, setGuides] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyGuide);
  const [expandedId, setExpandedId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchGuides();
  }, []);

  const fetchGuides = async () => {
    try {
      const res = await fetch("/api/admin/size-guides");
      const data = await res.json();
      setGuides(data);
      if (data.length > 0) setExpandedId(data[0]._id);
    } catch (error) {
      toast.error("Failed to load size guides.");
    } finally {
      setIsLoading(false);
    }
  };

  const openNew = () => { setForm(emptyGuide); setEditingId(null); setShowForm(true); };
  const openEdit = (g) => { setForm({ ...g, rows: g.rows.map((r) => [...r]), headers: [...g.headers] }); setEditingId(g._id); setShowForm(true); };
  const handleDelete = (id) => { 
    confirmDelete(async () => {
      try {
        const res = await fetch(`/api/admin/size-guides/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");
        setGuides((prev) => prev.filter((g) => g._id !== id));
        toast.success("Size guide deleted.");
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  const addRow = () => setForm((f) => ({ ...f, rows: [...f.rows, f.headers.map(() => "")] }));
  const removeRow = (i) => setForm((f) => ({ ...f, rows: f.rows.filter((_, idx) => idx !== i) }));
  
  const addColumn = () => setForm((f) => ({
    ...f,
    headers: [...f.headers, ""],
    rows: f.rows.map((r) => [...r, ""])
  }));
  
  const removeColumn = (i) => setForm((f) => ({
    ...f,
    headers: f.headers.filter((_, idx) => idx !== i),
    rows: f.rows.map((r) => r.filter((_, idx) => idx !== i))
  }));

  const updateCell = (ri, ci, val) => setForm((f) => ({ ...f, rows: f.rows.map((r, ri2) => ri2 === ri ? r.map((c, ci2) => ci2 === ci ? val : c) : r) }));
  const updateHeader = (ci, val) => setForm((f) => ({ ...f, headers: f.headers.map((h, i) => i === ci ? val : h) }));

  const handleSave = async () => {
    if (!form.name || !form.category) return toast.error("Name and category are required.");
    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `/api/admin/size-guides/${editingId}` : "/api/admin/size-guides";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save size guide");
      }
      
      const savedGuide = await res.json();
      
      if (editingId) {
        setGuides((prev) => prev.map((g) => g._id === editingId ? savedGuide : g));
      } else {
        setGuides((prev) => [savedGuide, ...prev]);
      }
      
      setShowForm(false);
      toast.success("Size guide saved.");
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-5xl space-y-6">
          <AdminPageHeader
            title="Size Guides"
            subtitle="Manage size charts per category"
            action={<AdminBtn onClick={openNew}><FiPlus size={13} /> Add Size Guide</AdminBtn>}
          />

          <div className="space-y-4">
            {isLoading ? (
              <div className="py-10 text-center text-[#4A1D11]/50 text-sm">Loading size guides...</div>
            ) : guides.length === 0 ? (
              <EmptyState message="No size guides yet." />
            ) : (
              guides.map((g) => (
                <AdminCard key={g._id} className="p-0 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4">
                  <button
                    onClick={() => setExpandedId(expandedId === g._id ? null : g._id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <div>
                      <p className="font-medium text-[#4A1D11]">{g.name}</p>
                      <p className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/50">{g.category}</p>
                    </div>
                  </button>
                  <div className="flex items-center gap-3">
                    <button onClick={() => openEdit(g)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                    <button onClick={() => handleDelete(g._id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
                  </div>
                </div>

                {expandedId === g._id && (
                  <div className="border-t border-[#4A1D11]/10 px-5 pb-5 pt-4 space-y-4">
                    {g.description && (
                      <p className="text-[12px] text-[#4A1D11]/70">{g.description}</p>
                    )}

                    {/* Size table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-[#4A1D11]/12">
                            {g.headers.map((h) => (
                              <th key={h} className="px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4A1D11]/50">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#4A1D11]/8">
                          {g.rows.map((row, ri) => (
                            <tr key={ri} className="hover:bg-[#4A1D11]/2">
                              {row.map((cell, ci) => (
                                <td key={ci} className={`px-3 py-2 text-[#4A1D11]/80 ${ci === 0 ? "font-semibold text-[#4A1D11]" : ""}`}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {g.tips && (
                      <div className="border border-amber-200 bg-amber-50 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.15em] text-amber-700 mb-1">Fit Tip</p>
                        <p className="text-[12px] text-amber-800">{g.tips}</p>
                      </div>
                    )}
                  </div>
                )}
              </AdminCard>
              ))
            )}
          </div>

          {/* Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#4A1D11]/30 backdrop-blur-sm p-4 pt-8">
              <div className="w-full max-w-3xl bg-white">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">{editingId ? "Edit Size Guide" : "New Size Guide"}</h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>

                <div className="space-y-5 p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <AdminField label="Guide Name" required>
                      <AdminInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ready-to-Wear Size Guide" />
                    </AdminField>
                    <AdminField label="Category" required>
                      <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        <option value="" disabled>Select category</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </AdminField>
                  </div>
                  <AdminField label="Description">
                    <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Brief description for customers…" />
                  </AdminField>

                  <SectionTitle>Size Table</SectionTitle>

                  <div className="overflow-x-auto pb-4 theme-scrollbar">
                    <div className="min-w-max space-y-2">
                      {/* Column headers */}
                      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${form.headers.length}, minmax(140px, 1fr)) 32px` }}>
                        {form.headers.map((h, ci) => (
                          <div key={ci} className="flex flex-col gap-1">
                            <AdminInput value={h} onChange={(e) => updateHeader(ci, e.target.value)} placeholder={`Column ${ci + 1}`} className="text-[11px]" />
                            {form.headers.length > 1 && (
                              <button onClick={() => removeColumn(ci)} className="text-[10px] text-red-500 hover:underline self-end">
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                        <div />
                      </div>

                      {/* Rows */}
                      <div className="space-y-2">
                        {form.rows.map((row, ri) => (
                          <div key={ri} className="grid gap-2 items-center" style={{ gridTemplateColumns: `repeat(${form.headers.length}, minmax(140px, 1fr)) 32px` }}>
                            {row.map((cell, ci) => (
                              <AdminInput key={ci} value={cell} onChange={(e) => updateCell(ri, ci, e.target.value)} placeholder="—" className="text-[12px]" />
                            ))}
                            <button onClick={() => removeRow(ri)} className="flex items-center justify-center text-[#4A1D11]/40 hover:text-red-500">
                              <FiX size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <AdminBtn variant="ghost" onClick={addRow}><FiPlus size={12} /> Add Row</AdminBtn>
                    <AdminBtn variant="ghost" onClick={addColumn}><FiPlus size={12} /> Add Column</AdminBtn>
                  </div>

                  <AdminField label="Fit Tip">
                    <AdminTextarea value={form.tips} onChange={(e) => setForm({ ...form, tips: e.target.value })} rows={2} placeholder="e.g. Add 2–4 cm for a relaxed fit…" />
                  </AdminField>

                  <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
                    <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                    <AdminBtn onClick={handleSave}><FiSave size={12} /> {editingId ? "Save Changes" : "Create Guide"}</AdminBtn>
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

SizeGuidesPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
