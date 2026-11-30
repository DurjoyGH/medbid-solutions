// pages/admin/policies.js — edits the text of the public information pages. Each
// page is saved on its own; the website shows a change as soon as it is saved.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { toast } from 'sonner';
import { ExternalLink, Save } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminBtn, AdminSelect, SectionTitle, AdminLoading } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { EditorContext, Field, withKeys } from '@/components/admin/content/ContentFields';
import Spinner from '@/components/ui/Spinner';
import useConfirm from '@/hooks/useConfirm';
import { CONTENT_PAGES, findContentPage } from '@/lib/content/schema';
import { validateContent } from '@/lib/content/validate';
import { TOKENS } from '@/lib/content/tokens';
import { formatDate, formatDateTime } from '@/utils/format';

const API = '/api/admin/policies';
const LEAVE_MESSAGE = 'You have changes that are not saved. Leave and lose them?';

// What the server would store, so that "changed" means changed words.
const fingerprint = (page, content) => JSON.stringify(validateContent(page, content).value);

const setAt = (target, [head, ...rest], value) => {
  const copy = Array.isArray(target) ? [...target] : { ...target };
  copy[head] = rest.length ? setAt(target[head], rest, value) : value;
  return copy;
};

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
  const { confirmDelete, ConfirmModal } = useConfirm();
  const key = findContentPage(router.query.page) ? router.query.page : CONTENT_PAGES[0].key;
  const page = findContentPage(key);

  const [overview, setOverview] = useState({});
  const [loaded, setLoaded] = useState(null); // what the server holds for this page
  const [form, setForm] = useState(null); // what is being edited
  const [errors, setErrors] = useState({});
  const [openItems, setOpenItems] = useState(() => new Set());
  const [loadError, setLoadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const requested = useRef(null);

  const isReady = Boolean(loaded && form && loaded.key === key);
  const savedPrint = useMemo(() => (loaded ? fingerprint(findContentPage(loaded.key), loaded.content) : ''), [loaded]);
  const isDirty = useMemo(() => isReady && fingerprint(page, form) !== savedPrint, [isReady, page, form, savedPrint]);

  /** `keep` is true after a save: the same items, so they stay open. */
  const show = useCallback((data, keep = false) => {
    const schema = findContentPage(data.key);
    setLoaded(data);
    setForm((previous) => withKeys({ type: 'group', fields: schema.fields }, data.content, keep ? previous : undefined));
    setErrors({});
  }, []);

  const loadOverview = useCallback(() => {
    axios.get(API).then(({ data }) => setOverview(Object.fromEntries(data.pages.map((p) => [p.key, p])))).catch(() => {});
  }, []);

  const load = useCallback(async (pageKey) => {
    requested.current = pageKey;
    setLoadError('');
    try {
      const { data } = await axios.get(`${API}/${pageKey}`);
      // An answer for a page that is no longer chosen is dropped.
      if (requested.current === pageKey) show(data);
    } catch (err) {
      if (requested.current === pageKey) setLoadError(err.response?.data?.message || 'Could not load this page.');
    }
  }, [show]);

  useEffect(() => { loadOverview(); }, [loadOverview]);
  useEffect(() => {
    if (!router.isReady) return;
    setOpenItems(new Set());
    load(key);
  }, [router.isReady, key, load]);

  // Do not lose typing: ask before leaving, switching page or closing the tab.
  useEffect(() => {
    if (!isDirty) return undefined;
    const beforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const beforeRoute = () => {
      if (window.confirm(LEAVE_MESSAGE)) return;
      router.events.emit('routeChangeError');
      throw 'Navigation stopped to keep unsaved changes.'; // Next.js stops a route change this way
    };
    window.addEventListener('beforeunload', beforeUnload);
    router.events.on('routeChangeStart', beforeRoute);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      router.events.off('routeChangeStart', beforeRoute);
    };
  }, [isDirty, router.events]);

  const choose = (pageKey) => {
    if (pageKey !== key) router.push({ pathname: router.pathname, query: { page: pageKey } }, undefined, { shallow: true }).catch(() => {});
  };

  const editor = useMemo(
    () => ({
      errors,
      openItems,
      change: (path, value) => {
        setForm((prev) => setAt(prev, path, value));
        // Errors are keyed by position, so any change to a list makes them stale.
        setErrors((prev) => {
          const name = path.join('.');
          return Object.fromEntries(Object.entries(prev).filter(([k]) => k !== name && !(Array.isArray(value) && k.startsWith(`${name}.`))));
        });
      },
      toggleItem: (item) => setOpenItems((prev) => {
        const next = new Set(prev);
        if (!next.delete(item)) next.add(item);
        return next;
      }),
      openItem: (item) => setOpenItems((prev) => new Set(prev).add(item)),
      confirmRemove: (remove) => confirmDelete(remove, 'It is removed from the website when you save.', 'Remove this item?', 'Remove'),
    }),
    [errors, openItems, confirmDelete]
  );

  const focusFirstError = (found) => {
    const name = Object.keys(found)[0];
    // Wait for the items holding the error to open.
    setTimeout(() => {
      const field = document.querySelector(`[name="${name}"]`) || document.querySelector('[role="alert"]');
      field?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      field?.focus?.({ preventScroll: true });
    }, 60);
  };

  const save = useCallback(async () => {
    if (!isReady || !isDirty || isSaving) return;
    const { errors: found } = validateContent(page, form);
    if (Object.keys(found).length) {
      setErrors(found);
      toast.error('Please fix the highlighted fields.');
      focusFirstError(found);
      return;
    }

    setIsSaving(true);
    try {
      const { data } = await axios.put(`${API}/${page.key}`, { content: form, version: loaded.version });
      if (requested.current === page.key) show(data, true);
      loadOverview();
      toast.success(`${page.label} saved. It is live now.`);
    } catch (err) {
      const found = err.response?.data?.errors;
      if (found) {
        setErrors(found);
        focusFirstError(found);
      }
      toast.error(err.response?.data?.message || 'Could not save. Check your connection and try again.');
    } finally {
      setIsSaving(false);
    }
  }, [isReady, isDirty, isSaving, page, form, loaded, show, loadOverview]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const discard = () => confirmDelete(() => show(loaded), 'The page goes back to what is on the website now.', 'Discard your changes?', 'Discard');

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
            {loadError ? (
              <AdminCard>
                <p className="text-sm text-danger" role="alert">{loadError}</p>
                <AdminBtn variant="ghost" onClick={() => load(key)} className="mt-3">Try Again</AdminBtn>
              </AdminCard>
            ) : !isReady ? (
              <AdminLoading variant="rows" />
            ) : (
              <EditorContext.Provider value={editor}>
                <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
                  <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{page.label}</h3>
                      <p className="text-[13px] text-ink/55">
                        {loaded.updatedAt ? `Last saved ${formatDateTime(loaded.updatedAt)}${loaded.updatedBy ? ` by ${loaded.updatedBy}` : ''}` : 'Showing the starting text. Not edited yet.'}
                      </p>
                      {page.dated ? <p className="text-[13px] text-ink/55">The “Last Updated” month on the page changes when you save new text.</p> : null}
                    </div>
                    <a href={page.route} target="_blank" rel="noopener" className="btn btn-outline btn-sm w-fit shrink-0">
                      View Page <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </AdminCard>

                  <TokenHelp values={loaded.tokens} />

                  {Object.entries(page.fields).map(([name, field]) => (
                    <AdminCard key={`${page.key}-${name}`} className="p-4 sm:p-5">
                      <SectionTitle>{field.label}</SectionTitle>
                      <Field field={field} value={form[name]} path={[name]} nested={false} />
                    </AdminCard>
                  ))}

                  {/* Negative offsets take up the page padding, so nothing shows beneath the bar. */}
                  <div className="sticky -bottom-4 z-10 -mx-1 flex items-center justify-end gap-2 rounded-t-xl border border-b-0 border-ink/10 bg-white px-3 py-3 shadow-pop sm:-bottom-6 sm:gap-3 sm:px-4 lg:-bottom-8">
                    <p className={`mr-auto min-w-0 text-[13px] font-semibold leading-tight ${isDirty ? 'text-ochre' : 'text-ink/50'}`} aria-live="polite">
                      {isDirty ? 'Changes not saved' : 'All changes saved'}
                    </p>
                    <AdminBtn variant="ghost" onClick={discard} disabled={!isDirty || isSaving} className="px-3">Discard</AdminBtn>
                    <AdminBtn type="submit" disabled={!isDirty || isSaving} aria-busy={isSaving || undefined} className="px-3 sm:px-4">
                      {isSaving ? <><Spinner size={14} /> Saving…</> : <><Save size={14} aria-hidden="true" className="hidden sm:block" /> <span>Save<span className="hidden sm:inline"> Changes</span></span></>}
                    </AdminBtn>
                  </div>
                </form>
              </EditorContext.Provider>
            )}
          </div>
        </div>
        <ConfirmModal />
      </div>
    </>
  );
}

PoliciesAdminPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;
