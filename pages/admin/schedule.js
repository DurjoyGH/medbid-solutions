import { useState, useEffect } from 'react';
import { AdminPageHeader, AdminCard, AdminBtn, AdminField,
  AdminInput, AdminTextarea, SectionTitle, StatusBadge,
  AdminTable, Td, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCalendar, FiClock } from "react-icons/fi";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";

const emptyForm = { 
  name: "", 
  category: "", 
  collection: "", 
  launchDate: "", 
  launchTime: "10:00", 
  status: "Scheduled", 
  productStatus: "Coming Soon", // The status to apply to linked products
  products: [], 
  notes: "" 
};

export default function SchedulePage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [isLoading, setIsLoading] = useState(true);
  const [scheduled, setScheduled] = useState([]); // Removed mock data
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  
  useEffect(() => {
    Promise.all([
      fetch("/api/admin/categories").then((r) => r.json()).then(setCategories),
      fetch("/api/admin/collections").then((r) => r.json()).then(setCollections),
      fetch("/api/admin/products").then((r) => r.json()).then(setAllProducts),
      fetch("/api/admin/schedule").then((r) => r.json()).then(setScheduled)
    ]).finally(() => setIsLoading(false));
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [productSearch, setProductSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (s) => { setForm({ ...s, products: [...s.products] }); setEditingId(s.id); setShowForm(true); };


  const addProduct = (productId) => {
    if (form.products.includes(productId)) return;
    setForm((f) => ({ ...f, products: [...f.products, productId] }));
    setProductSearch("");
  };

  const handleSave = async () => {
    if (!form.name || !form.category) {
      return toast.error("Name and Category are required.");
    }
    if (form.productStatus === "Coming Soon" && (!form.launchDate || !form.launchTime)) {
      return toast.error("Date and Time are required for Coming Soon.");
    }

    setIsSaving(true);
    try {
      const res = await fetch(editingId ? `/api/admin/schedule/${editingId}` : "/api/admin/schedule", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) throw new Error("Failed to save");
      const data = await res.json();

      if (editingId) {
        setScheduled((prev) => prev.map((s) => s.id === editingId ? data : s));
        toast.success("Schedule updated.");
      } else {
        setScheduled((prev) => [data, ...prev]);
        toast.success("Launch scheduled.");
      }
      setShowForm(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        const res = await fetch(`/api/admin/schedule/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");
        setScheduled((prev) => prev.filter((s) => s.id !== id));
        toast.success("Schedule deleted.");
      } catch (err) {
        toast.error(err.message);
      }
    });
  };

  const getDaysUntil = (dateStr, productStatus) => {
    if (productStatus === "Sold Out") return "Immediate";
    if (!dateStr) return "";
    const diff = new Date(dateStr) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return "Past";
    if (days === 0) return "Today";
    return `${days}d away`;
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-6xl space-y-6">
          <AdminPageHeader
            title="Schedule & Status"
            subtitle="Plan product launches and manage availability"
            action={<AdminBtn onClick={openNew}><FiPlus size={13} /> Schedule Launch</AdminBtn>}
          />

          <AdminCard>
            <SectionTitle>Product Status Reference</SectionTitle>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { value: "Active", label: "Active — in stock" },
                { value: "Coming Soon", label: "Coming Soon — visible but not purchasable" },
                { value: "Sold Out", label: "Sold Out — visible, purchase blocked" },
                { value: "Draft", label: "Draft — hidden from site" },
              ].map((s) => (
                <div key={s.value} className="border border-[#4A1D11]/12 p-3">
                  <StatusBadge status={s.value} />
                  <p className="mt-2 text-[11px] text-[#4A1D11]/60">{s.label}</p>
                </div>
              ))}
            </div>
          </AdminCard>

          {/* Scheduled launches timeline */}
          <div className="space-y-4">
            {scheduled.length === 0 && <EmptyState message="No scheduled launches." />}
            {scheduled.map((s) => (
              <AdminCard key={s.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Date badge */}
                    <div className="flex-shrink-0 w-14 border border-[#4A1D11]/15 text-center p-2">
                      {s.productStatus === "Sold Out" ? (
                        <p className="font-['PP_New_Editorial'] text-lg leading-none text-[#4A1D11]">
                          N/A
                        </p>
                      ) : (
                        <>
                          <p className="text-[9px] uppercase tracking-[0.15em] text-[#4A1D11]/50">
                            {new Date(s.launchDate).toLocaleString("en-US", { month: "short" })}
                          </p>
                          <p className="font-['PP_New_Editorial'] text-2xl leading-none text-[#4A1D11]">
                            {new Date(s.launchDate).getDate()}
                          </p>
                          <p className="mt-1 text-[9px] text-[#4A1D11]/40">{s.launchTime}</p>
                        </>
                      )}
                    </div>

                    {/* Info */}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-[#4A1D11]">{s.name}</p>
                        <StatusBadge status={s.productStatus === "Sold Out" ? "Sold Out" : s.status} />
                      </div>
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[#4A1D11]/50 mb-2">
                        {categories.find(c => c._id === s.category)?.name || "No Category"} 
                        {s.collection && ` • ${collections.find(c => c._id === s.collection)?.name}`}
                      </p>
                      {s.products.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {s.products.map((pId) => {
                            const p = allProducts.find(x => x._id === pId);
                            return <span key={pId} className="border border-[#4A1D11]/15 px-2 py-0.5 text-[10px] text-[#4A1D11]/70">{p ? p.name : pId}</span>
                          })}
                        </div>
                      )}
                      {s.notes && <p className="text-[11px] italic text-[#4A1D11]/50">{s.notes}</p>}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="text-[10px] font-medium text-violet-600">{getDaysUntil(s.launchDate, s.productStatus)}</span>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                      <button onClick={() => handleDelete(s.id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              </AdminCard>
            ))}
          </div>

          {/* Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#4A1D11]/30 backdrop-blur-sm p-4 pt-10">
              <div className="w-full max-w-lg bg-white">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">{editingId ? "Edit Schedule" : "Schedule Launch"}</h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>
                <div className="space-y-4 p-6">
                  <AdminField label="Launch Name" required>
                    <AdminInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Autumn Essentials Drop" />
                  </AdminField>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminField label="Collection">
                      <select value={form.collection} onChange={(e) => setForm({ ...form, collection: e.target.value, category: "" })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        <option value="">Select collection</option>
                        {collections.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </AdminField>
                    <AdminField label="Category" required>
                      <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        <option value="">Select category</option>
                        {categories
                          .filter(cat => {
                            if (!form.collection) return true;
                            const selCol = collections.find(c => c._id === form.collection);
                            return selCol?.categories?.some(c => (c._id || c) === cat._id);
                          })
                          .map((c) => <option key={c._id} value={c._id}>{c.name}</option>)
                        }
                      </select>
                    </AdminField>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <AdminField label="Mark Linked Products As">
                      <select value={form.productStatus} onChange={(e) => setForm({ ...form, productStatus: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                        <option value="Coming Soon">Coming Soon</option>
                        <option value="Sold Out">Sold Out</option>
                      </select>
                    </AdminField>
                    {form.productStatus === "Coming Soon" && (
                      <AdminField label="Schedule Status">
                        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none">
                          {["Draft", "Scheduled"].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </AdminField>
                    )}
                  </div>
                  {form.productStatus === "Coming Soon" && (
                    <div className="grid grid-cols-2 gap-4">
                      <AdminField label="Launch Date" required>
                        <AdminInput type="date" value={form.launchDate} onChange={(e) => setForm({ ...form, launchDate: e.target.value })} />
                      </AdminField>
                      <AdminField label="Launch Time" required>
                        <AdminInput type="time" value={form.launchTime} onChange={(e) => setForm({ ...form, launchTime: e.target.value })} />
                      </AdminField>
                    </div>
                  )}

                  <AdminField label="Linked Products">
                    <div className="flex flex-col gap-2 relative">
                      <AdminInput 
                        value={productSearch} 
                        onChange={(e) => setProductSearch(e.target.value)} 
                        placeholder="Search products by name to link..." 
                      />
                      {productSearch && (
                        <div className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto border border-[#4A1D11]/15 bg-white z-10 shadow-lg">
                          {allProducts
                            .filter(p => p.status !== "Active")
                            .filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()))
                            .filter(p => !form.products.includes(p._id))
                            .map(p => (
                              <button 
                                key={p._id}
                                type="button" 
                                className="w-full text-left px-3 py-2 text-[12px] text-[#4A1D11] hover:bg-[#4A1D11]/5 border-b border-[#4A1D11]/5 last:border-0"
                                onClick={() => addProduct(p._id)}
                              >
                                {p.name} <span className="text-[10px] text-[#4A1D11]/50">({p.sku})</span>
                              </button>
                            ))
                          }
                          {allProducts.filter(p => p.status !== "Active" && p.name.toLowerCase().includes(productSearch.toLowerCase()) && !form.products.includes(p._id)).length === 0 && (
                            <div className="px-3 py-2 text-[11px] text-[#4A1D11]/50">No products found.</div>
                          )}
                        </div>
                      )}
                    </div>
                    {form.products.length > 0 && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {form.products.map((pId) => {
                          const p = allProducts.find(x => x._id === pId);
                          return (
                            <div key={pId} className="flex justify-between items-center border border-[#4A1D11]/15 px-3 py-2 text-[11px] text-[#4A1D11] bg-[#4A1D11]/2">
                              <span>{p ? p.name : pId}</span>
                              <button onClick={() => setForm((f) => ({ ...f, products: f.products.filter((x) => x !== pId) }))} className="text-[#4A1D11]/40 hover:text-red-500">
                                <FiX size={12} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </AdminField>

                  <AdminField label="Internal Notes">
                    <AdminTextarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Any notes for the team…" />
                  </AdminField>

                  <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
                    <AdminBtn variant="ghost" onClick={() => setShowForm(false)} disabled={isSaving}>Cancel</AdminBtn>
                    <AdminBtn onClick={handleSave} disabled={isSaving}>
                      {isSaving ? "Saving..." : editingId ? "Save Changes" : "Save"}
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

SchedulePage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
