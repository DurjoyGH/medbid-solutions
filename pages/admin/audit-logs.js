// pages/admin/audit-logs.js — who did what, and who tried to sign in.
import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminBtn, AdminSearch, AdminTable, Td, EmptyState, AdminLoading, AdminSelect } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import Pagination from '@/components/products/pagination/Pagination';
import Modal from '@/components/ui/Modal';
import { formatDateTime } from '@/utils/format';

const TABS = [
  { id: 'actions', label: 'Admin actions' },
  { id: 'logins', label: 'Login activity' },
];
const NO_FILTERS = { search: '', category: '', result: '', from: '', to: '' };

/** "account.password_link_sent" -> "Account password link sent" */
const readable = (value) => {
  const text = String(value || '').replace(/[._]/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function ValueBlock({ title, value, tone }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-ink/55">{title}</p>
      <pre className={`whitespace-pre-wrap break-words rounded-lg border p-3 font-mono text-xs text-ink/80 ${tone}`}>
        {value ? JSON.stringify(value, null, 2) : '—'}
      </pre>
    </div>
  );
}

export default function AuditLogsPage() {
  const [tab, setTab] = useState('actions');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [search, setSearch] = useState(''); // what is typed; applied after a pause
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState('20');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    if (search === filters.search) return undefined;
    const timer = setTimeout(() => {
      setFilters((f) => ({ ...f, search }));
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search, filters.search]);

  useEffect(() => {
    const controller = new AbortController(); // a slow old reply must not replace a newer one
    setIsLoading(true);
    const params = Object.fromEntries(Object.entries({ ...filters, tab, page, limit }).filter(([, value]) => value !== ''));

    axios
      .get('/api/admin/audit-logs', { params, signal: controller.signal })
      .then((res) => {
        setData({ ...res.data, tab });
        setError('');
        setIsLoading(false);
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setError(err.response?.data?.message || 'Failed to load the logs.');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [tab, filters, page, limit, reloadKey]);

  const apply = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };

  const reset = useCallback(() => {
    setFilters(NO_FILTERS);
    setSearch('');
    setPage(1);
  }, []);

  const changeTab = (next) => {
    setTab(next);
    setData(null);
    reset();
  };

  const closeDetail = useCallback(() => setViewing(null), []);

  const ready = data?.tab === tab;
  const filtered = Object.values(filters).some(Boolean);
  const first = ready && data.total ? (data.page - 1) * Number(limit) + 1 : 0;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-6xl space-y-5">
        <AdminPageHeader
          title="Audit Logs"
          subtitle={ready && tab === 'logins' ? `${data.failedToday} failed sign-in(s) in the last 24 hours` : 'Read-only record of admin activity'}
          action={<AdminBtn variant="ghost" onClick={() => setReloadKey((k) => k + 1)} disabled={isLoading}><RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh</AdminBtn>}
        />

        <div role="tablist" className="flex gap-1 border-b border-ink/10">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => changeTab(t.id)}
              className={`relative h-11 px-4 text-sm font-semibold transition-colors ${tab === t.id ? 'text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-signal' : 'text-ink/55 hover:text-ink'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <AdminCard className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1">
            <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tab === 'actions' ? 'Search admin, action or target…' : 'Search email or IP address…'} />
          </div>
          {tab === 'actions' ? (
            <AdminSelect aria-label="Category" value={filters.category} onChange={(e) => apply({ category: e.target.value })} className="w-full lg:w-44">
              <option value="">All categories</option>
              {(data?.categories || []).map((c) => <option key={c} value={c}>{readable(c)}</option>)}
            </AdminSelect>
          ) : (
            <AdminSelect aria-label="Result" value={filters.result} onChange={(e) => apply({ result: e.target.value })} className="w-full lg:w-44">
              <option value="">All attempts</option>
              <option value="success">Successful</option>
              <option value="failed">Failed</option>
            </AdminSelect>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input type="date" aria-label="From date" value={filters.from} max={filters.to || undefined} onChange={(e) => apply({ from: e.target.value })} className="field h-10 w-full text-[13.5px] sm:w-auto" />
            <span className="hidden text-xs text-ink/45 sm:inline">to</span>
            <input type="date" aria-label="To date" value={filters.to} min={filters.from || undefined} onChange={(e) => apply({ to: e.target.value })} className="field h-10 w-full text-[13.5px] sm:w-auto" />
          </div>
          {filtered && <button type="button" onClick={reset} className="text-[13px] font-semibold text-ink/55 underline underline-offset-4 hover:text-ink">Clear</button>}
        </AdminCard>

        {error ? (
          <AdminCard className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-danger" role="alert">{error}</p>
            <AdminBtn variant="ghost" onClick={() => setReloadKey((k) => k + 1)}>Try again</AdminBtn>
          </AdminCard>
        ) : !ready ? (
          <AdminLoading variant="rows" />
        ) : data.items.length === 0 ? (
          <EmptyState message={filtered ? 'Nothing matches these filters.' : 'Nothing recorded yet.'} />
        ) : (
          <div className={isLoading ? 'opacity-60' : ''} aria-busy={isLoading}>
            {tab === 'actions' ? (
              <AdminTable headers={['Admin', 'Action', 'Target', 'Time', '']}>
                {data.items.map((a) => (
                  <tr key={a.id}>
                    <Td className="font-semibold">{a.adminName}</Td>
                    <Td>{readable(a.action)}</Td>
                    <Td><span className="text-ink/70">{a.targetEntity}</span> <span className="break-all font-mono text-xs text-ink/50">{a.targetId}</span></Td>
                    <Td className="whitespace-nowrap text-ink/55">{formatDateTime(a.createdAt)}</Td>
                    <Td><button type="button" onClick={() => setViewing(a)} className="whitespace-nowrap text-[13px] font-semibold text-ink/60 underline underline-offset-4 hover:text-ink">Details</button></Td>
                  </tr>
                ))}
              </AdminTable>
            ) : (
              <AdminTable headers={['Result', 'Email', 'IP address', 'Device', 'Reason', 'Time']}>
                {data.items.map((l) => (
                  <tr key={l.id}>
                    <Td>
                      <span className={`flex items-center gap-1.5 font-semibold ${l.success ? 'text-success' : 'text-danger'}`}>
                        {l.success ? <CheckCircle2 size={14} aria-hidden="true" /> : <XCircle size={14} aria-hidden="true" />}
                        {l.success ? 'Success' : 'Failed'}
                      </span>
                    </Td>
                    <Td className="font-semibold">{l.email}</Td>
                    <Td className="font-mono text-xs text-ink/60">{l.ipAddress}</Td>
                    <Td className="whitespace-nowrap text-ink/60">{l.browser} · {l.os} · {l.deviceType}</Td>
                    <Td className="text-ink/55">{l.reason || '—'}</Td>
                    <Td className="whitespace-nowrap text-ink/55">{formatDateTime(l.createdAt)}</Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </div>
        )}

        {ready && !error && data.total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="tabular text-[13px] text-ink/55" aria-live="polite">Showing {first}–{first + data.items.length - 1} of {data.total}</p>
            <div className="[&>nav]:mt-0">
              <Pagination currentPage={data.page} totalPages={data.totalPages} onPageChange={setPage} />
            </div>
            <AdminSelect aria-label="Rows per page" value={limit} onChange={(e) => { setLimit(e.target.value); setPage(1); }} className="w-32">
              <option value="10">10 per page</option>
              <option value="20">20 per page</option>
              <option value="50">50 per page</option>
            </AdminSelect>
          </div>
        )}

        <Modal open={Boolean(viewing)} onClose={closeDetail} title={viewing ? readable(viewing.action) : ''} description={viewing ? `${viewing.adminName} · ${formatDateTime(viewing.createdAt)}` : ''}>
          {viewing && (
            <div className="space-y-4">
              <p className="break-all text-sm text-ink/70"><strong className="text-ink">{viewing.targetEntity}:</strong> {viewing.targetId}</p>
              <ValueBlock title="Before" value={viewing.previousValue} tone="border-danger/25 bg-danger/5" />
              <ValueBlock title="After" value={viewing.newValue} tone="border-success/25 bg-success/5" />
            </div>
          )}
        </Modal>
      </div>
    </>
  );
}

AuditLogsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
