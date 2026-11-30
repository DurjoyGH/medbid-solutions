// components/admin/content/ContentEditor.jsx — the form for one page of content:
// loading, checking, saving, and not losing what was typed. Give it a new `key`
// to switch pages.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { toast } from 'sonner';
import { ExternalLink, Save } from 'lucide-react';
import { AdminCard, AdminBtn, SectionTitle, AdminLoading } from '@/components/admin/AdminShared';
import { EditorContext, Field, withKeys } from './ContentFields';
import Spinner from '@/components/ui/Spinner';
import useConfirm from '@/hooks/useConfirm';
import { validateContent } from '@/lib/content/validate';
import { formatDateTime } from '@/utils/format';

const LEAVE_MESSAGE = 'You have changes that are not saved. Leave and lose them?';

// What the server would store, so that "changed" means changed content.
const fingerprint = (page, content) => JSON.stringify(validateContent(page, content).value);

const setAt = (target, [head, ...rest], value) => {
  const copy = Array.isArray(target) ? [...target] : { ...target };
  copy[head] = rest.length ? setAt(target[head], rest, value) : value;
  return copy;
};

/**
 * @param page       the schema: { key, label, route, fields }
 * @param endpoint   GET returns { content, version, … }; PUT saves { content, version }
 * @param note       extra line under the heading
 * @param before     (data) => content above the form
 * @param after      (fieldName, data) => content under one section's fields
 * @param onSaved    called with the server's answer
 */
export default function ContentEditor({ page, endpoint, note, before, after, onSaved }) {
  const router = useRouter();
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [loaded, setLoaded] = useState(null); // what the server holds
  const [form, setForm] = useState(null); // what is being edited
  const [errors, setErrors] = useState({});
  const [openItems, setOpenItems] = useState(() => new Set());
  const [loadError, setLoadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const savedPrint = useMemo(() => (loaded ? fingerprint(page, loaded.content) : ''), [page, loaded]);
  const isDirty = useMemo(() => Boolean(form) && fingerprint(page, form) !== savedPrint, [page, form, savedPrint]);

  /** `keep` is true after a save: the same items, so they stay open. */
  const show = useCallback((data, keep = false) => {
    setLoaded(data);
    setForm((previous) => withKeys({ type: 'group', fields: page.fields }, data.content, keep ? previous : undefined));
    setErrors({});
  }, [page]);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const { data } = await axios.get(endpoint);
      show(data);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Could not load this page.');
    }
  }, [endpoint, show]);

  useEffect(() => { load(); }, [load]);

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

  const editor = {
    errors,
    openItems,
    options: loaded?.options,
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
  };

  const showErrors = (found) => {
    setErrors(found);
    const name = Object.keys(found)[0];
    // Wait for the items holding the error to open.
    setTimeout(() => {
      const field = document.querySelector(`[name="${name}"]`) || document.querySelector('[role="alert"]');
      field?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      field?.focus?.({ preventScroll: true });
    }, 60);
  };

  const save = async () => {
    if (!isDirty || isSaving) return;
    const { errors: found } = validateContent(page, form);
    if (Object.keys(found).length) {
      toast.error('Please fix the highlighted fields.');
      showErrors(found);
      return;
    }

    setIsSaving(true);
    try {
      const { data } = await axios.put(endpoint, { content: form, version: loaded.version });
      show(data, true);
      onSaved?.(data);
      toast.success(data.live === false ? 'Saved. It will appear on the website within a minute.' : `${page.label} saved. It is live now.`);
    } catch (err) {
      if (err.response?.data?.errors) showErrors(err.response.data.errors);
      toast.error(err.response?.data?.message || 'Could not save. Check your connection and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Ctrl/Cmd + S saves. Re-attached each render so it sees the current text.
  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const discard = () => confirmDelete(() => show(loaded), 'The page goes back to what is on the website now.', 'Discard your changes?', 'Discard');

  if (loadError) {
    return (
      <AdminCard>
        <p className="text-sm text-danger" role="alert">{loadError}</p>
        <AdminBtn variant="ghost" onClick={load} className="mt-3">Try Again</AdminBtn>
      </AdminCard>
    );
  }
  if (!form) return <AdminLoading variant="rows" />;

  return (
    <EditorContext.Provider value={editor}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{page.label}</h3>
            <p className="text-[13px] text-ink/55">
              {loaded.updatedAt ? `Last saved ${formatDateTime(loaded.updatedAt)}${loaded.updatedBy ? ` by ${loaded.updatedBy}` : ''}` : 'Showing the current text. Not saved from here yet.'}
            </p>
            {note ? <p className="text-[13px] text-ink/55">{note}</p> : null}
          </div>
          <a href={page.route} target="_blank" rel="noopener" className="btn btn-outline btn-sm w-fit shrink-0">
            View Page <ExternalLink size={14} aria-hidden="true" />
          </a>
        </AdminCard>

        {before?.(loaded)}

        {Object.entries(page.fields).map(([name, field]) => (
          <div key={name} id={`section-${name}`} className="card scroll-mt-16 p-4 sm:p-5 lg:scroll-mt-4">
            <SectionTitle>{field.label}</SectionTitle>
            <Field field={field} value={form[name]} path={[name]} nested={false} />
            {after?.(name, loaded, form)}
          </div>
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
      <ConfirmModal />
    </EditorContext.Provider>
  );
}
