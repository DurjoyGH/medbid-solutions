// pages/admin/returns.js
import { useState, useMemo, useEffect } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  EmptyState,
  AdminBtn,
  AdminLoading,
  AdminSelect,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Eye, X, AlertCircle, CheckCircle2, XCircle, Wallet } from 'lucide-react';
import { getAllowedRefundMethods } from '@/data/admin/returnsData';
import axios from 'axios';

const STATUS_FILTERS = ['Pending Review', 'Approved', 'Rejected', 'Refunded', 'Store Credit Issued'];

// NOTE (MVP Step 1 — Frontend): Local state only, seeded with mock return
// requests — nothing persists across a refresh. Real persistence needs the
// return_requests table from the DB Design doc (order_id, reason, status,
// reviewed_by, created_at, resolved_at) plus a real refund_records entry on
// approval — Step 2 (Database) / Step 3 (Backend). The approve/reject
// workflow and the COD refund-method restriction below ARE real logic,
// directly enforcing FR-012's stated flow and alt-flow rule.
export default function ReturnsPage() {
  const [returns, setReturns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pending, setPending] = useState(''); // 'approve', 'reject' or 'refund' while it is being saved
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewing, setViewing] = useState(null);

  const [showApprove, setShowApprove] = useState(false);
  const [refundMethod, setRefundMethod] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/api/admin/returns');
      setReturns(res.data);
    } catch (error) {
      console.error('Error fetching returns:', error);
      toast.error('Failed to load return requests.');
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return returns.filter((r) => {
      const s = search.toLowerCase();
      const matchSearch = r.orderId.toLowerCase().includes(s) || r.customerName.toLowerCase().includes(s);
      const matchStatus = filterStatus === 'all' || r.status === filterStatus;
      return matchSearch && matchStatus;
    }).sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));
  }, [returns, search, filterStatus]);

  const updateReturn = (id, patch, historyEntry) => {
    setReturns((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch, history: [...r.history, historyEntry] } : r))
    );
    if (viewing?.id === id) {
      setViewing((v) => ({ ...v, ...patch, history: [...v.history, historyEntry] }));
    }
  };

  const openApprove = () => {
    setRefundMethod('');
    setShowApprove(true);
    setShowReject(false);
  };

  const openReject = () => {
    setRejectReason('');
    setShowReject(true);
    setShowApprove(false);
  };

  const handleApproveSubmit = async () => {
    if (!refundMethod) return toast.error('Select a refund method.');

    if (pending) return;
    setPending('approve');
    const isStoreCredit = refundMethod === 'Store Credit';
    const amount = viewing.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const actionText = isStoreCredit ? 'Store Credit Issued' : 'Approved';
    const noteText = isStoreCredit
      ? `Approved — ৳${amount.toLocaleString()} issued as store credit`
      : `Approved — refund method: ${refundMethod}`;

    try {
      await axios.put(`/api/admin/returns/${viewing.id}`, {
        status: isStoreCredit ? 'Store Credit Issued' : 'Approved',
        refundMethod,
        refundAmount: amount,
        action: actionText,
        note: noteText,
      });

      updateReturn(
        viewing.id,
        {
          status: isStoreCredit ? 'Store Credit Issued' : 'Approved',
          refundMethod,
          refundAmount: amount,
          reviewedBy: 'Admin (You)',
          resolvedAt: isStoreCredit ? new Date().toISOString() : viewing.resolvedAt,
        },
        {
          action: actionText,
          by: 'Admin (You)',
          at: new Date().toISOString(),
          note: noteText,
        }
      );

      setShowApprove(false);
      toast.success(isStoreCredit ? 'Store credit issued.' : 'Return approved — refund pending completion.');
    } catch (error) {
      console.error('Error approving return:', error);
      toast.error('Failed to approve return.');
    } finally {
      setPending('');
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectReason.trim()) return toast.error('A reason is required to reject a return.');
    if (pending) return undefined;
    setPending('reject');

    try {
      await axios.put(`/api/admin/returns/${viewing.id}`, {
        status: 'Rejected',
        action: 'Rejected',
        note: rejectReason.trim(),
      });

      updateReturn(
        viewing.id,
        { status: 'Rejected', reviewedBy: 'Admin (You)', resolvedAt: new Date().toISOString() },
        { action: 'Rejected', by: 'Admin (You)', at: new Date().toISOString(), note: rejectReason.trim() }
      );

      setShowReject(false);
      toast.success('Return rejected.');
    } catch (error) {
      console.error('Error rejecting return:', error);
      toast.error('Failed to reject return.');
    } finally {
      setPending('');
    }
  };

  const handleMarkRefunded = async () => {
    if (pending) return;
    setPending('refund');
    const noteText = `Refund of ৳${viewing.refundAmount.toLocaleString()} completed via ${viewing.refundMethod}`;
    
    try {
      await axios.put(`/api/admin/returns/${viewing.id}`, {
        status: 'Refunded',
        action: 'Refunded',
        note: noteText,
      });

      updateReturn(
        viewing.id,
        { status: 'Refunded', resolvedAt: new Date().toISOString() },
        { action: 'Refunded', by: 'Admin (You)', at: new Date().toISOString(), note: noteText }
      );
      toast.success('Refund marked as completed.');
    } catch (error) {
      console.error('Error marking as refunded:', error);
      toast.error('Failed to mark as refunded.');
    } finally {
      setPending('');
    }
  };

  const isTerminal = (status) => ['Rejected', 'Refunded', 'Store Credit Issued'].includes(status);

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <AdminPageHeader
          title="Returns & Refunds"
          subtitle={`${returns.filter((r) => r.status === 'Pending Review').length} awaiting review`}
        />

        <div className="flex flex-wrap gap-2">
          {['all', ...STATUS_FILTERS].map((s) => {
            const count = s === 'all' ? returns.length : returns.filter((r) => r.status === s).length;
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`inline-flex h-9 items-center rounded-full border px-3.5 text-[13px] font-semibold capitalize transition-colors ${
 filterStatus === s ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink/70 hover:border-ink hover:text-ink'
 }`}
              >
                {s === 'all' ? 'All' : s.replace(/_/g, ' ')} <span className="tabular ml-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>

        <AdminCard className="py-3">
          <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order ID or customer name…" />
        </AdminCard>

        {isLoading ? <AdminLoading variant="rows" /> : (
          <AdminTable headers={['Request ID', 'Order ID', 'Customer', 'Reason', 'Amount', 'Status', 'Requested', '']}>
            {filtered.map((r) => (
              <tr key={r.id} className="transition hover:bg-black/[0.02]">
                <Td className="font-mono font-bold">{r.id}</Td>
                <Td className="font-mono text-[11px]">{r.orderId}</Td>
                <Td>{r.customerName}</Td>
                <Td className="text-black/60">{r.reason}</Td>
                <Td className="font-mono">{r.refundAmount ? `৳${r.refundAmount.toLocaleString()}` : '—'}</Td>
                <Td><StatusBadge status={r.status} /></Td>
                <Td className="whitespace-nowrap text-black/50">{new Date(r.requestedAt).toLocaleDateString()}</Td>
                <Td>
                  <button onClick={() => setViewing(r)} className="text-black/40 hover:text-black">
                    <Eye size={15} strokeWidth={1.75} />
                  </button>
                </Td>
              </tr>
            ))}
          </AdminTable>
        )}

        {/* Detail Drawer */}
        {viewing && (
          <div data-lenis-prevent="true" className="fixed inset-0 z-50 overscroll-contain flex justify-end bg-ink/55">
            <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-pop overscroll-contain">
              <div className="flex items-center justify-between border-b border-ink/20 px-6 py-4">
                <div>
                  <h3 className="text-[13px] font-semibold text-black">Return Request</h3>
                  <p className="font-mono text-sm font-bold text-black">{viewing.id}</p>
                </div>
                <button onClick={() => { setViewing(null); setShowApprove(false); setShowReject(false); }} className="text-black/50 hover:text-black">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 space-y-5 p-6">
                <div>
                  <p className="mb-2 text-xs font-semibold text-black/50">Status</p>
                  <StatusBadge status={viewing.status} />
                </div>

                <div className="border border-ink/12 p-4 space-y-1">
                  <p className="mb-1 text-xs font-semibold text-black/50">Order & Customer</p>
                  <p className="font-mono text-[13px] font-bold text-black">{viewing.orderId}</p>
                  <p className="text-[13px] text-black">{viewing.customerName}</p>
                  <p className="break-all text-[12px] text-black/60">{viewing.customerEmail}</p>
                  <p className="text-[12px] text-black/60">Original payment: {viewing.originalPaymentMethod}</p>
                </div>

                <div className="border border-ink/12 p-4 space-y-3">
                  <p className="text-xs font-semibold text-black/50">Items in Question</p>
                  {viewing.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 text-[13px]">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-black">{item.name}</p>
                        <p className="truncate text-[11px] text-black/50">{item.color} · {item.size} · Qty {item.quantity}</p>
                      </div>
                      <p className="shrink-0 font-mono text-black">৳{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>

                <div className="border border-ink/12 p-4 space-y-2">
                  <p className="text-xs font-semibold text-black/50">Reason</p>
                  <p className="text-[13px] font-bold text-black">{viewing.reason}</p>
                  <p className="text-[12px] text-black/60">{viewing.details}</p>
                </div>

                {/* Actions */}
                {viewing.status === 'Pending Review' && (
                  <div className="space-y-3">
                    {!showApprove && !showReject && (
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <AdminBtn onClick={openApprove} className="flex-1 justify-center">
                          <CheckCircle2 size={13} strokeWidth={1.75} /> Approve
                        </AdminBtn>
                        <AdminBtn variant="danger" onClick={openReject} className="flex-1 justify-center">
                          <XCircle size={13} strokeWidth={1.75} /> Reject
                        </AdminBtn>
                      </div>
                    )}

                    {showApprove && (
                      <div className="space-y-2 border border-ink/20 p-4">
                        <p className="text-xs font-semibold text-black/70">Select Refund Method</p>
                        {viewing.originalPaymentMethod === 'Cash on Delivery' && (
                          <p className="flex items-start gap-1.5 text-[10px] text-ochre">
                            <AlertCircle size={12} strokeWidth={1.75} className="mt-0.5 flex-shrink-0" />
                            This order was paid Cash on Delivery — Gateway Reversal isn&apos;t available since no gateway transaction exists to reverse.
                          </p>
                        )}
                        <AdminSelect
                          aria-label="Refund method"
                          value={refundMethod}
                          onChange={(e) => setRefundMethod(e.target.value)}
                          className="w-full"
                        >
                          <option value="">Select method…</option>
                          {getAllowedRefundMethods(viewing.originalPaymentMethod).map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </AdminSelect>
                        <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                          <AdminBtn variant="ghost" onClick={() => setShowApprove(false)} className="flex-1 justify-center">Cancel</AdminBtn>
                          <AdminBtn loading={pending === 'approve'} disabled={Boolean(pending)} onClick={handleApproveSubmit} className="flex-1 justify-center">Confirm Approval</AdminBtn>
                        </div>
                      </div>
                    )}

                    {showReject && (
                      <div className="space-y-2 border-2 border-danger p-4">
                        <p className="text-xs font-semibold text-danger">Reason for Rejection</p>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          rows={3}
                          placeholder="Explain why this request doesn't qualify…"
                          className="field text-[13.5px] w-full"
                        />
                        <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                          <AdminBtn variant="ghost" onClick={() => setShowReject(false)} className="flex-1 justify-center">Cancel</AdminBtn>
                          <AdminBtn variant="danger" loading={pending === 'reject'} disabled={Boolean(pending)} onClick={handleRejectSubmit} className="flex-1 justify-center">Confirm Rejection</AdminBtn>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {viewing.status === 'Approved' && (
                  <div className="border border-ink/20 p-4 space-y-2">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-black/70">
                      <Wallet size={12} strokeWidth={1.75} /> Refund pending — {viewing.refundMethod}
                    </p>
                    <p className="text-[12px] text-black/60">
                      ৳{viewing.refundAmount?.toLocaleString()} approved. Once the {viewing.refundMethod.toLowerCase()} is completed outside MedBid Solutions, mark it here.
                    </p>
                    <AdminBtn loading={pending === 'refund'} disabled={Boolean(pending)} onClick={handleMarkRefunded} className="w-full justify-center">Mark Refund Completed</AdminBtn>
                  </div>
                )}

                {isTerminal(viewing.status) && (
                  <div className="border border-ink/15 bg-black/[0.02] p-4 text-[12px] text-black/60">
                    This request has reached a terminal state
                    {viewing.reviewedBy && <> — reviewed by <strong className="text-black">{viewing.reviewedBy}</strong></>}.
                  </div>
                )}

                {/* History */}
                <div>
                  <p className="mb-2 text-xs font-semibold text-black/50">History</p>
                  <div className="space-y-2 border-l border-ink/20 pl-4">
                    {viewing.history.map((h, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-ink" />
                        <p className="text-[12px] font-bold text-black">{h.action}</p>
                        <p className="text-[11px] text-black/50">{h.note} — {h.by}</p>
                        <p className="text-[10px] text-black/35">{new Date(h.at).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

ReturnsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
