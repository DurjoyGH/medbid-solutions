// components/admin/contact/AnnouncementsPanel.jsx — new products and coupons that
// can be emailed: how far each one got, and sending to those still waiting.
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { RefreshCw, Send } from 'lucide-react';
import { AdminBtn } from '@/components/admin/AdminShared';
import useConfirm from '@/hooks/useConfirm';
import { formatDate } from '@/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import { TYPE_LABELS } from './labels';
import useApi from '@/components/admin/lists/useApi';

const URL = '/api/admin/subscribers/campaigns';
const FILTERS = [
  { value: '', label: 'All' },
  { value: 'newArrivals', label: TYPE_LABELS.newArrivals },
  { value: 'promotions', label: TYPE_LABELS.promotions },
];

const people = (n) => `${n} subscriber${n === 1 ? '' : 's'}`;

function Progress({ item }) {
  if (item.problem) return <p className="text-xs text-ink/55">{item.sent} sent · Cannot be sent now: {item.problem}</p>;
  if (!item.subscribers) return <p className="text-xs text-ink/55">Nobody subscribes to these emails yet.</p>;
  return (
    <p className="text-xs text-ink/60">
      {item.sent} sent · {item.waiting} not sent yet
      {item.failed > 0 && <span className="font-semibold text-danger"> · {item.failed} failed</span>}
    </p>
  );
}

export default function AnnouncementsPanel() {
  const [type, setType] = useState('');
  const [busy, setBusy] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const { data, error, isLoading, reload } = useApi(URL, { type, page, limit });
  const { confirmAction, ConfirmModal } = useConfirm();
  const items = data?.items || [];

  const send = async (item, key) => {
    setBusy(key);
    try {
      const res = await axios.post(URL, { type: item.type, itemId: item.id });
      toast.success(`${res.data.message} Press Refresh in a moment to see the result.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send the email.');
    } finally {
      setBusy('');
      reload();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          label="Filter by email type"
          options={FILTERS}
          value={type}
          onChange={(value) => {
            setType(value);
            setPage(1);
          }}
        />
        <AdminBtn variant="ghost" onClick={reload} disabled={isLoading}>
          <RefreshCw size={14} aria-hidden="true" className={isLoading ? 'animate-spin' : ''} /> Refresh
        </AdminBtn>
      </div>

      <ListState
        data={data}
        error={error}
        isLoading={isLoading}
        onRetry={reload}
        isEmpty={!items.length}
        emptyMessage="Nothing to announce. Mark a product “New Arrival” or create a coupon."
      >
        <ul className="card divide-y divide-ink/[0.07] overflow-hidden">
          {items.map((item) => {
            const key = `${item.type}:${item.id}`;
            return (
              <li key={key} className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-ink/55">
                    {TYPE_LABELS[item.type]} · {item.announcedAt ? `Announced ${formatDate(item.announcedAt)}` : 'Not announced yet'}
                  </p>
                  <Progress item={item} />
                </div>
                {!item.problem && item.waiting > 0 && (
                  <AdminBtn
                    variant="ghost"
                    className="shrink-0 self-start sm:self-center"
                    disabled={Boolean(busy) || !item.canSend}
                    title={item.canSend ? undefined : 'Your role cannot send this kind of email.'}
                    onClick={() =>
                      confirmAction({
                        title: 'Send this email?',
                        message: `${item.title} will be emailed to ${people(item.waiting)} who have not received it.`,
                        confirmText: 'Send email',
                        onConfirm: () => send(item, key),
                      })
                    }
                  >
                    {busy !== key && <Send size={13} aria-hidden="true" />} {busy === key ? 'Starting…' : `Send to ${item.waiting}`}
                  </AdminBtn>
                )}
              </li>
            );
          })}
        </ul>
      </ListState>

      <ListFooter
        data={data}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setLimit(size);
          setPage(1);
        }}
      />
      <ConfirmModal />
    </div>
  );
}
