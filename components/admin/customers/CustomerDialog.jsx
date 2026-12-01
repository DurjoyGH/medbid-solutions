// components/admin/customers/CustomerDialog.jsx — everything about one customer:
// contact details, account, spending, addresses and orders.
import { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'sonner';
import { CheckCircle2, ExternalLink, Mail, MapPin, Phone, Send } from 'lucide-react';
import { AdminBtn, StatusBadge } from '@/components/admin/AdminShared';
import { ListState, Pager } from '@/components/admin/lists/ListParts';
import useApi from '@/components/admin/lists/useApi';
import Avatar from '@/components/ui/Avatar';
import Modal from '@/components/ui/Modal';
import useConfirm from '@/hooks/useConfirm';
import { NOTIFICATION_OPTIONS } from '@/lib/notifications/preferences';
import { formatDate, formatDateTime, formatPrice } from '@/utils/format';

const link = 'inline-flex min-w-0 items-center gap-1.5 break-all underline decoration-ink/20 underline-offset-4 hover:decoration-signal';

function Stat({ label, value, note }) {
  return (
    <div className="rounded-xl bg-mist p-3">
      <dt className="text-xs text-ink/55">{label}</dt>
      <dd className="tabular mt-0.5 truncate font-display text-lg font-extrabold text-ink" title={String(value)}>{value}</dd>
      {note && <p className="text-[11px] text-ink/50">{note}</p>}
    </div>
  );
}

const Section = ({ title, children }) => (
  <section className="space-y-2.5">
    <h3 className="font-display text-base font-extrabold text-ink">{title}</h3>
    {children}
  </section>
);

export default function CustomerDialog({ id, onClose, onChanged }) {
  const [page, setPage] = useState(1);
  const { data, error, isLoading, reload } = useApi(`/api/admin/customers/${encodeURIComponent(id)}`, { page });
  const { confirmAction, ConfirmModal } = useConfirm();
  const [busy, setBusy] = useState('');

  const act = async (key, request, success) => {
    setBusy(key);
    try {
      const res = await request();
      toast.success(res.data.message || success);
      reload();
      onChanged();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy('');
    }
  };

  const customer = data?.customer;
  const stats = data?.stats;
  const isGuest = customer?.kind === 'guest';

  return (
    <Modal open onClose={onClose} size="lg" title={customer?.name || 'Customer'} description={customer ? (isGuest ? 'Guest customer: ordered without an account' : 'Registered customer') : ''}>
      <ListState data={data} error={error} isLoading={isLoading && !data} onRetry={reload}>
        {customer && (
          <div className="space-y-7">
            <div className="flex items-start gap-4">
              <Avatar src={customer.image} name={customer.name} size={64} />
              <div className="min-w-0 flex-1 space-y-1.5 text-sm text-ink/75">
                <div>
                  {customer.email ? <a href={`mailto:${customer.email}`} className={link}><Mail size={14} aria-hidden="true" className="shrink-0" /> {customer.email}</a> : <p className="text-ink/45">No email on file</p>}
                </div>
                <div>
                  {customer.phone ? <a href={`tel:${customer.phone.replace(/[^+\d]/g, '')}`} className={link}><Phone size={14} aria-hidden="true" className="shrink-0" /> {customer.phone}</a> : <p className="text-ink/45">No phone on file</p>}
                </div>
                <div className="pt-1">
                  <StatusBadge status={isGuest ? 'Guest' : customer.isVerified ? 'Verified' : 'Pending'} />
                </div>
              </div>
            </div>

            {!isGuest && !customer.isVerified && (
              <div className="flex flex-col gap-3 rounded-xl border border-signal/60 bg-signal/15 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-ink/80">This email address has not been verified, so the customer cannot sign in.</p>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <AdminBtn variant="ghost" loading={busy === 'resend'} disabled={Boolean(busy) || !customer.email} onClick={() => act('resend', () => axios.post(`/api/admin/customers/${customer.id}/resend-verification`))}>
                    {busy !== 'resend' && <Send size={13} aria-hidden="true" />} {busy === 'resend' ? 'Sending…' : 'Resend code'}
                  </AdminBtn>
                  <AdminBtn
                    loading={busy === 'verify'}
                    disabled={Boolean(busy)}
                    onClick={() =>
                      confirmAction({
                        title: 'Mark as verified?',
                        message: `Only do this if you are sure that ${customer.name} owns ${customer.email || 'this account'}. They will be able to sign in at once.`,
                        confirmText: 'Mark verified',
                        onConfirm: () => act('verify', () => axios.put(`/api/admin/customers/${customer.id}/verify`), 'Marked as verified.'),
                      })
                    }
                  >
                    <CheckCircle2 size={13} aria-hidden="true" /> Mark verified
                  </AdminBtn>
                </div>
              </div>
            )}

            <Section title="Spending">
              <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <Stat label="Orders" value={stats.orders} note={stats.cancelled || stats.returned ? `${stats.cancelled} cancelled, ${stats.returned} returned` : null} />
                <Stat label="Total spent" value={formatPrice(stats.spent)} note="Cancelled and returned orders are not counted" />
                <Stat label="Average order" value={stats.orders ? formatPrice(stats.average) : '—'} />
                <Stat label="Last order" value={formatDate(stats.lastOrderAt)} />
              </dl>
            </Section>

            <Section title={isGuest ? 'About this guest' : 'Account'}>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-ink/55">{isGuest ? 'First order' : 'Joined'}</dt><dd className="font-semibold text-ink">{formatDateTime(customer.joined)}</dd></div>
                {!isGuest && <div><dt className="text-xs text-ink/55">Last sign-in</dt><dd className="font-semibold text-ink">{customer.lastLogin ? formatDateTime(customer.lastLogin) : 'Not recorded'}</dd></div>}
                {!isGuest && <div><dt className="text-xs text-ink/55">Signs in with</dt><dd className="font-semibold text-ink">{customer.signIn.join(', ')}</dd></div>}
                {!isGuest && <div><dt className="text-xs text-ink/55">Reviews written</dt><dd className="font-semibold text-ink">{customer.reviews}</dd></div>}
                <div><dt className="text-xs text-ink/55">Coupons used</dt><dd className="font-semibold text-ink">{stats.coupons.length ? stats.coupons.join(', ') : 'None'}</dd></div>
                {customer.emails && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-ink/55">Emails they get</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">
                      {NOTIFICATION_OPTIONS.map(({ key, label }) => (
                        <span key={key} className={`rounded-md px-2 py-1 text-xs font-medium ${customer.emails[key] ? 'bg-success/10 text-success' : 'bg-mist text-ink/45 line-through'}`}>{label}</span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </Section>

            <Section title={isGuest ? 'Delivery addresses' : 'Saved addresses'}>
              {data.addresses.length === 0 ? (
                <p className="text-sm text-ink/55">No addresses on file.</p>
              ) : (
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {data.addresses.map((a, i) => (
                    <li key={i} className="rounded-xl border border-ink/10 p-3 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-ink"><MapPin size={13} aria-hidden="true" className="text-ink/45" /> {a.label || 'Address'}</span>
                        {a.isDefault && <span className="rounded-md bg-ink px-1.5 py-0.5 text-[11px] font-semibold text-white">Default</span>}
                      </div>
                      {a.name && <p className="mt-1.5 font-medium text-ink/80">{a.name}</p>}
                      {a.lines.map((line) => <p key={line} className="break-words text-ink/70">{line}</p>)}
                      {a.place && <p className="text-ink/60">{a.place}</p>}
                      {a.phone && <p className="tabular mt-0.5 text-xs text-ink/50">{a.phone}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section title={isGuest ? 'Orders' : 'Order history'}>
              {data.orders.total === 0 ? (
                <p className="text-sm text-ink/55">No orders yet.</p>
              ) : (
                <>
                  <ul className={`divide-y divide-ink/[0.07] rounded-xl border border-ink/10 ${isLoading ? 'opacity-60' : ''}`}>
                    {data.orders.items.map((o) => (
                      <li key={o.orderId} className="flex flex-col gap-1.5 p-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                        <div className="min-w-0">
                          <Link href={`/admin/orders?search=${encodeURIComponent(o.orderId)}`} className="inline-flex items-center gap-1 font-mono text-[13px] font-bold text-ink hover:underline" title="Open in Orders">
                            {o.orderId} <ExternalLink size={11} aria-hidden="true" className="text-ink/45" />
                          </Link>
                          <p className="text-xs text-ink/50">{formatDateTime(o.date)}{o.payment ? ` · ${o.payment}` : ''}{o.coupon ? ` · Coupon ${o.coupon}` : ''}</p>
                          <p className="mt-1 break-words text-[13px] text-ink/70">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ') || 'No items'}</p>
                        </div>
                        <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                          <span className="tabular font-semibold text-ink">{formatPrice(o.amount)}</span>
                          <StatusBadge status={o.status} />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
                    <p className="tabular text-xs text-ink/55">{data.orders.total} order{data.orders.total === 1 ? '' : 's'} in all</p>
                    <Pager label="Pages of orders" page={data.orders.page} totalPages={data.orders.totalPages} onChange={setPage} />
                  </div>
                </>
              )}
            </Section>
          </div>
        )}
      </ListState>
      <ConfirmModal />
    </Modal>
  );
}
