// pages/admin/categories.js — the shop's categories and the subcategories inside them,
// in the order the menu shows them.
import { useCallback, useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminBtn, AdminCard, AdminPageHeader, AdminSearch, StatusBadge } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import CategoryDialog from '@/components/admin/categories/CategoryDialog';
import { ListState } from '@/components/admin/lists/ListParts';
import useApi from '@/components/admin/lists/useApi';
import useConfirm from '@/hooks/useConfirm';

const iconButton = 'flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink disabled:pointer-events-none disabled:opacity-25';

/** The four actions on a row. `level` words them: "category" or "subcategory". */
function RowActions({ name, level, first, last, locked, onMove, onEdit, onDelete, onAdd }) {
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button type="button" onClick={() => onMove(-1)} disabled={first || locked} className={iconButton} aria-label={`Move ${name} up`} title="Move up"><ArrowUp size={15} aria-hidden="true" /></button>
      <button type="button" onClick={() => onMove(1)} disabled={last || locked} className={iconButton} aria-label={`Move ${name} down`} title="Move down"><ArrowDown size={15} aria-hidden="true" /></button>
      {onAdd && <button type="button" onClick={onAdd} className={iconButton} aria-label={`Add a subcategory to ${name}`} title="Add a subcategory"><Plus size={15} aria-hidden="true" /></button>}
      <button type="button" onClick={onEdit} className={iconButton} aria-label={`Edit ${level} ${name}`} title="Edit"><Pencil size={15} aria-hidden="true" /></button>
      <button type="button" onClick={onDelete} className={`${iconButton} hover:!bg-danger/10 hover:!text-danger`} aria-label={`Delete ${level} ${name}`} title="Delete"><Trash2 size={15} aria-hidden="true" /></button>
    </div>
  );
}

export default function CategoriesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const { data, error, isLoading, reload } = useApi('/api/admin/categories');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState({});
  const [editing, setEditing] = useState(null); // { item, parent } or null
  const [saving, setSaving] = useState(false);

  const close = useCallback(() => setEditing(null), []);
  const saved = useCallback(() => {
    setEditing(null);
    reload();
  }, [reload]);

  const term = search.trim().toLowerCase();
  const shown = (data || []).filter((c) => !term || c.name.toLowerCase().includes(term) || c.subcategories.some((s) => s.name.toLowerCase().includes(term)));
  const subTotal = (data || []).reduce((sum, c) => sum + c.subcategories.length, 0);

  const remove = (item, level) =>
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/categories/${item._id}`);
          toast.success(`${level === 'category' ? 'Category' : 'Subcategory'} deleted.`);
          reload();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Could not delete it.');
        }
      },
      `Delete "${item.name}"? This cannot be undone.`,
      `Delete ${level}`
    );

  // Moves one place; the whole group is sent, so the order is always complete.
  const move = async (group, index, step) => {
    const to = index + step;
    if (to < 0 || to >= group.length || saving) return;
    const ordered = [...group];
    [ordered[index], ordered[to]] = [ordered[to], ordered[index]];
    setSaving(true);
    try {
      await axios.post('/api/admin/categories/reorder', { orderedIds: ordered.map((c) => c._id) });
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the new order.');
      reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-5xl space-y-5">
        <AdminPageHeader
          title="Categories"
          subtitle={data ? `${data.length} categor${data.length === 1 ? 'y' : 'ies'}, ${subTotal} subcategor${subTotal === 1 ? 'y' : 'ies'}` : 'How your products are grouped'}
          action={<AdminBtn onClick={() => setEditing({ item: null, parent: null })}><Plus size={14} aria-hidden="true" /> Add category</AdminBtn>}
        />

        <AdminCard className="space-y-1">
          <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories or subcategories…" />
          <p className="text-xs text-ink/50">Use the arrows to change the order shown in the menu. They are off while a search is active.</p>
        </AdminCard>

        <ListState data={data} error={error} isLoading={isLoading} onRetry={reload} isEmpty={!shown.length} emptyMessage={term ? 'No categories match.' : 'No categories yet. Add the first one.'}>
          <ul className="space-y-3">
            {shown.map((cat) => {
              const index = (data || []).indexOf(cat);
              const expanded = Boolean(open[cat._id]) || Boolean(term);
              return (
                <li key={cat._id} className="card overflow-hidden">
                  <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setOpen((o) => ({ ...o, [cat._id]: !o[cat._id] }))}
                      aria-expanded={expanded}
                      aria-controls={`subs-${cat._id}`}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <ChevronRight size={16} aria-hidden="true" className={`shrink-0 text-ink/45 transition-transform ${expanded ? 'rotate-90' : ''}`} />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-ink">{cat.name}</span>
                          <StatusBadge status={cat.isActive ? 'Active' : 'Inactive'} />
                        </span>
                        <span className="block text-xs text-ink/50">
                          <span className="font-mono">/{cat.slug}</span> · {cat.productCount} product{cat.productCount === 1 ? '' : 's'} · {cat.subcategories.length} subcategor{cat.subcategories.length === 1 ? 'y' : 'ies'}
                        </span>
                      </span>
                    </button>
                    <RowActions
                      name={cat.name}
                      level="category"
                      first={index === 0}
                      last={index === data.length - 1}
                      locked={Boolean(term) || saving}
                      onMove={(step) => move(data, index, step)}
                      onAdd={() => { setOpen((o) => ({ ...o, [cat._id]: true })); setEditing({ item: null, parent: cat }); }}
                      onEdit={() => setEditing({ item: cat, parent: null })}
                      onDelete={() => remove(cat, 'category')}
                    />
                  </div>

                  {expanded && (
                    <div id={`subs-${cat._id}`} className="border-t border-ink/10 bg-mist/60">
                      {cat.subcategories.length === 0 ? (
                        <p className="px-4 py-3 text-[13px] text-ink/50">No subcategories yet.</p>
                      ) : (
                        <ul className="divide-y divide-ink/[0.07]">
                          {cat.subcategories.map((sub, i) => (
                            <li key={sub._id} className="flex flex-col gap-1 py-2 pl-11 pr-4 sm:flex-row sm:items-center sm:justify-between">
                              <span className="min-w-0">
                                <span className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-semibold text-ink">{sub.name}</span>
                                  {!sub.isActive && <StatusBadge status="Inactive" />}
                                </span>
                                <span className="block text-xs text-ink/50">{sub.productCount} product{sub.productCount === 1 ? '' : 's'}</span>
                              </span>
                              <RowActions
                                name={sub.name}
                                level="subcategory"
                                first={i === 0}
                                last={i === cat.subcategories.length - 1}
                                locked={saving}
                                onMove={(step) => move(cat.subcategories, i, step)}
                                onEdit={() => setEditing({ item: sub, parent: cat })}
                                onDelete={() => remove(sub, 'subcategory')}
                              />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </ListState>

        {editing && <CategoryDialog key={editing.item?._id || `new-${editing.parent?._id || 'top'}`} item={editing.item} parent={editing.parent} onClose={close} onSaved={saved} />}
        <ConfirmModal />
      </div>
    </>
  );
}

CategoriesPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
