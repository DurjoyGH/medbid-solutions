// components/admin/contact/SubscribersPanel.jsx — every address that subscribes,
// what it gets and whether its emails arrived.
import { useCallback, useState } from 'react';
import { AdminCard, AdminSearch } from '@/components/admin/AdminShared';
import StatusPill from '@/components/ui/StatusPill';
import { formatDate } from '@/utils/format';
import SubscriberDialog from './SubscriberDialog';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import { PERSON_STATUS, TYPE_LABELS, source } from './labels';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'subscribed', label: 'Subscribed' },
  { value: 'pending', label: 'Waiting to confirm' },
  { value: 'failed', label: 'Failed' },
  { value: 'unsubscribed', label: 'Unsubscribed' },
];

export default function SubscribersPanel() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [viewingId, setViewingId] = useState(null);
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/subscribers', { status, search: query, page, limit });
  const close = useCallback(() => setViewingId(null), []);

  return (
    <div className="space-y-4">
      <AdminCard className="space-y-3">
        <AdminSearch
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search email or name…"
        />
        <FilterChips
          label="Filter subscribers"
          options={FILTERS.map((f) => ({ ...f, count: f.value ? data?.counts[f.value] : undefined }))}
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
        emptyMessage={status || query ? 'No subscribers match.' : 'No subscribers yet.'}
      >
        <ul className="card divide-y divide-ink/[0.07] overflow-hidden">
          {data?.items.map((person) => (
            <li key={person.id}>
              <button type="button" onClick={() => setViewingId(person.id)} className="grid w-full gap-2 px-4 py-3.5 text-left transition-colors hover:bg-mist/60 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center md:gap-4">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{person.email}</span>
                  <span className="block truncate text-xs text-ink/55">{person.name ? `${person.name} · ` : ''}{source(person)}</span>
                </span>
                <span className="flex flex-wrap gap-1.5">
                  <span className="sr-only">Gets: </span>
                  {person.topics.length ? (
                    person.topics.map((topic) => (
                      <span key={topic} className="rounded-md bg-mist px-2 py-1 text-xs font-medium text-ink/75">{TYPE_LABELS[topic]}</span>
                    ))
                  ) : (
                    <span className="text-xs text-ink/45">No marketing email</span>
                  )}
                </span>
                <span className="text-xs text-ink/60">
                  {person.sent} sent
                  {person.failed > 0 && <span className="font-semibold text-danger"> · {person.failed} failed</span>}
                  {person.lastSentAt && <span className="block text-ink/45">Last on {formatDate(person.lastSentAt)}</span>}
                </span>
                <span className="md:justify-self-end">
                  <StatusPill status={PERSON_STATUS[person.status].tone} className="!normal-case">{PERSON_STATUS[person.status].label}</StatusPill>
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

      {viewingId && <SubscriberDialog key={viewingId} id={viewingId} onClose={close} onChanged={reload} />}
    </div>
  );
}
