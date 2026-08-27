import { useState, useEffect } from "react";
import { toast } from "sonner";
import useConfirm from "@/hooks/useConfirm";
import { AdminPageHeader, AdminCard, AdminBtn, AdminSearch,
  AdminTable, Td, StatusBadge, SectionTitle,
  AdminField, AdminInput, AdminTextarea, EmptyState, AdminLoading } from "@/components/admin/AdminShared";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiMenu } from "react-icons/fi";

const initialCategories = [
  { id: 1, name: "Topwear", slug: "topwear", productCount: 0, status: "Active", description: "" },
  { id: 2, name: "Bottomwear", slug: "bottomwear", productCount: 0, status: "Active", description: "" },
  { id: 3, name: "Outer Layers", slug: "outer-layers", productCount: 0, status: "Active", description: "" },
];

const initialCollections = [
  { id: 1, name: "SS26 Collection", slug: "ss26", productCount: 24, status: "Published", season: "Spring/Summer 2026" },
  { id: 2, name: "Core Essentials", slug: "essentials", productCount: 18, status: "Published", season: "Evergreen" },
  { id: 3, name: "Autumn Archive", slug: "autumn-archive", productCount: 12, status: "Published", season: "Autumn/Winter 2025" },
  { id: 4, name: "Limited Drop", slug: "limited", productCount: 4, status: "Scheduled", season: "AW26 Capsule" },
  { id: 5, name: "Resort Edit", slug: "resort", productCount: 0, status: "Draft", season: "Resort 2027" },
];

const emptyCategory = { name: "", slug: "", description: "", status: "Active", order: 0 };
const emptyCollection = { name: "", slug: "", categories: [], season: "", description: "", status: "Draft", order: 0 };

