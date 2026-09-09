// pages/admin/categories.js
import { useState } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import useConfirm from '@/hooks/useConfirm';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  StatusBadge,
  SectionTitle,
  AdminField,
  AdminInput,
  AdminTextarea,
  EmptyState,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, GripVertical, ChevronDown, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';
import { CATEGORY_TAXONOMY } from '@/data/admin/catalogTaxonomy';
import { products } from '@/data/products/productsData';

function buildInitialCategories() {
  return CATEGORY_TAXONOMY.map((c, i) => ({
    id: c.slug,
    name: c.name,
    slug: c.slug,
    description: '',
    status: 'Active',
    order: i,
    subcategories: c.types.map((t, j) => ({ id: `${c.slug}-${j}`, name: t, order: j })),
  }));
}

const emptyCategoryForm = { name: '', slug: '', description: '', status: 'Active' };
const emptySubcategoryForm = { name: '' };

function getCategoryProductCount(slug) {
  return products.filter((p) => (p.category?.slug ?? p.category) === slug).length;
}

function getSubcategoryProductCount(categorySlug, typeName) {
  return products.filter((p) => (p.category?.slug ?? p.category) === categorySlug && p.type === typeName).length;
}

const autoSlug = (name) => name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

// NOTE (MVP Step 1 — Frontend): Seeded from the same CATEGORY_TAXONOMY used
// by the Navbar megamenu, Shop filters, and Product form, so this page
// reflects the real, live taxonomy. All add/edit/delete/reorder actions
// here are local-state only — nothing persists across a refresh. Real
// persistence, matching the DB Design doc's hierarchical `categories` table
// (self-referencing parent_id, nested-set lft/rght for efficient tree
// queries), is Step 2 (Database) / Step 3 (Backend). The nested-set columns
// are a DB implementation detail — this UI only needs to model parent/child
// and display order, which is all Step 2 needs to translate.
export default function CategoriesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [categories, setCategories] = useState(buildInitialCategories);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState({});

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('category'); // 'category' | 'subcategory'
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingSubId, setEditingSubId] = useState(null);
  const [parentForNewSub, setParentForNewSub] = useState(null);
  const [form, setForm] = useState(emptyCategoryForm);

  const [draggedId, setDraggedId] = useState(null);

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.subcategories.some((s) => s.name.toLowerCase().includes(search.toLowerCase()))
  );

  const toggleExpand = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  // ---------------- Category CRUD ----------------
  const openNewCategory = () => {
    setForm(emptyCategoryForm);
    setFormMode('category');
    setEditingCategoryId(null);
    setShowForm(true);
  };

  const openEditCategory = (cat) => {
    setForm({ name: cat.name, slug: cat.slug, description: cat.description, status: cat.status });
    setFormMode('category');
    setEditingCategoryId(cat.id);
    setShowForm(true);
  };

  const handleDeleteCategory = (cat) => {
    const count = getCategoryProductCount(cat.slug);
    confirmDelete(
      () => {
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        toast.success('Category deleted (local only — not yet persisted).');
      },
      count > 0
        ? `"${cat.name}" has ${count} product${count > 1 ? 's' : ''} assigned across ${cat.subcategories.length} subcategories. Deleting it will leave those products without a valid category. Continue?`
        : `Are you sure you want to delete "${cat.name}" and its ${cat.subcategories.length} subcategories?`,
      'Delete Category'
    );
  };

  // ---------------- Subcategory CRUD ----------------
  const openNewSubcategory = (parentId) => {
    setForm(emptySubcategoryForm);
    setFormMode('subcategory');
    setParentForNewSub(parentId);
    setEditingSubId(null);
    setShowForm(true);
    setExpanded((prev) => ({ ...prev, [parentId]: true }));
  };

  const openEditSubcategory = (parentId, sub) => {
    setForm({ name: sub.name });
    setFormMode('subcategory');
    setParentForNewSub(parentId);
    setEditingSubId(sub.id);
    setShowForm(true);
  };

  const handleDeleteSubcategory = (parentId, sub) => {
    const parent = categories.find((c) => c.id === parentId);
    const count = getSubcategoryProductCount(parent.slug, sub.name);
    confirmDelete(
      () => {
        setCategories((prev) =>
          prev.map((c) => (c.id === parentId ? { ...c, subcategories: c.subcategories.filter((s) => s.id !== sub.id) } : c))
        );
        toast.success('Subcategory deleted (local only — not yet persisted).');
      },
      count > 0
        ? `"${sub.name}" has ${count} product${count > 1 ? 's' : ''} assigned. Deleting it will leave those products without a valid type. Continue?`
        : `Are you sure you want to delete "${sub.name}"?`,
      'Delete Subcategory'
    );
  };

  // ---------------- Save (category or subcategory) ----------------
  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error('Name is required.');
      return;
    }

    if (formMode === 'category') {
      const slug = editingCategoryId ? categories.find((c) => c.id === editingCategoryId).slug : autoSlug(form.name);

      if (editingCategoryId) {
        setCategories((prev) => prev.map((c) => (c.id === editingCategoryId ? { ...c, ...form, slug } : c)));
      } else {
        setCategories((prev) => [
          ...prev,
          { id: slug, name: form.name, slug, description: form.description, status: form.status, order: prev.length, subcategories: [] },
        ]);
      }
    } else {
      if (editingSubId) {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === parentForNewSub
              ? { ...c, subcategories: c.subcategories.map((s) => (s.id === editingSubId ? { ...s, name: form.name } : s)) }
              : c
          )
        );
      } else {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === parentForNewSub
              ? { ...c, subcategories: [...c.subcategories, { id: `${c.slug}-${Date.now()}`, name: form.name, order: c.subcategories.length }] }
              : c
          )
        );
      }
    }

    setShowForm(false);
    toast.success(`${formMode === 'category' ? 'Category' : 'Subcategory'} ${editingCategoryId || editingSubId ? 'updated' : 'created'} (local only — not yet persisted).`);
  };

  // ---------------- Reorder ----------------
  const handleDragStart = (id) => setDraggedId(id);
  const handleDragOver = (e, targetId) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId || search) return;
    setCategories((prev) => {
      const next = [...prev];
      const from = next.findIndex((c) => c.id === draggedId);
      const to = next.findIndex((c) => c.id === targetId);
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next.map((c, i) => ({ ...c, order: i }));
    });
  };
  const handleDrop = () => setDraggedId(null);

  const moveSubcategory = (parentId, subId, direction) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== parentId) return c;
        const list = [...c.subcategories];
        const idx = list.findIndex((s) => s.id === subId);
        const swapWith = direction === 'up' ? idx - 1 : idx + 1;
        if (swapWith < 0 || swapWith >= list.length) return c;
        [list[idx], list[swapWith]] = [list[swapWith], list[idx]];
        return { ...c, subcategories: list.map((s, i) => ({ ...s, order: i })) };
      })
    );
  };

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
          <div className="overflow-x-auto border-2 border-black">
            <div className="min-w-[800px]">
              <div className="grid grid-cols-[32px_28px_2fr_1.2fr_1fr_100px_110px] items-center gap-2 bg-black px-4 py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white">
              <span />
              <span />
              <span>Name</span>
              <span>Slug</span>
              <span>Products</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>

            {filtered.map((cat) => {
              const isExpanded = expanded[cat.id];
              const productCount = getCategoryProductCount(cat.slug);
              return (
                <div key={cat.id} className="border-t-2 border-black/10">
                  <div
                    draggable={!search}
                    onDragStart={() => handleDragStart(cat.id)}
                    onDragOver={(e) => handleDragOver(e, cat.id)}
                    onDrop={handleDrop}
                    className="grid grid-cols-[32px_28px_2fr_1.2fr_1fr_100px_110px] items-center gap-2 px-4 py-3 transition hover:bg-black/[0.02]"
                  >
                    <button
                      className={`text-black/30 hover:text-black ${search ? 'cursor-not-allowed opacity-40' : 'cursor-grab active:cursor-grabbing'}`}
                      disabled={!!search}
                    >
                      <GripVertical size={15} />
                    </button>
                    <button onClick={() => toggleExpand(cat.id)} className="text-black/50 hover:text-black">
                      {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </button>
                    <div>
                      <p className="font-bold text-black">{cat.name}</p>
                      {cat.description && <p className="text-[11px] text-black/50 line-clamp-1">{cat.description}</p>}
                    </div>
                    <span className="font-mono text-[11px] text-black/50">/{cat.slug}</span>
                    <span className="text-black">{productCount}</span>
                    <span><StatusBadge status={cat.status} /></span>
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => openNewSubcategory(cat.id)} className="text-black/40 hover:text-black" title="Add subcategory">
                        <Plus size={14} strokeWidth={1.75} />
                      </button>
                      <button onClick={() => openEditCategory(cat)} className="text-black/40 hover:text-black"><Pencil size={13} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDeleteCategory(cat)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={13} strokeWidth={1.75} /></button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="bg-[#F5F5F5] pb-2 pl-16 pr-4">
                      {cat.subcategories.length === 0 ? (
                        <p className="py-3 text-[11px] text-black/40">No subcategories yet.</p>
                      ) : (
                        cat.subcategories.map((sub, i) => {
                          const subCount = getSubcategoryProductCount(cat.slug, sub.name);
                          return (
                            <div key={sub.id} className="grid grid-cols-[1fr_100px_90px] items-center gap-2 border-t border-black/10 py-2.5">
                              <span className="truncate text-[13px] text-black" title={sub.name}>{sub.name}</span>
                              <span className="text-[12px] text-black/60">{subCount} products</span>
                              <div className="flex items-center justify-end gap-2.5">
                                <button onClick={() => moveSubcategory(cat.id, sub.id, 'up')} disabled={i === 0} className="text-black/30 hover:text-black disabled:opacity-20">
                                  <ArrowUp size={13} />
                                </button>
                                <button onClick={() => moveSubcategory(cat.id, sub.id, 'down')} disabled={i === cat.subcategories.length - 1} className="text-black/30 hover:text-black disabled:opacity-20">
                                  <ArrowDown size={13} />
                                </button>
                                <button onClick={() => openEditSubcategory(cat.id, sub)} className="text-black/40 hover:text-black"><Pencil size={12} strokeWidth={1.75} /></button>
                                <button onClick={() => handleDeleteSubcategory(cat.id, sub)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={12} strokeWidth={1.75} /></button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            </div>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border-2 border-black">
            <div className="flex items-center justify-between border-b-2 border-black px-6 py-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">
                {formMode === 'category'
                  ? (editingCategoryId ? 'Edit Category' : 'New Category')
                  : (editingSubId ? 'Edit Subcategory' : 'New Subcategory')}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
            </div>

            <div className="space-y-4 p-6">
              <AdminField label="Name" required>
                <AdminInput
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                      ...(formMode === 'category' ? { slug: autoSlug(e.target.value) } : {}),
                    }))
                  }
                  placeholder={formMode === 'category' ? 'e.g. Electronics' : 'e.g. Wearables'}
                />
              </AdminField>

              {formMode === 'category' && (
                <>
                  <AdminField label="Auto-generated Slug">
                    <div className="border-2 border-black/15 bg-black/[0.02] px-3 py-2.5 font-mono text-[13px] text-black/60">
                      {form.slug || 'auto-generated-slug'}
                    </div>
                  </AdminField>
                  <AdminField label="Description">
                    <AdminTextarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Short description shown on category pages…"
                      rows={3}
                    />
                  </AdminField>
                  <AdminField label="Status">
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </AdminField>
                </>
              )}

              <div className="flex justify-end gap-3 border-t-2 border-black/10 pt-4">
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

CategoriesPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
