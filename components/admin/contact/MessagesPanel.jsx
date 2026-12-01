// components/admin/contact/MessagesPanel.jsx — messages from the contact form.
import { useCallback, useState } from 'react';
import { AdminCard, AdminSearch, StatusBadge } from '@/components/admin/AdminShared';
import { INQUIRY_STATUSES } from '@/lib/contact/schema';
import { formatDate } from '@/utils/format';
import MessageDialog from './MessageDialog';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

export default function MessagesPanel() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [viewing, setViewing] = useState(null);
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/contact', { status, search: query, page, limit });

  const close = useCallback(() => setViewing(null), []);
  const onChanged = useCallback(
    (inquiry) => {
      setViewing(inquiry);
      reload();
    },
    [reload]
  );

  const counts = data?.counts;
  const chips = [
    { value: '', label: 'All', count: counts && Object.values(counts).reduce((sum, n) => sum + n, 0) },
    ...INQUIRY_STATUSES.map((s) => ({ value: s, label: s, count: counts?.[s] })),
  ];

  return (
    <div className="space-y-4">
      <AdminCard className="space-y-3">
        <AdminSearch
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search name, email, phone or subject…"
        />
        <FilterChips
          label="Filter by status"
          options={chips}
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
        emptyMessage={status || query ? 'No messages match.' : 'No messages yet.'}
      >
        <ul className="card divide-y divide-ink/[0.07] overflow-hidden">
          {data?.items.map((inquiry) => (
            <li key={inquiry.id}>
              <button type="button" onClick={() => setViewing(inquiry)} className="grid w-full gap-2 px-4 py-3.5 text-left transition-colors hover:bg-mist/60 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{inquiry.subject}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-ink/55">{inquiry.message}</span>
                  <span className="mt-1 block truncate text-xs text-ink/55">
                    <span className="font-semibold text-ink/75">{inquiry.name}</span> · {inquiry.email}
                    {inquiry.assignedTo ? ` · ${inquiry.assignedTo}` : ''}
                  </span>
                </span>
                <span className="flex items-center gap-3 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5">
                  <StatusBadge status={inquiry.status} />
                  <span className="whitespace-nowrap text-xs text-ink/50">{formatDate(inquiry.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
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

      {viewing && <MessageDialog key={viewing.id} inquiry={viewing} onClose={close} onChanged={onChanged} />}
    </div>
  );
}
