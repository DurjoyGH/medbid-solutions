// pages/admin/brands.js — the brands shown in the menu, filters and on the home page.
import { useCallback, useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { toast } from 'sonner';
import { ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminBtn, AdminCard, AdminPageHeader, AdminSearch, AdminTable, StatusBadge, Td } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import BrandDialog from '@/components/admin/brands/BrandDialog';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import useConfirm from '@/hooks/useConfirm';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const iconButton = 'flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink disabled:pointer-events-none disabled:opacity-30';

function Logo({ brand }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="flex h-11 w-16 items-center justify-center overflow-hidden rounded-lg border border-ink/10 bg-white p-1">
      {brand.logo && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logo} alt="" loading="lazy" onError={() => setBroken(true)} className="max-h-full max-w-full object-contain" />
      ) : (
        <ImageOff size={16} aria-hidden="true" className="text-ink/25" />
      )}
    </span>
  );
}

export default function BrandsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [editing, setEditing] = useState(null); // a brand, 'new', or null
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/brands', { search: query, status, page, limit });

  const close = useCallback(() => setEditing(null), []);
  const saved = useCallback(() => {
    setEditing(null);
    reload();
  }, [reload]);

  const remove = (brand) =>
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/brands/${brand._id}`);
          toast.success('Brand deleted.');
          reload();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Could not delete the brand.');
        }
      },
      `Delete "${brand.name}"? This cannot be undone.`,
      'Delete brand'
    );

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-6xl space-y-5">
        <AdminPageHeader
          title="Brands"
          subtitle={data ? `${data.all} brand${data.all === 1 ? '' : 's'}, ${data.active} active` : 'The makers of your products'}
          action={<AdminBtn onClick={() => setEditing('new')}><Plus size={14} aria-hidden="true" /> Add brand</AdminBtn>}
        />

        <AdminCard className="space-y-3">
          <AdminSearch value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search brands…" />
          <FilterChips
            label="Filter by status"
            options={[{ value: '', label: 'All', count: data?.all }, { value: 'Active', label: 'Active', count: data?.active }, { value: 'Inactive', label: 'Inactive', count: data?.inactive }]}
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
          />
        </AdminCard>

        <ListState
          data={data}
          error={error}
          isLoading={isLoading}
          onRetry={reload}
          isEmpty={!data?.items.length}
          emptyMessage={query || status ? 'No brands match.' : 'No brands yet. Add the first one.'}
        >
          <AdminTable headers={['Logo', 'Brand', 'Description', 'Products', 'Status', 'Actions']}>
            {data?.items.map((b) => (
              <tr key={b._id}>
                <Td><Logo brand={b} /></Td>
                <Td>
                  <span className="block font-bold text-ink">{b.name}</span>
                  <span className="font-mono text-[11px] text-ink/45">/{b.slug}</span>
                </Td>
                <Td><span className="line-clamp-2 max-w-xs text-ink/60">{b.description || '—'}</span></Td>
                <Td className="tabular">{b.productCount}</Td>
                <Td><StatusBadge status={b.isActive ? 'Active' : 'Inactive'} /></Td>
                <Td>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => setEditing(b)} className={iconButton} aria-label={`Edit ${b.name}`} title="Edit"><Pencil size={15} aria-hidden="true" /></button>
                    <button
                      type="button"
                      onClick={() => remove(b)}
                      disabled={b.productCount > 0}
                      className={`${iconButton} hover:!bg-danger/10 hover:!text-danger`}
                      aria-label={`Delete ${b.name}`}
                      title={b.productCount > 0 ? `${b.productCount} product(s) use this brand. Set it to Inactive instead.` : 'Delete'}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </AdminTable>
        </ListState>

        <ListFooter data={data} onPageChange={setPage} onPageSizeChange={(size) => { setLimit(size); setPage(1); }} />

        {editing && <BrandDialog key={editing === 'new' ? 'new' : editing._id} brand={editing === 'new' ? null : editing} onClose={close} onSaved={saved} />}
        <ConfirmModal />
      </div>
    </>
  );
}

BrandsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