export default function CategoriesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState("categories");
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [draggedItem, setDraggedItem] = useState(null);
  

  const isCat = tab === "categories";
  const list = isCat ? categories : collections;
  const filtered = list.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));

  const openNew = () => {
    setForm(isCat ? emptyCategory : emptyCollection);
    setEditingId(null);
    setShowForm(true);
  };

  const handleDragStart = (e, item) => {
    e.dataTransfer.effectAllowed = "move";
    setDraggedItem(item);
  };

  const handleDragOver = (e, targetItem) => {
    e.preventDefault();
    if (!draggedItem || draggedItem._id === targetItem._id) return;
    
    const list = isCat ? categories : collections;
    const setList = isCat ? setCategories : setCollections;

    const newArray = [...list];
    const draggedIdx = newArray.findIndex(i => i._id === draggedItem._id);
    const targetIdx = newArray.findIndex(i => i._id === targetItem._id);
    
    newArray.splice(draggedIdx, 1);
    newArray.splice(targetIdx, 0, draggedItem);
    setList(newArray);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setDraggedItem(null);
    const list = isCat ? categories : collections;
    
    // Call API to save new order
    const orderedIds = list.map(item => item._id);
    const endpoint = isCat ? "/api/admin/categories/reorder" : "/api/admin/collections/reorder";
    try {
      await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds })
      });
      // toast.success("Order updated!");
    } catch (err) {
      toast.error("Failed to save new order");
    }
  };

  const openEdit = (item) => {
  setForm({ ...item, categories: item.categories?.map(c => c._id || c) || [] });
  setEditingId(item._id);
  setShowForm(true);
};

  const handleDelete = (id) => {
    confirmDelete(async () => {
      const endpoint = isCat ? "/api/admin/categories" : "/api/admin/collections";
      const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) return toast.error(data.error || "Delete failed.");
      toast.success(`${isCat ? "Category" : "Collection"} deleted.`);
      if (isCat) setCategories((prev) => prev.filter((c) => c._id !== id));
      else setCollections((prev) => prev.filter((c) => c._id !== id));
    });
  };

  const autoSlug = (name) => name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const handleSave = async () => {
  if (!form.name) return alert("Name is required.");
  if (!isCat && (!form.categories || form.categories.length === 0)) return alert("At least one category is required.");

  const endpoint = isCat ? "/api/admin/categories" : "/api/admin/collections";
  try {
    const res = await fetch(editingId ? `${endpoint}/${editingId}` : endpoint, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Save failed.");

    if (isCat) setCategories((prev) => editingId ? prev.map((c) => c._id === editingId ? data : c) : [data, ...prev]);
    else setCollections((prev) => editingId ? prev.map((c) => c._id === editingId ? data : c) : [data, ...prev]);
    setShowForm(false);
    toast.success(`${isCat ? "Category" : "Collection"} ${editingId ? "updated" : "created"} successfully.`);
  } catch (err) {
    alert(err.message);
  }
};

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/categories").then((r) => r.json()).then(setCategories),
      fetch("/api/admin/collections").then((r) => r.json()).then(setCollections)
    ]).finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-5xl space-y-6">
          <AdminPageHeader
            title="Categories & Collections"
            subtitle="Organise your product catalogue"
            action={
              <AdminBtn onClick={openNew}>
                <FiPlus size={13} /> {isCat ? "Add Category" : "Add Collection"}
              </AdminBtn>
            }
          />

          {/* Tab switcher */}
          <div className="flex border-b border-[#4A1D11]/15">
            {["categories", "collections"].map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setSearch(""); }}
                className={`px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] transition ${tab === t
                    ? "border-b-2 border-[#4A1D11] text-[#4A1D11] font-semibold"
                    : "text-[#4A1D11]/50 hover:text-[#4A1D11]"
                  }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Search */}
          <AdminCard className="py-3">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${tab}…`} />
          </AdminCard>

          {/* Table */}
          <AdminCard className="p-0">
            {filtered.length === 0 ? (
              <EmptyState message={`No ${tab} found.`} />
            ) : isCat ? (
              <AdminTable headers={["", "Name", "Slug", "Description", "Products", "Status", ""]}>
                {filtered.map((c) => (
                  <tr 
                    key={c._id} 
                    className="hover:bg-[#4A1D11]/2 transition-colors duration-150"
                    draggable={!search}
                    onDragStart={(e) => handleDragStart(e, c)}
                    onDragOver={(e) => handleDragOver(e, c)}
                    onDrop={handleDrop}
                  >
                    <Td>
                      <button className={`text-[#4A1D11]/30 hover:text-[#4A1D11] ${search ? 'cursor-not-allowed opacity-50' : 'cursor-grab active:cursor-grabbing'}`} disabled={!!search}>
                        <FiMenu size={16} />
                      </button>
                    </Td>
                    <Td><span className="font-medium text-[#4A1D11]">{c.name}</span></Td>
                    <Td><span className="font-mono text-[11px] text-[#4A1D11]/50">/{c.slug}</span></Td>
                    <Td><span className="text-[#4A1D11]/60 line-clamp-1">{c.description}</span></Td>
                    <Td>{c.productCount}</Td>
                    <Td><StatusBadge status={c.status} /></Td>
                    <Td>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(c)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiEdit2 size={14} /></button>
                        <button onClick={() => handleDelete(c._id)} className="text-[#4A1D11]/50 hover:text-red-600"><FiTrash2 size={14} /></button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            ) : (
              <AdminTable headers={["", "Collection", "Season", "Products", "Status", ""]}>
                {filtered.map((c) => (
                  <tr 
                    key={c._id} 
                    className="hover:bg-[#4A1D11]/2 transition-colors duration-150"
                    draggable={!search}
                    onDragStart={(e) => handleDragStart(e, c)}
                    onDragOver={(e) => handleDragOver(e, c)}
                    onDrop={handleDrop}
                  >
                    <Td>
                      <button className={`text-[#4A1D11]/30 hover:text-[#4A1D11] ${search ? 'cursor-not-allowed opacity-50' : 'cursor-grab active:cursor-grabbing'}`} disabled={!!search}>
                        <FiMenu size={16} />
                      </button>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#4A1D11]">{c.name}</span>
                      </div>
                    </Td>
                    <Td><span className="text-[#4A1D11]/60">{c.season}</span></Td>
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

          {/* Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A1D11]/30 backdrop-blur-sm p-4">
              <div className="w-full max-w-md bg-white">
                <div className="flex items-center justify-between border-b border-[#4A1D11]/15 px-6 py-4">
                  <h3 className="text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]">
                    {editingId ? `Edit ${isCat ? "Category" : "Collection"}` : `New ${isCat ? "Category" : "Collection"}`}
                  </h3>
                  <button onClick={() => setShowForm(false)} className="text-[#4A1D11]/50 hover:text-[#4A1D11]"><FiX size={18} /></button>
                </div>
                <div className="space-y-4 p-6">
                  <AdminField label="Name" required>
                    <AdminInput
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value, slug: autoSlug(e.target.value) })}
                      placeholder="e.g. Ready-to-Wear"
                    />
                  </AdminField>
                  <AdminField label="Auto-generated Slug">
                    <div className="bg-[#ECE5DB]/30 border border-[#4A1D11]/10 px-3 py-2 text-[13px] text-[#4A1D11]/60 font-mono">
                      {form.slug || "auto-generated-slug"}
                    </div>
                  </AdminField>
                  {!isCat && (
                    <AdminField label="Categories" required>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((c) => (
                          <button
                            key={c._id}
                            type="button"
                            onClick={() => {
                              setForm((prev) => {
                                const curr = prev.categories || [];
                                if (curr.includes(c._id)) return { ...prev, categories: curr.filter(id => id !== c._id) };
                                return { ...prev, categories: [...curr, c._id] };
                              });
                            }}
                            className={`border px-3 py-1 text-[11px] uppercase tracking-[0.1em] transition ${
                              form.categories?.includes(c._id) ? "bg-[#4A1D11] text-white border-[#4A1D11]" : "border-[#4A1D11]/20 text-[#4A1D11]/70 hover:border-[#4A1D11]"
                            }`}
                          >
                            {c.name}
                          </button>
                        ))}
                      </div>
                    </AdminField>
                  )}
                  {!isCat && (
                    <AdminField label="Season">
                      <AdminInput value={form.season || ""} onChange={(e) => setForm({ ...form, season: e.target.value })} placeholder="e.g. Spring/Summer 2026" />
                    </AdminField>
                  )}
                  <AdminField label="Description">
                    <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description…" rows={3} />
                  </AdminField>
                  <div className="grid grid-cols-1 gap-4">
                    <AdminField label="Status">
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                    >
                      {isCat
                        ? ["Active", "Draft", "Inactive"].map((s) => <option key={s}>{s}</option>)
                        : ["Draft", "Scheduled", "Published"].map((s) => <option key={s}>{s}</option>)
                      }
                    </select>
                  </AdminField>
                  </div>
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

CategoriesPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
