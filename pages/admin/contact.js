// pages/admin/contact.js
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
  AdminLoading
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Eye, X, Mail, Phone, Send, UserCheck } from 'lucide-react';
import { INQUIRY_STATUSES } from '@/data/admin/inquiriesData';
import axios from 'axios';

// NOTE (MVP Step 1 — Frontend): Local state only, seeded with mock inquiries
// — nothing persists across a refresh, and "Send Reply" is simulated. Real
// persistence needs the contact_inquiries table from the DB Design doc
// (Step 2/Database) and a real submission endpoint for the public /contact
// form (Step 3/Backend). The reply action is designed to plug directly
// into lib/email/emails.js's existing sendContactReplyEmail() function,
// which is already built for exactly this but currently unused.
export default function ContactInquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewing, setViewing] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const filtered = useMemo(() => {
    return inquiries
      .filter((i) => {
        const s = search.toLowerCase();
        const matchSearch = i.name.toLowerCase().includes(s) || i.email.toLowerCase().includes(s) || i.subject.toLowerCase().includes(s);
        const matchStatus = filterStatus === 'all' || i.status === filterStatus;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [inquiries, search, filterStatus]);

  const counts = {
    Open: inquiries.filter((i) => i.status === 'Open').length,
    'In Progress': inquiries.filter((i) => i.status === 'In Progress').length,
    Resolved: inquiries.filter((i) => i.status === 'Resolved').length,
  };

  const fetchInquiries = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/api/admin/contact');
      setInquiries(res.data);
    } catch (err) {
      toast.error('Failed to load inquiries.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const openView = (inquiry) => { setViewing(inquiry); setReplyText(''); };

  const handleAssignToSelf = async (inquiry) => {
    const toastId = toast.loading('Assigning...');
    try {
      const res = await axios.put(`/api/admin/contact/${inquiry.id}`, { assignToMe: true });
      setInquiries((prev) => prev.map((i) => (i.id === inquiry.id ? res.data : i)));
      setViewing(res.data);
      toast.success('Assigned to you.', { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign.', { id: toastId });
    }
  };

  const handleStatusChange = async (inquiry, newStatus) => {
    const toastId = toast.loading(`Marking as ${newStatus}...`);
    try {
      const res = await axios.put(`/api/admin/contact/${inquiry.id}`, { status: newStatus });
      setInquiries((prev) => prev.map((i) => (i.id === inquiry.id ? res.data : i)));
      setViewing(res.data);
      toast.success(`Marked as ${newStatus}.`, { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.', { id: toastId });
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) return toast.error('Write a reply first.');

    setIsSending(true);
    const toastId = toast.loading('Sending reply...');
    try {
      const res = await axios.post('/api/admin/contact/reply', { id: viewing.id, message: replyText.trim() });
      setInquiries((prev) => prev.map((i) => (i.id === viewing.id ? res.data : i)));
      setViewing(res.data);
      setReplyText('');
      toast.success(`Reply sent to ${viewing.email}.`, { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reply.', { id: toastId });
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <AdminPageHeader title="Contact Inquiries" subtitle={`${counts.Open} open`} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {INQUIRY_STATUSES.map((s) => (
            <AdminCard key={s} className="text-center">
              <p className="font-['Archivo'] font-extrabold text-2xl text-black">{counts[s]}</p>
              <div className="mt-2"><StatusBadge status={s === 'In Progress' ? 'pending' : s} /></div>
            </AdminCard>
          ))}
        </div>

        <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1"><AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, or subject…" /></div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[12px] focus:outline-none sm:w-44">
            <option value="all">All Statuses</option>
            {INQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </AdminCard>

        {filtered.length === 0 ? (
          <EmptyState message="No inquiries match your filters." />
        ) : (
          <AdminTable headers={['Name', 'Subject', 'Contact', 'Assigned To', 'Status', 'Received', '']}>
            {filtered.map((i) => (
              <tr key={i.id} className="transition hover:bg-black/[0.02]">
                <Td className="font-bold">{i.name}</Td>
                <Td><span className="line-clamp-1 max-w-xs">{i.subject}</span></Td>
                <Td className="text-black/60">{i.email}</Td>
                <Td className="text-black/60">{i.assignedTo || '—'}</Td>
                <Td><StatusBadge status={i.status === 'In Progress' ? 'pending' : i.status} /></Td>
                <Td className="whitespace-nowrap text-black/50">{new Date(i.createdAt).toLocaleDateString()}</Td>
                <Td>
                  <button onClick={() => openView(i)} className="text-black/40 hover:text-black">
                    <Eye size={15} strokeWidth={1.75} />
                  </button>
                </Td>
              </tr>
            ))}
          </AdminTable>
        )}

        {/* Detail Drawer */}
        {viewing && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
            <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">Inquiry</h3>
                  <p className="font-mono text-sm font-bold text-black">{viewing.id}</p>
                </div>
                <button onClick={() => setViewing(null)} className="text-black/50 hover:text-black"><X size={20} /></button>
              </div>

              <div className="flex-1 space-y-5 p-6">
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Status</p>
                  <div className="flex flex-wrap gap-2">
                    {INQUIRY_STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(viewing, s)}
                        className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] transition ${
                          viewing.status === s ? 'border-[#272930] bg-[#272930] text-white' : 'border-black/20 text-black/60 hover:border-[#272930] hover:text-black'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border border-[#272930]/20/12 p-4 space-y-2">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">From</p>
                  <p className="font-bold text-black">{viewing.name}</p>
                  <p className="flex items-center gap-1.5 text-[12px] text-black/60"><Mail size={12} strokeWidth={1.75} /> {viewing.email}</p>
                  {viewing.phone && <p className="flex items-center gap-1.5 text-[12px] text-black/60"><Phone size={12} strokeWidth={1.75} /> {viewing.phone}</p>}
                  <p className="text-[10px] text-black/40">Received {new Date(viewing.createdAt).toLocaleString()}</p>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Assignment</p>
                    {!viewing.assignedTo && (
                      <button onClick={() => handleAssignToSelf(viewing)} className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-black underline hover:text-[#B58900]">
                        <UserCheck size={11} strokeWidth={1.75} /> Assign to Me
                      </button>
                    )}
                  </div>
                  <p className="text-[13px] text-black">{viewing.assignedTo || 'Unassigned'}</p>
                </div>

                <div className="border border-[#272930]/20/12 p-4 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">{viewing.subject}</p>
                  <p className="text-[13px] leading-relaxed text-black/80">{viewing.message}</p>
                </div>

                {viewing.replies.length > 0 && (
                  <div>
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Reply History</p>
                    <div className="space-y-2">
                      {viewing.replies.map((r, i) => (
                        <div key={i} className="border border-[#272930]/20 bg-[#F5F5F5] p-3">
                          <p className="text-[12px] leading-relaxed text-black">{r.message}</p>
                          <p className="mt-1.5 text-[10px] text-black/50">{r.by} — {new Date(r.at).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {viewing.status !== 'Resolved' && (
                  <div className="space-y-2 border-t border-[#272930]/20 pt-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/70">Send Reply</p>
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={4}
                      placeholder={`Reply to ${viewing.name}…`}
                      className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none resize-none"
                    />
                    <AdminBtn onClick={handleSendReply} disabled={isSending} className="w-full justify-center">
                      <Send size={13} strokeWidth={1.75} /> {isSending ? 'Sending…' : 'Send Reply'}
                    </AdminBtn>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

ContactInquiriesPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
