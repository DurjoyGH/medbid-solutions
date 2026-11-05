// pages/admin/categories.js
import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import axios from 'axios';
import useConfirm from '@/hooks/useConfirm';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminSearch, StatusBadge, SectionTitle,
  AdminField, AdminInput, AdminTextarea, EmptyState, AdminLoading,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, GripVertical, ChevronDown, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';

const emptyCategoryForm = { name: '', description: '', status: 'Active' };
const emptySubcategoryForm = { name: '' };

export default function CategoriesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('category');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingSubId, setEditingSubId] = useState(null);
  const [parentForNewSub, setParentForNewSub] = useState(null);
  const [form, setForm] = useState(emptyCategoryForm);
  const [draggedId, setDraggedId] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get('/api/admin/categories');
      setCategories(res.data);
    } catch (err) {
      toast.error('Failed to load categories.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const filtered = categories.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.subcategories.some((s) => s.name.toLowerCase().includes(search.toLowerCase()))
  );

  const toggleExpand = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const openNewCategory = () => { setForm(emptyCategoryForm); setFormMode('category'); setEditingCategoryId(null); setShowForm(true); };
  const openEditCategory = (cat) => { setForm({ name: cat.name, description: cat.description, status: cat.isActive ? 'Active' : 'Inactive' }); setFormMode('category'); setEditingCategoryId(cat._id); setShowForm(true); };

  const handleDeleteCategory = (cat) => {
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/categories/${cat._id}`);
          toast.success('Category deleted.');
          fetchCategories();
        } catch (err) {
          toast.error(err.response?.data?.error || 'Failed to delete category.');
        }
      },
      cat.subcategories.length > 0 || cat.productCount > 0
        ? `"${cat.name}" has ${cat.subcategories.length} subcategories and ${cat.productCount} products. Both must be cleared before it can be deleted.`
        : `Are you sure you want to delete "${cat.name}"?`,
      'Delete Category'
    );
  };

  const openNewSubcategory = (parentId) => { setForm(emptySubcategoryForm); setFormMode('subcategory'); setParentForNewSub(parentId); setEditingSubId(null); setShowForm(true); setExpanded((prev) => ({ ...prev, [parentId]: true })); };
  const openEditSubcategory = (parentId, sub) => { setForm({ name: sub.name }); setFormMode('subcategory'); setParentForNewSub(parentId); setEditingSubId(sub._id); setShowForm(true); };

  const handleDeleteSubcategory = (parentId, sub) => {
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/categories/${sub._id}`);
          toast.success('Subcategory deleted.');
          fetchCategories();
        } catch (err) {
          toast.error(err.response?.data?.error || 'Failed to delete subcategory.');
        }
      },
      sub.productCount > 0
        ? `"${sub.name}" has ${sub.productCount} product(s) assigned. Reassign them before deleting.`
        : `Are you sure you want to delete "${sub.name}"?`,
      'Delete Subcategory'
    );
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Name is required.');
    try {
      if (formMode === 'category') {
        if (editingCategoryId) await axios.put(`/api/admin/categories/${editingCategoryId}`, form);
        else await axios.post('/api/admin/categories', form);
      } else {
        if (editingSubId) await axios.put(`/api/admin/categories/${editingSubId}`, { name: form.name });
        else await axios.post('/api/admin/categories', { name: form.name, parentCategoryId: parentForNewSub });
      }
      setShowForm(false);
      toast.success(`${formMode === 'category' ? 'Category' : 'Subcategory'} saved.`);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save.');
    }
  };

  const handleDrop = async (targetId) => {
    if (!draggedId || draggedId === targetId || search) { setDraggedId(null); return; }
    const reordered = [...categories];
    const from = reordered.findIndex((c) => c._id === draggedId);
    const to = reordered.findIndex((c) => c._id === targetId);
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    setCategories(reordered); // optimistic
    setDraggedId(null);
    try {
      await axios.post('/api/admin/categories/reorder', { orderedIds: reordered.map((c) => c._id) });
    } catch {
      toast.error('Failed to save new order.');
      fetchCategories();
    }
  };

  const moveSubcategory = async (parentId, subId, direction) => {
    const parent = categories.find((c) => c._id === parentId);
    const list = [...parent.subcategories];
    const idx = list.findIndex((s) => s._id === subId);
    const swapWith = direction === 'up' ? idx - 1 : idx + 1;
    if (swapWith < 0 || swapWith >= list.length) return;
    [list[idx], list[swapWith]] = [list[swapWith], list[idx]];

    setCategories((prev) => prev.map((c) => (c._id === parentId ? { ...c, subcategories: list } : c))); // optimistic
    try {
      await axios.post('/api/admin/categories/reorder', { orderedIds: list.map((s) => s._id) });
    } catch {
      toast.error('Failed to save new order.');
      fetchCategories();
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <AdminPageHeader
        title="Categories"
        subtitle={`${categories.length} categories, ${categories.reduce((s, c) => s + c.subcategories.length, 0)} subcategories`}
        action={<AdminBtn onClick={openNewCategory}><Plus size={13} strokeWidth={2} /> Add Category</AdminBtn>}
      />

      <AdminCard className="py-3">
        <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories or subcategories…" />
      </AdminCard>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState message="No categories found." />
        ) : (
          <div className="border border-[#272930]/20">
            <div className="grid grid-cols-[32px_28px_2fr_1.2fr_1fr_100px_110px] items-center gap-2 bg-black px-4 py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white">
              <span /><span /><span>Name</span><span>Slug</span><span>Products</span><span>Status</span><span className="text-right">Actions</span>
            </div>

            {filtered.map((cat) => {
              const isExpanded = expanded[cat._id];
              return (
                <div key={cat._id} className="border-t border-[#272930]/20/10">
                  <div
                    draggable={!search}
                    onDragStart={() => setDraggedId(cat._id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(cat._id)}
                    className="grid grid-cols-[32px_28px_2fr_1.2fr_1fr_100px_110px] items-center gap-2 px-4 py-3 transition hover:bg-black/[0.02]"
                  >
                    <button className={`text-black/30 hover:text-black ${search ? 'cursor-not-allowed opacity-40' : 'cursor-grab active:cursor-grabbing'}`} disabled={!!search}>
                      <GripVertical size={15} />
                    </button>
                    <button onClick={() => toggleExpand(cat._id)} className="text-black/50 hover:text-black">
                      {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </button>
                    <div>
                      <p className="font-bold text-black">{cat.name}</p>
                      {cat.description && <p className="text-[11px] text-black/50 line-clamp-1">{cat.description}</p>}
                    </div>
                    <span className="font-mono text-[11px] text-black/50">/{cat.slug}</span>
                    <span className="text-black">{cat.productCount}</span>
                    <span><StatusBadge status={cat.isActive ? 'Active' : 'Inactive'} /></span>
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => openNewSubcategory(cat._id)} className="text-black/40 hover:text-black" title="Add subcategory"><Plus size={14} strokeWidth={1.75} /></button>
                      <button onClick={() => openEditCategory(cat)} className="text-black/40 hover:text-black"><Pencil size={13} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDeleteCategory(cat)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={13} strokeWidth={1.75} /></button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="bg-[#F5F5F5] pb-2 pl-16 pr-4">
                      {cat.subcategories.length === 0 ? (
                        <p className="py-3 text-[11px] text-black/40">No subcategories yet.</p>
                      ) : (
                        cat.subcategories.map((sub, i) => (
                          <div key={sub._id} className="grid grid-cols-[1fr_100px_90px] items-center gap-2 border-t border-black/10 py-2.5">
                            <span className="text-[13px] text-black">{sub.name}</span>
                            <span className="text-[12px] text-black/60">{sub.productCount} products</span>
                            <div className="flex items-center justify-end gap-2.5">
                              <button onClick={() => moveSubcategory(cat._id, sub._id, 'up')} disabled={i === 0} className="text-black/30 hover:text-black disabled:opacity-20"><ArrowUp size={13} /></button>
                              <button onClick={() => moveSubcategory(cat._id, sub._id, 'down')} disabled={i === cat.subcategories.length - 1} className="text-black/30 hover:text-black disabled:opacity-20"><ArrowDown size={13} /></button>
                              <button onClick={() => openEditSubcategory(cat._id, sub)} className="text-black/40 hover:text-black"><Pencil size={12} strokeWidth={1.75} /></button>
                              <button onClick={() => handleDeleteSubcategory(cat._id, sub)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={12} strokeWidth={1.75} /></button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-[#272930]/20">
            <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">
                {formMode === 'category' ? (editingCategoryId ? 'Edit Category' : 'New Category') : (editingSubId ? 'Edit Subcategory' : 'New Subcategory')}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
            </div>
            <div className="space-y-4 p-6">
              <AdminField label="Name" required>
                <AdminInput value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder={formMode === 'category' ? 'e.g. Electronics' : 'e.g. Wearables'} />
              </AdminField>
              {formMode === 'category' && (
                <>
                  <AdminField label="Description">
                    <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
                  </AdminField>
                  <AdminField label="Status">
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none">
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </AdminField>
                </>
              )}
              <div className="flex justify-end gap-3 border-t border-[#272930]/20/10 pt-4">
                <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                <AdminBtn onClick={handleSave}>{editingCategoryId || editingSubId ? 'Save Changes' : 'Create'}</AdminBtn>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal />
    </>
  );
}

CategoriesPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;
