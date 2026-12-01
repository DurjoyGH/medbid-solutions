// components/admin/contact/MessageDialog.jsx — one message: read, assign, set
// its status and reply by email.
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Mail, Phone, Send, UserCheck } from 'lucide-react';
import { AdminBtn, AdminField, AdminTextarea } from '@/components/admin/AdminShared';
import Modal from '@/components/ui/Modal';
import { CONTACT_LIMITS, INQUIRY_STATUSES } from '@/lib/contact/schema';
import { formatDateTime } from '@/utils/format';
import { FilterChips } from '@/components/admin/lists/ListParts';

const link = 'inline-flex min-w-0 items-center gap-1.5 break-all underline decoration-ink/20 underline-offset-4 hover:decoration-signal';

export default function MessageDialog({ inquiry, onClose, onChanged }) {
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState('');

  const run = async (name, request, success) => {
    setBusy(name);
    try {
      const { data } = await request();
      onChanged(data);
      toast.success(success);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
      return false;
    } finally {
      setBusy('');
    }
  };

  const url = `/api/admin/contact/${inquiry.id}`;
  const setStatus = (status) => status !== inquiry.status && run('status', () => axios.put(url, { status }), `Marked as ${status}.`);
  const assign = () => run('assign', () => axios.put(url, { assignToMe: true }), 'Assigned to you.');
  const send = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return toast.error('Write a reply first.');
    // The text stays in the box unless the email was accepted.
    if (await run('reply', () => axios.post(`${url}/reply`, { message: reply }), `Reply sent to ${inquiry.email}.`)) setReply('');
    return undefined;
  };

  return (
    <Modal open onClose={onClose} size="lg" title={inquiry.subject} description={`From ${inquiry.name} · ${formatDateTime(inquiry.createdAt)}`}>
      <div className="space-y-5">
        <div className="flex flex-col gap-1.5 text-sm text-ink/70 sm:flex-row sm:flex-wrap sm:gap-5">
          <a href={`mailto:${inquiry.email}`} className={link}><Mail size={14} aria-hidden="true" className="shrink-0" /> {inquiry.email}</a>
          {inquiry.phone && <a href={`tel:${inquiry.phone.replace(/[^+\d]/g, '')}`} className={link}><Phone size={14} aria-hidden="true" className="shrink-0" /> {inquiry.phone}</a>}
        </div>

        <p className="whitespace-pre-wrap break-words rounded-xl bg-mist p-4 text-sm leading-relaxed text-ink">{inquiry.message}</p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterChips label="Status" options={INQUIRY_STATUSES.map((s) => ({ value: s, label: s }))} value={inquiry.status} onChange={setStatus} />
          <p className="text-[13px] text-ink/60">
            {inquiry.assignedTo ? <>Assigned to <strong className="text-ink">{inquiry.assignedTo}</strong></> : (
              <button type="button" onClick={assign} disabled={Boolean(busy)} className="inline-flex items-center gap-1.5 font-semibold text-ink underline underline-offset-4 hover:text-ochre">
                <UserCheck size={14} aria-hidden="true" /> Assign to me
              </button>
            )}
          </p>
        </div>

        {inquiry.replies.length > 0 && (
          <section aria-label="Replies sent">
            <h3 className="mb-2 text-xs font-semibold text-ink/55">Replies sent</h3>
            <ul className="space-y-2">
              {inquiry.replies.map((r, i) => (
                <li key={i} className="rounded-xl border border-ink/10 border-l-4 border-l-signal p-3">
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">{r.message}</p>
                  <p className="mt-1.5 text-xs text-ink/50">{r.by} · {formatDateTime(r.at)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {inquiry.status === 'Resolved' ? (
          <p className="text-[13px] text-ink/55">This message is resolved. Change its status to send another reply.</p>
        ) : (
          <form onSubmit={send} className="space-y-3 border-t border-ink/10 pt-4">
            <AdminField label="Reply by email" hint={`Sent in the store's email design to ${inquiry.email}. ${reply.length}/${CONTACT_LIMITS.reply}`}>
              <AdminTextarea value={reply} onChange={(e) => setReply(e.target.value)} rows={5} maxLength={CONTACT_LIMITS.reply} placeholder={`Hi ${inquiry.name}, …`} />
            </AdminField>
            <AdminBtn type="submit" loading={busy === 'reply'} disabled={Boolean(busy)}>
              {busy !== 'reply' && <Send size={14} aria-hidden="true" />} {busy === 'reply' ? 'Sending…' : 'Send reply'}
            </AdminBtn>
          </form>
        )}
      </div>
    </Modal>
  );
}
