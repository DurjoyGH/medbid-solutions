// pages/admin/audit-logs.js
import { useState, useMemo, useEffect } from 'react';
import Head from 'next/head';
import {
  AdminPageHeader,
  AdminCard,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  EmptyState,
  AdminLoading
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { CheckCircle2, XCircle, X } from 'lucide-react';
import { ACTION_CATEGORIES } from '@/data/admin/auditLogsData';
import axios from 'axios';
import { toast } from 'sonner';

// NOTE (MVP Step 1 — Frontend): Login Activity is mock data shaped exactly
// like the real models/LoginActivity schema, which already gets populated
// on every admin login attempt (see [...nextauth].js). Wiring this tab to
// real data in Step 3 is a GET endpoint away. The Action Audit Log tab
// (catalog edits, refund approvals, role changes) has no real model yet —
// that's the DB Design doc's admin_audit_logs table, Step 2/3 work.
export default function AuditLogsPage() {
  const [activeTab, setActiveTab] = useState('login');
  const [loginActivity, setLoginActivity] = useState([]);
  const [actionLogs, setActionLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [loginSearch, setLoginSearch] = useState('');
  const [loginResultFilter, setLoginResultFilter] = useState('all');

  const [actionSearch, setActionSearch] = useState('');
  const [actionCategoryFilter, setActionCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get('/api/admin/audit-logs');
        setLoginActivity(res.data.loginActivity);
        setActionLogs(res.data.actionLogs);
      } catch (err) {
        toast.error('Failed to load audit logs.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredLogins = useMemo(() => {
    return loginActivity
      .filter((l) => {
        const matchSearch = l.email.toLowerCase().includes(loginSearch.toLowerCase());
        const matchResult = loginResultFilter === 'all' || (loginResultFilter === 'success' ? l.success : !l.success);
        return matchSearch && matchResult;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [loginActivity, loginSearch, loginResultFilter]);

  const filteredActions = useMemo(() => {
    return actionLogs
      .filter((a) => {
        const s = actionSearch.toLowerCase();
        const matchSearch = a.adminName.toLowerCase().includes(s) || a.targetId.toLowerCase().includes(s) || a.action.toLowerCase().includes(s);
        const matchCategory = actionCategoryFilter === 'all' || a.action.startsWith(actionCategoryFilter);
        const actionDate = new Date(a.createdAt);
        const matchFrom = !dateFrom || actionDate >= new Date(dateFrom);
        const matchTo = !dateTo || actionDate <= new Date(dateTo + 'T23:59:59');
        return matchSearch && matchCategory && matchFrom && matchTo;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [actionLogs, actionSearch, actionCategoryFilter, dateFrom, dateTo]);

  const failedLoginCount = loginActivity.filter((l) => !l.success).length;

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <AdminPageHeader title="Audit Logs" subtitle={`${actionLogs.length} recorded actions, ${failedLoginCount} failed login attempts`} />

        <div className="flex gap-0 overflow-x-auto border-b border-[#272930]/20">
          {['login', 'actions'].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`whitespace-nowrap px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] transition ${
                activeTab === t ? 'border-b border-[#272930]/20 bg-black text-white' : 'text-black/50 hover:bg-black/5 hover:text-black'
              }`}
              style={activeTab === t ? { marginBottom: '-2px' } : {}}
            >
              {t === 'login' ? 'Login Activity' : 'Action Audit Log'}
            </button>
          ))}
        </div>

        {/* ---------------- Login Activity ---------------- */}
        {activeTab === 'login' && (
          <div className="space-y-5">
            <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1"><AdminSearch value={loginSearch} onChange={(e) => setLoginSearch(e.target.value)} placeholder="Search by email…" /></div>
              <select value={loginResultFilter} onChange={(e) => setLoginResultFilter(e.target.value)} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[12px] focus:outline-none sm:w-44">
                <option value="all">All Attempts</option>
                <option value="success">Successful</option>
                <option value="failed">Failed</option>
              </select>
            </AdminCard>

            {filteredLogins.length === 0 ? (
              <EmptyState message="No login activity found." />
            ) : (
              <AdminTable headers={['Result', 'Email', 'IP Address', 'Device', 'Reason', 'Time']}>
                {filteredLogins.map((l) => (
                  <tr key={l.id} className="transition hover:bg-black/[0.02]">
                    <Td>
                      {l.success ? (
                        <span className="flex items-center gap-1.5 text-[#2E6B34]"><CheckCircle2 size={14} strokeWidth={1.75} /> Success</span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-[#B3261E]"><XCircle size={14} strokeWidth={1.75} /> Failed</span>
                      )}
                    </Td>
                    <Td className="font-bold">{l.email}</Td>
                    <Td className="font-mono text-[11px] text-black/60">{l.ipAddress}</Td>
                    <Td className="text-black/60">{l.browser} / {l.os} ({l.deviceType})</Td>
                    <Td className="text-black/50">{l.reason || '—'}</Td>
                    <Td className="whitespace-nowrap text-black/50">{new Date(l.createdAt).toLocaleString()}</Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </div>
        )}

        {/* ---------------- Action Audit Log ---------------- */}
        {activeTab === 'actions' && (
          <div className="space-y-5">
            <AdminCard className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex-1"><AdminSearch value={actionSearch} onChange={(e) => setActionSearch(e.target.value)} placeholder="Search by admin, action, or target ID…" /></div>
              <select value={actionCategoryFilter} onChange={(e) => setActionCategoryFilter(e.target.value)} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[12px] focus:outline-none lg:w-44">
                <option value="all">All Categories</option>
                {ACTION_CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full border border-[#272930]/20 bg-white px-2 py-2.5 text-[12px] focus:outline-none sm:w-auto" />
                <span className="hidden text-[11px] text-black/40 sm:inline">to</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full border border-[#272930]/20 bg-white px-2 py-2.5 text-[12px] focus:outline-none sm:w-auto" />
              </div>
            </AdminCard>

            {filteredActions.length === 0 ? (
              <EmptyState message="No actions match your filters." />
            ) : (
              <AdminTable headers={['Admin', 'Action', 'Target', 'Time', '']}>
                {filteredActions.map((a) => (
                  <tr key={a.id} className="transition hover:bg-black/[0.02]">
                    <Td className="font-bold">{a.adminName}</Td>
                    <Td><span className="font-mono text-[11px]">{a.action}</span></Td>
                    <Td><span className="text-black/70">{a.targetEntity}</span> <span className="font-mono text-[11px] text-black/50">{a.targetId}</span></Td>
                    <Td className="whitespace-nowrap text-black/50">{new Date(a.createdAt).toLocaleString()}</Td>
                    <Td>
                      <button onClick={() => setViewing(a)} className="text-[10px] font-bold uppercase tracking-[0.1em] text-black/50 underline hover:text-black">
                        View Changes
                      </button>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
            )}
          </div>
        )}

        {/* Diff Drawer */}
        {viewing && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
            <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">Action Detail</h3>
                <button onClick={() => setViewing(null)} className="text-black/50 hover:text-black"><X size={20} /></button>
              </div>

              <div className="flex-1 space-y-5 p-6">
                <div className="border border-[#272930]/20/12 p-4 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Action</p>
                  <p className="font-mono font-bold text-black">{viewing.action}</p>
                  <p className="text-[12px] text-black/60">by {viewing.adminName}</p>
                  <p className="text-[11px] text-black/40">{new Date(viewing.createdAt).toLocaleString()}</p>
                </div>

                <div className="border border-[#272930]/20/12 p-4 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Target</p>
                  <p className="text-[13px] text-black">{viewing.targetEntity}</p>
                  <p className="font-mono text-[12px] text-black/60">{viewing.targetId}</p>
                </div>

                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Previous Value</p>
                  <pre className="overflow-x-auto border-2 border-[#B3261E]/30 bg-[#B3261E]/5 p-3 text-[11px] text-black/80">
                    {viewing.previousValue ? JSON.stringify(viewing.previousValue, null, 2) : '(none — newly created)'}
                  </pre>
                </div>

                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">New Value</p>
                  <pre className="overflow-x-auto border-2 border-[#2E6B34]/30 bg-[#2E6B34]/5 p-3 text-[11px] text-black/80">
                    {JSON.stringify(viewing.newValue, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

AuditLogsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
