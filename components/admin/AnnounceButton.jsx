// components/admin/AnnounceButton.jsx — one-time "email subscribers" row action.
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { MailCheck, Send } from 'lucide-react';
import { formatDate } from '@/utils/format';

export default function AnnounceButton({ endpoint, subject, audience, announcedAt, confirm, onSent, className = 'text-black/40 hover:text-black' }) {
  const [isSending, setIsSending] = useState(false);

  if (announcedAt) {
    const label = `Subscribers emailed on ${formatDate(announcedAt)}`;
    return (
      <span title={label} aria-label={label} role="img" className="flex h-9 w-9 items-center justify-center text-success">
        <MailCheck size={14} strokeWidth={1.75} aria-hidden="true" />
      </span>
    );
  }

  const send = async () => {
    setIsSending(true);
    try {
      const { data } = await axios.post(endpoint);
      toast.success(`Sending to ${data.recipients} subscriber${data.recipients === 1 ? '' : 's'}.`);
      onSent(data.announcedAt);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send the email.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <button
      type="button"
      disabled={isSending}
      title="Email subscribers"
      aria-label={`Email subscribers about ${subject}`}
      onClick={() =>
        confirm({
          title: 'Email subscribers?',
          message: `This emails everyone who subscribes to "${audience}" about ${subject}. You can follow delivery in Contact Inquiries.`,
          confirmText: 'Send email',
          onConfirm: send,
        })
      }
      className={`${className} disabled:opacity-40`}
    >
      <Send size={14} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
