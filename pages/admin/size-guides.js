// pages/admin/size-guides.js — reusable size / spec tables. A product's own table can
// start from one of these (step "Size / Spec Guide" in the product form).
import { useCallback, useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { toast } from 'sonner';
import { ChevronDown, Copy, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminBtn, AdminCard, AdminPageHeader, AdminSearch, AdminSelect } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import GuideDialog from '@/components/admin/sizeGuides/GuideDialog';
import { ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import useConfirm from '@/hooks/useConfirm';
import { formatDate } from '@/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const iconButton = 'flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink';

export default function SizeGuideTemplatesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [open, setOpen] = useState(null); // the template whose table is shown
  const [editing, setEditing] = useState(null); // a template, a copy to start from ({ ...guide, id: null }), or 'new'
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/size-guides', { search: query, category, page, limit });

  const close = useCallback(() => setEditing(null), []);
  const saved = useCallback(() => {
    setEditing(null);
    reload();
  }, [reload]);

  const remove = (guide) =>
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/size-guides/${guide.id}`);
          toast.success('Template deleted.');
          reload();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Could not delete the template.');
        }
      },
      `Delete "${guide.name}"? Products that already use its table keep their own copy.`,
      'Delete template'
    );

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-5xl space-y-5">
        <AdminPageHeader
          title="Size Guide Templates"
          subtitle={data ? `${data.all} template${data.all === 1 ? '' : 's'}` : 'Reusable size and spec tables'}
          action={<AdminBtn onClick={() => setEditing('new')}><Plus size={14} aria-hidden="true" /> New template</AdminBtn>}
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-ink/10 bg-white p-4 text-[13px] leading-relaxed text-ink/65">
          <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-ochre" />
          <p>In a product's <strong>Size / Spec Guide</strong> step, choose <strong>Start from a template</strong> to fill its table. The product keeps its own copy, so changing a template later does not change products.</p>
        </div>

        <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <AdminSearch value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, description or category…" />
          </div>
          <AdminSelect aria-label="Filter by category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="w-full sm:w-56">
            <option value="">All categories</option>
            {(data?.categories || []).map((c) => <option key={c} value={c}>{c}</option>)}
          </AdminSelect>
        </AdminCard>

        <ListState
          data={data}
          error={error}
          isLoading={isLoading}
          onRetry={reload}
          isEmpty={!data?.items.length}
          emptyMessage={query || category ? 'No templates match.' : 'No templates yet. Create the first one.'}
        >
          <ul className="space-y-3">
            {data?.items.map((t) => {
              const expanded = open === t.id;
              return (
                <li key={t.id} className="card overflow-hidden">
                  <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <button type="button" onClick={() => setOpen(expanded ? null : t.id)} aria-expanded={expanded} aria-controls={`guide-${t.id}`} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-ink/45 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-ink">{t.name}</span>
                        <span className="block text-xs text-ink/55">
                          {[t.category, `${t.headers.length} column${t.headers.length === 1 ? '' : 's'}, ${t.rows.length} row${t.rows.length === 1 ? '' : 's'}`, `Updated ${formatDate(t.updatedAt)}`].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                    </button>
                    <div className="flex shrink-0 items-center gap-0.5 self-end sm:self-auto">
                      <button type="button" onClick={() => setEditing({ ...t, id: null, name: `${t.name} (copy)` })} className={iconButton} aria-label={`Duplicate ${t.name}`} title="Duplicate"><Copy size={15} aria-hidden="true" /></button>
                      <button type="button" onClick={() => setEditing(t)} className={iconButton} aria-label={`Edit ${t.name}`} title="Edit"><Pencil size={15} aria-hidden="true" /></button>
                      <button type="button" onClick={() => remove(t)} className={`${iconButton} hover:!bg-danger/10 hover:!text-danger`} aria-label={`Delete ${t.name}`} title="Delete"><Trash2 size={15} aria-hidden="true" /></button>
                    </div>
                  </div>

                  {expanded && (
                    <div id={`guide-${t.id}`} className="space-y-3 border-t border-ink/10 px-4 pb-4 pt-3">
                      {t.description && <p className="text-[13px] text-ink/70">{t.description}</p>}
                      <div className="overflow-x-auto rounded-lg border border-ink/10">
                        <table className="w-full text-left text-[13px]">
                          <thead>
                            <tr className="border-b border-ink/10 bg-mist">{t.headers.map((h, i) => <th key={i} scope="col" className="px-3 py-2 text-xs font-semibold text-ink/60">{h}</th>)}</tr>
                          </thead>
                          <tbody className="divide-y divide-ink/[0.07]">
                            {t.rows.map((row, ri) => (
                              <tr key={ri}>{row.map((cell, ci) => <td key={ci} className={`px-3 py-2 ${ci === 0 ? 'font-semibold text-ink' : 'text-ink/75'}`}>{cell}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {t.tips && (
                        <div className="rounded-lg bg-signal/15 px-4 py-3">
                          <p className="text-xs font-semibold text-ochre">Tip</p>
                          <p className="mt-0.5 text-[13px] text-ink/80">{t.tips}</p>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </ListState>

        <ListFooter data={data} onPageChange={setPage} onPageSizeChange={(size) => { setLimit(size); setPage(1); }} />

        {editing && <GuideDialog key={editing === 'new' ? 'new' : editing.id || `copy-${editing.name}`} guide={editing === 'new' ? null : editing} tagOptions={data?.tagOptions || []} onClose={close} onSaved={saved} />}
        <ConfirmModal />
      </div>
    </>
  );
}

SizeGuideTemplatesPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
