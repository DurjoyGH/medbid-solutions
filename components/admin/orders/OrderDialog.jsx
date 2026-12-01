// components/admin/orders/OrderDialog.jsx — one order: move it along, record the
// payment and tracking, and see who it is for, what is in it and what happened.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'sonner';
import { AlertCircle, Printer, ShieldAlert } from 'lucide-react';
import { AdminBtn, AdminSelect, StatusBadge } from '@/components/admin/AdminShared';
import { ListState } from '@/components/admin/lists/ListParts';
import useApi from '@/components/admin/lists/useApi';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import { ORDER_STATUSES, ORDER_TRANSITIONS } from '@/lib/orders/status';
import { formatDateTime, formatPrice } from '@/utils/format';
import { paymentLabel, paymentTone, statusText } from './orderLabels';

const Section = ({ title, children }) => (
  <section className="space-y-2.5 rounded-xl border border-ink/10 p-4">
    <h3 className="text-xs font-semibold text-ink/55">{title}</h3>
    {children}
  </section>
);

const Line = ({ label, children }) => (children ? <p className="text-[13px] text-ink/70"><span className="font-medium text-ink/50">{label}:</span> {children}</p> : null);

export default function OrderDialog({ orderId, version, onClose, onChanged, changeStatus, updating }) {
  const url = `/api/admin/orders/${encodeURIComponent(orderId)}`;
  // `version` changes whenever the list changed the order, so this reloads too.
  const { data: order, error, isLoading, reload } = useApi(url, { v: version });
  const [override, setOverride] = useState(false);
  const [overrideStatus, setOverrideStatus] = useState('');
  const [reason, setReason] = useState('');
  const [tracking, setTracking] = useState('');
  const [busy, setBusy] = useState('');
  const moving = updating[orderId];

  // Opening an order counts as reading it.
  useEffect(() => {
    if (order && !order.isRead) axios.patch(`${url}/toggle-read`, { isRead: true }).then(() => { onChanged(); window.dispatchEvent(new Event('adminUnreadCountChanged')); }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.orderId]);

  const act = async (key, request, success) => {
    setBusy(key);
    try {
      await request();
      toast.success(success);
      reload();
      onChanged();
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
      return false;
    } finally {
      setBusy('');
    }
  };

  const move = async (status, note, isOverride) => {
    const done = await changeStatus(orderId, order.status, status, { note, override: isOverride });
    if (done) reload();
    return done;
  };

  const submitOverride = async () => {
    if (!overrideStatus) return toast.error('Choose a status.');
    if (!reason.trim()) return toast.error('A reason is required for a manual override.');
    if (await move(overrideStatus, reason.trim(), true)) {
      setOverride(false);
      setOverrideStatus('');
      setReason('');
    }
    return undefined;
  };

  const allowed = order ? ORDER_TRANSITIONS[order.status] || [] : [];
  const ship = order?.shippingAddressSnapshot || {};
  const bill = order?.billingAddressSnapshot || {};
  const name = (ship.fullName || order?.guestName || order?.user?.name || '').trim();
  const email = (order?.customerEmail || order?.guestEmail || ship.email || order?.user?.email || '').trim();
  const phone = (ship.phone || order?.guestPhone || '').trim();
  const alt = (order?.altPhone || ship.altPhone || '').trim();
  const whatsapp = (order?.whatsapp || order?.guestWhatsapp || ship.whatsapp || '').trim();
  const place = (a) => [a.area, a.zone, a.city].filter(Boolean).join(', ');
  const hasBilling = Boolean(bill.fullName || bill.address);
  const sameAsShipping = hasBilling && bill.address === ship.address && bill.fullName === ship.fullName && bill.phone === ship.phone;
  const closed = order && ['cancelled', 'returned'].includes(order.status);
  const cashDue = order && order.paymentMethod === 'Cash on Delivery' && order.paymentStatus === 'due_on_delivery' && !closed;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={orderId}
      description={order ? `Placed ${formatDateTime(order.placedAt || order.createdAt)}` : ''}
    >
      <ListState data={order} error={error} isLoading={isLoading && !order} onRetry={reload}>
        {order && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge status={order.status} />
              <div className="flex flex-wrap gap-2">
                <Link href={`/invoice/${encodeURIComponent(order.orderId)}`} target="_blank" className="btn btn-outline btn-sm h-9">
                  <Printer size={13} aria-hidden="true" /> Invoice
                </Link>
                <AdminBtn variant="ghost" loading={busy === 'read'} disabled={Boolean(busy)} className="!h-9" onClick={() => act('read', () => axios.patch(`${url}/toggle-read`, { isRead: !order.isRead }), order.isRead ? 'Marked as unread.' : 'Marked as read.').then(() => window.dispatchEvent(new Event('adminUnreadCountChanged')))}>
                  {order.isRead ? 'Mark unread' : 'Mark read'}
                </AdminBtn>
              </div>
            </div>

            <Section title={allowed.length ? 'Move to' : 'No further steps (final status)'}>
              {moving && <p role="status" className="flex items-center gap-2 text-[13px] font-semibold text-ink/70"><Spinner size={15} /> Updating to {statusText(moving)}…</p>}
              {allowed.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {allowed.map((s) => (
                    <AdminBtn key={s} variant={s === 'cancelled' ? 'danger' : 'ghost'} loading={moving === s} disabled={Boolean(moving)} onClick={() => move(s)}>
                      {statusText(s)}
                    </AdminBtn>
                  ))}
                </div>
              )}
              <button type="button" onClick={() => setOverride((v) => !v)} className="flex items-center gap-1.5 text-xs font-semibold text-ink/45 hover:text-danger">
                <ShieldAlert size={13} aria-hidden="true" /> Manual override
              </button>
              {override && (
                <div className="space-y-2 rounded-lg border-2 border-dashed border-danger/40 bg-danger/5 p-3">
                  <p className="flex items-start gap-1.5 text-xs text-danger">
                    <AlertCircle size={13} aria-hidden="true" className="mt-0.5 shrink-0" />
                    Skips the normal order of steps. A reason is required and is saved in the history. Reopening a cancelled order takes its goods off the shelf again.
                  </p>
                  <AdminSelect aria-label="Override status" value={overrideStatus} onChange={(e) => setOverrideStatus(e.target.value)} className="w-full">
                    <option value="">Choose a status…</option>
                    {ORDER_STATUSES.filter((s) => s !== order.status).map((s) => <option key={s} value={s}>{statusText(s)}</option>)}
                  </AdminSelect>
                  <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="Reason (required)" aria-label="Reason for the override" className="field h-10 text-[13.5px]" />
                  <AdminBtn variant="danger" loading={Boolean(moving)} onClick={submitOverride} className="w-full justify-center">Apply override</AdminBtn>
                </div>
              )}
            </Section>

            <div className="grid gap-4 md:grid-cols-2">
              <Section title="Payment">
                <p className="text-sm text-ink">{order.paymentMethod || '—'}</p>
                <p className={`text-sm font-bold ${paymentTone(order.paymentStatus)}`}>{paymentLabel(order.paymentStatus)}</p>
                {cashDue && (
                  <AdminBtn className="w-full justify-center" loading={busy === 'cash'} disabled={Boolean(busy)} onClick={() => act('cash', () => axios.patch(`${url}/payment`, { action: 'confirm_cash' }), 'Cash payment recorded.')}>
                    {busy === 'cash' ? 'Saving…' : 'Cash received'}
                  </AdminBtn>
                )}
              </Section>

              <Section title="Delivery">
                {order.pathao?.consignment_id ? (
                  <p className="text-[13px] text-success">Pathao consignment <strong>{order.pathao.consignment_id}</strong>{order.pathao.order_status ? ` · ${order.pathao.order_status}` : ''}</p>
                ) : closed ? (
                  <p className="text-[13px] text-ink/55">The order is {order.status}.</p>
                ) : (
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      act('tracking', () => axios.patch(`${url}/tracking`, { reference: tracking }), tracking.trim() ? 'Tracking saved.' : 'Tracking removed.').then((ok) => ok && setTracking(''));
                    }}
                  >
                    {order.trackingReference && <p className="text-[13px] text-ink">Tracking reference: <strong className="font-mono">{order.trackingReference}</strong></p>}
                    <div className="flex gap-2">
                      <input value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={60} placeholder={order.trackingReference ? 'New reference (empty removes it)' : 'Tracking reference'} aria-label="Tracking reference" className="field h-10 flex-1 text-[13.5px]" />
                      <AdminBtn type="submit" variant="ghost" loading={busy === 'tracking'} disabled={Boolean(busy) || (!tracking.trim() && !order.trackingReference)}>{order.trackingReference && !tracking.trim() ? 'Remove' : 'Save'}</AdminBtn>
                    </div>
                  </form>
                )}
              </Section>
            </div>

            <Section title="Customer">
              {name && <p className="font-semibold text-ink">{name}{order.user ? <span className="ml-2 rounded bg-mist px-1.5 py-0.5 text-[11px] font-medium text-ink/60">Has an account</span> : <span className="ml-2 rounded bg-signal/25 px-1.5 py-0.5 text-[11px] font-bold text-ochre">Guest</span>}</p>}
              <div className="space-y-0.5">
                {phone && <p className="text-[13px] text-ink/70"><span className="font-medium text-ink/50">Phone:</span> <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="font-mono text-ink underline decoration-ink/20 underline-offset-4">{phone}</a></p>}
                <Line label="Alt. phone">{alt}</Line>
                <Line label="WhatsApp">{whatsapp}</Line>
                {email && <p className="break-all text-[13px] text-ink/70"><span className="font-medium text-ink/50">Email:</span> <a href={`mailto:${email}`} className="underline decoration-ink/20 underline-offset-4">{email}</a></p>}
              </div>
              <div className="grid gap-3 border-t border-ink/10 pt-3 sm:grid-cols-2">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-ink/55">Shipping address</p>
                  <Line label="Address">{ship.address}</Line>
                  <Line label="Area">{place(ship)}</Line>
                </div>
                {hasBilling && (
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-ink/55">Billing address</p>
                    {sameAsShipping ? <p className="text-[13px] text-ink/60">Same as shipping</p> : (
                      <>
                        <Line label="Name">{bill.fullName}</Line>
                        <Line label="Phone">{bill.phone}</Line>
                        <Line label="Address">{bill.address}</Line>
                        <Line label="Area">{place(bill)}</Line>
                      </>
                    )}
                  </div>
                )}
              </div>
              {order.note && (
                <div className="rounded-lg bg-mist p-3 text-[13px]">
                  <p className="text-xs font-semibold text-ink/55">Note for delivery</p>
                  <p className="mt-1 whitespace-pre-wrap break-words italic text-ink/80">{order.note}</p>
                </div>
              )}
            </Section>

            <Section title="Items">
              <ul className="divide-y divide-ink/[0.07]">
                {order.items.map((item) => (
                  <li key={item._id} className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-ink">{item.name}</p>
                      <p className="text-xs text-ink/55">{[item.sizeLabel && `Size ${item.sizeLabel}`, item.colorLabel && `Colour ${item.colorLabel}`, `Qty ${item.quantity}`, item.sku && `SKU ${item.sku}`].filter(Boolean).join(' · ')}</p>
                    </div>
                    <p className="tabular shrink-0 font-semibold text-ink">{formatPrice(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>
              <dl className="space-y-1.5 border-t border-ink/10 pt-3 text-[13px]">
                <div className="flex justify-between text-ink/65"><dt>Subtotal</dt><dd className="tabular">{formatPrice(order.subtotal)}</dd></div>
                {order.discountTotal > 0 && <div className="flex justify-between text-ink/65"><dt>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</dt><dd className="tabular">−{formatPrice(order.discountTotal)}</dd></div>}
                <div className="flex justify-between text-ink/65"><dt>Shipping</dt><dd className="tabular">{formatPrice(order.shippingCost)}</dd></div>
                {order.taxTotal > 0 && <div className="flex justify-between text-ink/65"><dt>Tax</dt><dd className="tabular">{formatPrice(order.taxTotal)}</dd></div>}
                <div className="flex justify-between border-t border-ink/15 pt-2 text-base font-bold text-ink"><dt>Total</dt><dd className="tabular">{formatPrice(order.grandTotal)}</dd></div>
              </dl>
            </Section>

            <Section title="History">
              <ol className="space-y-3 border-l border-ink/15 pl-4">
                {order.statusHistory.map((h, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-ink" aria-hidden="true" />
                    <p className="text-[13px] font-bold text-ink">{statusText(h.status)} {h.isOverride && <span className="ml-1 text-xs font-semibold text-danger">Override</span>}</p>
                    <p className="break-words text-xs text-ink/60">{h.note} · {h.changedBy}</p>
                    <p className="text-[11px] text-ink/40">{formatDateTime(h.at)}</p>
                  </li>
                ))}
              </ol>
            </Section>
          </div>
        )}
      </ListState>
    </Modal>
  );
}
