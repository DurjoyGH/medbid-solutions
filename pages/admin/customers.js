// pages/admin/customers.js — everyone who has ordered or signed up: customers with
// an account, and guests. A page at a time; click a customer for everything.
import { useCallback, useState } from 'react';
import Head from 'next/head';
import { Eye } from 'lucide-react';
import { AdminCard, AdminPageHeader, AdminSearch, AdminSelect, AdminTable, StatusBadge, Td } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import CustomerDialog from '@/components/admin/customers/CustomerDialog';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import Avatar from '@/components/ui/Avatar';
import { formatDate, formatNumber, formatPrice } from '@/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const HEADERS = ['Customer', 'Phone', 'Joined', 'Orders', 'Total spent', 'Account', ''];

export default function CustomersPage() {
  const [type, setType] = useState('');
  const [verified, setVerified] = useState('');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [viewing, setViewing] = useState(null);
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/customers', { type, verified: type === 'guest' ? '' : verified, sort, search: query, page, limit });

  const close = useCallback(() => setViewing(null), []);
  const restart = (change) => (value) => {
    change(value);
    setPage(1);
  };

  const counts = data?.counts;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-7xl space-y-5">
        <AdminPageHeader
          title="Customers"
          subtitle={counts ? `${formatNumber(counts.account + counts.guest)} customers: ${formatNumber(counts.account)} registered, ${formatNumber(counts.guest)} guests` : 'People who signed up or ordered'}
        />

        <AdminCard className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1"><AdminSearch value={search} onChange={(e) => restart(setSearch)(e.target.value)} placeholder="Search by name, email or phone…" /></div>
            {type !== 'guest' && (
              <AdminSelect aria-label="Filter by account status" value={verified} onChange={(e) => restart(setVerified)(e.target.value)} className="w-full sm:w-44">
                <option value="">All accounts</option>
                <option value="verified">Verified</option>
                <option value="unverified">Not verified</option>
              </AdminSelect>
            )}
            <AdminSelect aria-label="Sort customers" value={sort} onChange={(e) => restart(setSort)(e.target.value)} className="w-full sm:w-44">
              <option value="newest">Newest first</option>
              <option value="orders">Most orders</option>
              <option value="spent">Highest spend</option>
            </AdminSelect>
          </div>
          <FilterChips
            label="Filter by customer type"
            options={[
              { value: '', label: 'All', count: counts && counts.account + counts.guest },
              { value: 'account', label: 'Registered', count: counts?.account },
              { value: 'guest', label: 'Guests', count: counts?.guest },
            ]}
            value={type}
            onChange={restart(setType)}
          />
        </AdminCard>

        <ListState
          data={data}
          error={error}
          isLoading={isLoading}
          onRetry={reload}
          isEmpty={!data?.items.length}
          emptyMessage={type || verified || query ? 'No customers match.' : 'No customers yet.'}
        >
          <AdminTable headers={HEADERS}>
            {data?.items.map((c) => (
              <tr key={c.id}>
                <Td>
                  <button type="button" onClick={() => setViewing(c.id)} className="flex min-w-0 items-center gap-3 text-left">
                    <Avatar src={c.image} name={c.name} size={38} />
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-semibold text-ink hover:underline">{c.name}</span>
                        {c.kind === 'guest' && <span className="rounded bg-signal/25 px-1.5 text-[11px] font-bold text-ochre">Guest</span>}
                      </span>
                      <span className="block max-w-[18rem] truncate text-xs text-ink/55">{c.email || 'No email'}</span>
                    </span>
                  </button>
                </Td>
                <Td className="tabular whitespace-nowrap text-ink/70">{c.phone || '—'}</Td>
                <Td className="whitespace-nowrap text-ink/65">{formatDate(c.joined)}</Td>
                <Td className="tabular font-semibold">{c.orders}</Td>
                <Td className="tabular whitespace-nowrap font-semibold">{formatPrice(c.spent)}</Td>
                <Td><StatusBadge status={c.kind === 'guest' ? 'Guest' : c.isVerified ? 'Verified' : 'Pending'} /></Td>
                <Td>
                  <button type="button" onClick={() => setViewing(c.id)} className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink" aria-label={`View ${c.name}`} title="View details">
                    <Eye size={15} aria-hidden="true" />
                  </button>
                </Td>
              </tr>
            ))}
          </AdminTable>
        </ListState>

        <ListFooter data={data} onPageChange={setPage} onPageSizeChange={restart(setLimit)} />

        {viewing && <CustomerDialog key={viewing} id={viewing} onClose={close} onChanged={reload} />}
      </div>
    </>
  );
}

CustomersPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
