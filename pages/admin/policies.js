// pages/admin/policies.js — edits the text of the public information pages. Each
// page is saved on its own; the website shows a change as soon as it is saved.
import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { toast } from 'sonner';
import { AdminPageHeader, AdminSelect } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import ContentEditor from '@/components/admin/content/ContentEditor';
import { CONTENT_PAGES, findContentPage } from '@/lib/content/schema';
import { TOKENS } from '@/lib/content/tokens';
import { formatDate } from '@/utils/format';

const API = '/api/admin/policies';

function TokenHelp({ values }) {
  const copy = async (token) => {
    try {
      await navigator.clipboard.writeText(token);
      toast.success(`${token} copied. Paste it into your text.`);
    } catch {
      toast.error('Could not copy. Type it as shown.');
    }
  };
  return (
    <details className="card p-4 sm:p-5">
      <summary className="cursor-pointer rounded-md text-sm font-semibold text-ink">Automatic values you can use in any text</summary>
      <p className="mt-2 text-[13px] text-ink/60">Write one of these words and the website shows the current value from Settings in its place.</p>
      <ul className="mt-3 divide-y divide-ink/10">
        {Object.entries(TOKENS).map(([name, token]) => (
          <li key={name} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-start sm:gap-4">
            <button type="button" onClick={() => copy(`{${name}}`)} className="w-fit shrink-0 rounded-md bg-mist px-2 py-1 font-mono text-xs text-ink transition-colors hover:bg-signal/40 sm:w-52 sm:text-left" translate="no">
              {`{${name}}`}
            </button>
            <p className="min-w-0 text-[13px] text-ink/70">
              {token.label}
              <span className="block break-words text-ink/50">Now: {values?.[name]}</span>
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function PoliciesAdminPage() {
  const router = useRouter();
  const key = findContentPage(router.query.page) ? router.query.page : CONTENT_PAGES[0].key;
  const page = findContentPage(key);
  const [overview, setOverview] = useState({});

  const loadOverview = useCallback(() => {
    axios.get(API).then(({ data }) => setOverview(Object.fromEntries(data.pages.map((p) => [p.key, p])))).catch(() => {});
  }, []);
  useEffect(() => { loadOverview(); }, [loadOverview]);

  const choose = (pageKey) => {
    if (pageKey !== key) router.push({ pathname: router.pathname, query: { page: pageKey } }, undefined, { shallow: true }).catch(() => {});
  };
  const editedNote = (info) => (info?.updatedAt ? `Edited ${formatDate(info.updatedAt)}` : 'Not edited yet');

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-6xl">
        <AdminPageHeader title="Policies & FAQs" subtitle="The words on your public information pages. A change shows on the website as soon as you save." />

        <div className="mb-4 lg:hidden">
          <AdminSelect aria-label="Page to edit" value={key} onChange={(e) => choose(e.target.value)} className="w-full">
            {CONTENT_PAGES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
          </AdminSelect>
        </div>

        <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-6">
          <nav aria-label="Pages" className="sticky top-0 hidden space-y-1 lg:block">
            {CONTENT_PAGES.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => choose(p.key)}
                aria-current={p.key === key ? 'page' : undefined}
                className={`block w-full rounded-lg px-3 py-2.5 text-left transition-colors ${p.key === key ? 'bg-ink text-white' : 'text-ink hover:bg-white'}`}
              >
                <span className="block text-sm font-semibold">{p.label}</span>
                <span className={`block text-xs ${p.key === key ? 'text-white/60' : 'text-ink/50'}`}>{editedNote(overview[p.key])}</span>
              </button>
            ))}
          </nav>

          <div className="min-w-0">
            {router.isReady ? (
              <ContentEditor
                key={key}
                page={page}
                endpoint={`${API}/${key}`}
                note={page.dated ? 'The “Last Updated” month on the page changes when you save new text.' : null}
                before={(data) => <TokenHelp values={data.tokens} />}
                onSaved={loadOverview}
              />
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}

PoliciesAdminPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
