import { useState } from "react";
import { AdminPageHeader, AdminCard, AdminBtn, AdminSearch,
  AdminTable, Td, StatusBadge, SectionTitle,
  AdminField, AdminInput, AdminTextarea, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiChevronRight } from "react-icons/fi";
import useConfirm from "@/hooks/useConfirm";

// Re-use same component logic from categories.js but dedicated /admin/collections
const initialCollections = [
  { id: 1, name: "SS26 Collection",   slug: "ss26",          productCount: 24, status: "Published", season: "Spring/Summer 2026", description: "Our most ambitious seasonal offering." },
  { id: 2, name: "Core Essentials",   slug: "essentials",    productCount: 18, status: "Published", season: "Evergreen",           description: "Timeless wardrobe foundations." },
  { id: 3, name: "Autumn Archive",    slug: "autumn-archive", productCount: 12, status: "Published", season: "Autumn/Winter 2025", description: "A celebration of craft and texture." },
  { id: 4, name: "Limited Drop",      slug: "limited",       productCount: 4,  status: "Scheduled", season: "AW26 Capsule",        description: "40 pieces. No restock." },
  { id: 5, name: "Resort Edit",       slug: "resort",        productCount: 0,  status: "Draft",     season: "Resort 2027",         description: "Coming next year." },
];

const empty = { name: "", slug: "", season: "", description: "", status: "Draft" };

export default function CollectionsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [isLoading, setIsLoading] = useState(true);
  const [collections, setCollections] = useState(initialCollections);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);

  const filtered = collections.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const openNew = () => { setForm(empty); setEditingId(null); setShowForm(true); };
  const openEdit = (c) => { setForm({ ...c }); setEditingId(c.id); setShowForm(true); };
  const handleDelete = (id) => { confirmDelete(() => setCollections((prev) => prev.filter((c) => c.id !== id))); };
  const autoSlug = (n) => n.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const handleSave = () => {
    if (!form.name) return alert("Name is required.");
    if (editingId) {
      setCollections((prev) => prev.map((c) => c.id === editingId ? { ...form, id: editingId } : c));
    } else {
      setCollections((prev) => [...prev, { ...form, id: Date.now(), productCount: 0 }]);
    }
    setShowForm(false);
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-5xl space-y-6">
          <AdminPageHeader
            title="Collections"
            subtitle={`${collections.length} collections`}
            action={
              <AdminBtn onClick={openNew}><FiPlus size={13} /> Add Collection</AdminBtn>
            }
          />

          <AdminCard className="py-3">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search collections…" />
          </AdminCard>

          <AdminCard className="p-0">
            {filtered.length === 0 ? (
              <EmptyState message="No collections found." />
            ) : (
              <AdminTable headers={["Collection", "Season", "Description", "Products", "Status", ""]}>
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#4A1D11]/2">
                    <Td>
                      <div className="flex items-center gap-2">
                        <FiChevronRight size={12} className="text-[#4A1D11]/30" />
                        <div>
                          <p className="font-medium text-[#4A1D11]">{c.name}</p>
                          <p className="font-mono text-[10px] text-[#4A1D11]/40">/{c.slug}</p>
                        </div>
                      </div>
                    </Td>
                    <Td><span className="text-[#4A1D11]/60">{c.season}</span></Td>
                    <Td><span className="line-clamp-1 text-[#4A1D11]/60">{c.description}</span></Td>
                    <Td>{c.productCount}</Td>
                    <Td><StatusBadge status={c.status} /></Td>
                    <Td>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(c)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                        <button onClick={() => handleDelete(c.id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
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
                    {editingId ? "Edit Collection" : "New Collection"}
                  </h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>
                <div className="space-y-4 p-6">
                  <AdminField label="Collection Name" required>
                    <AdminInput
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value, slug: autoSlug(e.target.value) })}
                      placeholder="e.g. SS26 Collection"
                    />
                  </AdminField>
                  <AdminField label="Auto-generated Slug">
                    <div className="bg-[#ECE5DB]/30 border border-[#4A1D11]/10 px-3 py-2 text-[13px] text-[#4A1D11]/60 font-mono">
                      {form.slug || "auto-generated-slug"}
                    </div>
                  </AdminField>
                  <AdminField label="Season">
                    <AdminInput value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} placeholder="e.g. Spring/Summer 2026" />
                  </AdminField>
                  <AdminField label="Description">
                    <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
                  </AdminField>
                  <AdminField label="Status">
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                    >
                      {["Draft", "Scheduled", "Published"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </AdminField>
                  <div className="flex justify-end gap-3 border-t border-[#4A1D11]/12 pt-4">
                    <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                    <AdminBtn onClick={handleSave}>{editingId ? "Save Changes" : "Create"}</AdminBtn>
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

CollectionsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
