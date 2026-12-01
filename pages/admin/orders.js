// pages/admin/orders.js — every order, a page at a time: find it, move it along,
// and open it for the details, payment and tracking.
import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { toast } from 'sonner';
import { Eye } from 'lucide-react';
import { AdminBtn, AdminCard, AdminPageHeader, AdminSearch, AdminSelect, AdminTable, StatusBadge, Td } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import ConfirmModal from '@/components/admin/ConfirmModal';
import RequireAdmin from '@/components/admin/RequireAdmin';
import OrderDialog from '@/components/admin/orders/OrderDialog';
import { paymentLabel, paymentTone, statusText } from '@/components/admin/orders/orderLabels';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import Spinner from '@/components/ui/Spinner';
import { ORDER_STATUSES, ORDER_TRANSITIONS } from '@/lib/orders/status';
import { formatDateTime, formatPrice } from '@/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const HEADERS = ['Order', 'Date', 'Customer', 'Items', 'Payment', 'Total', 'Status', ''];

export default function OrdersPage() {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [payment, setPayment] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [viewing, setViewing] = useState(null); // an order number
  const [version, setVersion] = useState(0); // changes when an order changed, so an open window reloads
  const [updating, setUpdating] = useState({}); // order number -> the status it is being moved to
  const [asking, setAsking] = useState(null);
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/orders', { status, search: query, payment, from, to, sort, page, limit });

  // Links from other screens (a customer's orders) arrive as /admin/orders?search=ORD-12.
  useEffect(() => {
    if (router.isReady && typeof router.query.search === 'string') setSearch(router.query.search.slice(0, 100));
  }, [router.isReady, router.query.search]);

  const restart = (change) => (value) => {
    change(value);
    setPage(1);
  };
  const close = useCallback(() => setViewing(null), []);
  const changed = useCallback(() => {
    reload();
    setVersion((v) => v + 1);
  }, [reload]);

  const ask = (options) => new Promise((resolve) => setAsking({ ...options, resolve }));

  const changeStatus = async (orderId, current, next, { note, override = false } = {}) => {
    if (updating[orderId]) return false;
    if (!override && !(ORDER_TRANSITIONS[current] || []).includes(next)) {
      toast.error(`Cannot move from "${statusText(current)}" to "${statusText(next)}".`);
      return false;
    }
    if (next === 'cancelled') {
      const sure = await ask({
        title: `Cancel ${orderId}?`,
        message: 'The goods go back into stock and the customer is told by email. Reopening it later needs a manual override.',
        confirmText: 'Cancel order',
      });
      if (!sure) return false;
    }

    setUpdating((u) => ({ ...u, [orderId]: next }));
    try {
      const { data: done } = await axios.patch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, { status: next, note, override });
      toast.success(`Order moved to ${statusText(next)}.${done.emailSent ? ' Customer notified by email.' : ' No email sent.'}`);
      changed();
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change the status.');
      if (err.response?.status === 409) changed(); // it moved under us: show how it is now
      return false;
    } finally {
      setUpdating(({ [orderId]: _done, ...rest }) => rest);
    }
  };

  const markAllRead = async () => {
    try {
      await axios.post('/api/admin/orders/mark-read');
      reload();
      window.dispatchEvent(new Event('adminUnreadCountChanged'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not mark the orders as read.');
    }
  };

  const counts = data?.counts;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-7xl space-y-5">
        <AdminPageHeader
          title="Orders"
          subtitle={data ? `${data.all} order${data.all === 1 ? '' : 's'}${data.unread ? `, ${data.unread} not opened yet` : ''}` : 'Everything customers have ordered'}
          action={data?.unread > 0 && <AdminBtn variant="ghost" onClick={markAllRead}>Mark all as read</AdminBtn>}
        />

        <AdminCard className="space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex-1"><AdminSearch value={search} onChange={(e) => restart(setSearch)(e.target.value)} placeholder="Search order number, name, phone, email or tracking…" /></div>
            <AdminSelect aria-label="Filter by payment method" value={payment} onChange={(e) => restart(setPayment)(e.target.value)} className="w-full lg:w-52">
              <option value="">All payment methods</option>
              {(data?.paymentMethods || []).map((m) => <option key={m} value={m}>{m}</option>)}
            </AdminSelect>
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
              <input type="date" aria-label="From date" value={from} max={to || undefined} onChange={(e) => restart(setFrom)(e.target.value)} className="field h-10 w-full text-[13.5px] sm:w-auto" />
              <span className="hidden text-xs text-ink/45 sm:inline">to</span>
              <input type="date" aria-label="To date" value={to} min={from || undefined} onChange={(e) => restart(setTo)(e.target.value)} className="field h-10 w-full text-[13.5px] sm:w-auto" />
              {(from || to) && <button type="button" onClick={() => { setFrom(''); setTo(''); setPage(1); }} className="text-[13px] font-semibold text-ink/55 underline underline-offset-4 hover:text-ink">Clear</button>}
            </div>
            <AdminSelect aria-label="Sort orders" value={sort} onChange={(e) => restart(setSort)(e.target.value)} className="w-full lg:w-40">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </AdminSelect>
          </div>
          <FilterChips
            label="Filter by status"
            options={[{ value: '', label: 'All', count: data?.all }, ...ORDER_STATUSES.filter((s) => counts?.[s] || s === status).map((s) => ({ value: s, label: statusText(s), count: counts?.[s] || 0 }))]}
            value={status}
            onChange={restart(setStatus)}
          />
        </AdminCard>

        <ListState
          data={data}
          error={error}
          isLoading={isLoading}
          onRetry={reload}
          isEmpty={!data?.items.length}
          emptyMessage={status || query || payment || from || to ? 'No orders match.' : 'No orders yet.'}
        >
          <AdminTable headers={HEADERS}>
            {data?.items.map((o) => {
              const next = ORDER_TRANSITIONS[o.status] || [];
              return (
                <tr key={o.orderId} className={!o.isRead ? 'bg-signal/10' : ''}>
                  <Td>
                    <button type="button" onClick={() => setViewing(o.orderId)} className="flex items-center gap-2 text-left">
                      {!o.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-ochre" role="img" aria-label="Not opened yet" />}
                      <span className="font-mono text-[13px] font-bold text-ink hover:underline">{o.orderId}</span>
                    </button>
                  </Td>
                  <Td className="whitespace-nowrap text-ink/65">{formatDateTime(o.date)}</Td>
                  <Td>
                    <p className="font-semibold text-ink">{o.customer.name}</p>
                    <p className="tabular text-xs text-ink/50">{o.customer.phone}</p>
                  </Td>
                  <Td>
                    <span className="line-clamp-1 max-w-[16rem]">{o.firstItem}{o.itemCount > 1 ? ` +${o.itemCount - 1} more` : ''}</span>
                    <span className="text-xs text-ink/50">Qty {o.quantity}</span>
                  </Td>
                  <Td>
                    <p className="text-ink/70">{o.paymentMethod || '—'}</p>
                    <p className={`text-xs font-bold ${paymentTone(o.paymentStatus)}`}>{paymentLabel(o.paymentStatus)}</p>
                  </Td>
                  <Td className="tabular whitespace-nowrap font-semibold">{formatPrice(o.total)}</Td>
                  <Td>
                    {updating[o.orderId] ? (
                      <span role="status" className="flex h-9 items-center gap-2 whitespace-nowrap text-[13px] font-semibold text-ink/70"><Spinner size={15} /> Updating…</span>
                    ) : (
                      <div className="flex min-w-[10rem] flex-col gap-1">
                        <StatusBadge status={o.status} />
                        {next.length > 0 && (
                          <AdminSelect aria-label={`Move ${o.orderId} to another status`} value="" onChange={(e) => e.target.value && changeStatus(o.orderId, o.status, e.target.value)} className="!h-8 !text-xs">
                            <option value="" disabled>Move to…</option>
                            {next.map((s) => <option key={s} value={s}>{statusText(s)}</option>)}
                          </AdminSelect>
                        )}
                      </div>
                    )}
                  </Td>
                  <Td>
                    <button type="button" onClick={() => setViewing(o.orderId)} className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink" aria-label={`View ${o.orderId}`} title="View order">
                      <Eye size={15} aria-hidden="true" />
                    </button>
                  </Td>
                </tr>
              );
            })}
          </AdminTable>
        </ListState>

        <ListFooter data={data} onPageChange={setPage} onPageSizeChange={restart(setLimit)} />

        {viewing && <OrderDialog key={viewing} orderId={viewing} version={version} onClose={close} onChanged={changed} changeStatus={changeStatus} updating={updating} />}
        <ConfirmModal
          isOpen={Boolean(asking)}
          title={asking?.title}
          message={asking?.message}
          confirmText={asking?.confirmText}
          onConfirm={() => asking?.resolve(true)}
          onCancel={() => {
            asking?.resolve(false); // after a "yes" this changes nothing: it has already answered
            setAsking(null);
          }}
        />
      </div>
    </>
  );
}

OrdersPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
