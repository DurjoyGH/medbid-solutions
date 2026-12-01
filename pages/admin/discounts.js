// pages/admin/discounts.js — coupons: create, edit, switch off, delete (unused ones)
// and announce to subscribers.
import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { toast } from 'sonner';
import { Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import { AdminBtn, AdminCard, AdminPageHeader, AdminSearch, AdminTable, StatusBadge, Td } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import AnnounceButton from '@/components/admin/AnnounceButton';
import RequireAdmin from '@/components/admin/RequireAdmin';
import CouponDialog from '@/components/admin/discounts/CouponDialog';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import useConfirm from '@/hooks/useConfirm';
import { formatDay, formatPrice } from '@/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const STATUSES = ['Active', 'Scheduled', 'Expired', 'Exhausted', 'Inactive'];
const HEADERS = ['Code', 'Discount', 'Min. order', 'Used', 'Per customer', 'Valid', 'Status', 'Actions'];
const iconButton = 'flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink disabled:pointer-events-none disabled:opacity-30';

export default function DiscountsPage() {
  const router = useRouter();
  const { confirmDelete, confirmAction, ConfirmModal } = useConfirm();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [editing, setEditing] = useState(null); // a coupon, 'new', or null
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/coupons', { status, search: query, page, limit });

  // The dashboard's "Create Coupon" shortcut opens the form straight away.
  useEffect(() => {
    if (!router.isReady || router.query.action !== 'new') return;
    router.replace('/admin/discounts', undefined, { shallow: true });
    setEditing('new');
  }, [router]);

  const close = useCallback(() => setEditing(null), []);
  const saved = useCallback(() => {
    setEditing(null);
    reload();
  }, [reload]);

  const remove = (coupon) =>
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/coupons/${coupon.id}`);
          toast.success('Coupon deleted.');
          reload();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Could not delete the coupon.');
        }
      },
      `Delete coupon ${coupon.code}? This cannot be undone.`,
      'Delete coupon'
    );

  const counts = data?.counts;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-6xl space-y-5">
        <AdminPageHeader
          title="Coupons & Discounts"
          subtitle={counts ? `${counts.Active} active of ${data.all}` : 'Discount codes for checkout'}
          action={<AdminBtn onClick={() => setEditing('new')}><Plus size={14} aria-hidden="true" /> Create coupon</AdminBtn>}
        />

        <AdminCard className="space-y-3">
          <AdminSearch
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by code or note…"
          />
          <FilterChips
            label="Filter by status"
            options={[{ value: '', label: 'All', count: data?.all }, ...STATUSES.map((s) => ({ value: s, label: s, count: counts?.[s] }))]}
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
        </AdminCard>

        <ListState
          data={data}
          error={error}
          isLoading={isLoading}
          onRetry={reload}
          isEmpty={!data?.items.length}
          emptyMessage={status || query ? 'No coupons match.' : 'No coupons yet. Create the first one.'}
        >
          <AdminTable headers={HEADERS}>
            {data?.items.map((c) => (
              <tr key={c.id}>
                <Td>
                  <span className="flex items-center gap-2 font-mono font-bold tracking-wider text-ink">
                    <Tag size={13} aria-hidden="true" className="shrink-0 text-ink/40" /> <span className="break-all">{c.code}</span>
                  </span>
                  {c.description && <span className="mt-0.5 block max-w-[16rem] truncate text-xs text-ink/50" title={c.description}>{c.description}</span>}
                </Td>
                <Td className="whitespace-nowrap font-semibold text-ink">{c.type === 'Percentage' ? `${c.value}% off` : `${formatPrice(c.value)} off`}</Td>
                <Td className="whitespace-nowrap">{c.minOrder > 0 ? formatPrice(c.minOrder) : 'None'}</Td>
                <Td>
                  <span className="tabular whitespace-nowrap">{c.used} / {c.usageLimit || '∞'}</span>
                  {c.usageLimit > 0 && (
                    <span className="mt-1 block h-1 w-24 rounded-full bg-ink/10" aria-hidden="true">
                      <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.min((c.used / c.usageLimit) * 100, 100)}%` }} />
                    </span>
                  )}
                </Td>
                <Td className="whitespace-nowrap">{c.maxUsagePerCustomer > 0 ? `${c.maxUsagePerCustomer} each` : 'No limit'}</Td>
                <Td className="whitespace-nowrap text-ink/65">{formatDay(c.validFrom)} – {formatDay(c.validUntil)}</Td>
                <Td><StatusBadge status={c.effectiveStatus} /></Td>
                <Td>
                  <div className="flex items-center gap-0.5">
                    {c.effectiveStatus === 'Active' && (
                      <AnnounceButton
                        endpoint={`/api/admin/coupons/${c.id}/announce`}
                        subject={`coupon ${c.code}`}
                        audience="Promotions & Offers"
                        announcedAt={c.announcedAt}
                        confirm={confirmAction}
                        onSent={reload}
                        className={iconButton}
                      />
                    )}
                    <button type="button" onClick={() => setEditing(c)} className={iconButton} aria-label={`Edit ${c.code}`} title="Edit">
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      disabled={c.used > 0}
                      className={`${iconButton} hover:!bg-danger/10 hover:!text-danger`}
                      aria-label={`Delete ${c.code}`}
                      title={c.used > 0 ? 'Used coupons cannot be deleted. Set it to Inactive instead.' : 'Delete'}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </AdminTable>
        </ListState>

        <ListFooter
          data={data}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setLimit(size);
            setPage(1);
          }}
        />

        {editing && <CouponDialog key={editing === 'new' ? 'new' : editing.id} coupon={editing === 'new' ? null : editing} onClose={close} onSaved={saved} />}
        <ConfirmModal />
      </div>
    </>
  );
}

DiscountsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
