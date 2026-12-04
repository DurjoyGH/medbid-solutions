// components/admin/blog/PostEditor.jsx — writing and changing one blog post.
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowDown, ArrowLeft, ArrowUp, ImageUp, Plus, Trash2 } from 'lucide-react';
import { AdminBtn, AdminCard, AdminField, AdminInput, AdminSelect, AdminTextarea, SectionTitle } from '@/components/admin/AdminShared';
import Spinner from '@/components/ui/Spinner';
import useConfirm from '@/hooks/useConfirm';
import { BLOG_CATEGORIES, BLOG_LIMITS, DEFAULT_AUTHOR, parseBlogInput, publishErrors } from '@/lib/blog/schema';
import { slugify } from '@/lib/utils/slugify';
import { dayOf } from '@/utils/dhakaDay';

const emptySection = () => ({ title: '', content: '', image: '' });

export const emptyPost = () => ({
  title: '', slug: '', category: BLOG_CATEGORIES[0], author: DEFAULT_AUTHOR, publishedDay: dayOf(new Date()), status: 'Draft',
  coverImage: '', excerpt: '', sections: [emptySection()], closingText: '', seoTitle: '', seoDescription: '',
});

const toForm = (post) => ({ ...emptyPost(), ...post, sections: post.sections?.length ? post.sections.map((s) => ({ ...s })) : [emptySection()] });

/** Only what the server reads. */
const toPayload = ({ title, slug, category, author, publishedDay, coverImage, excerpt, sections, closingText, seoTitle, seoDescription }) => ({
  title, slug, category, author, publishedDay, coverImage, excerpt, sections, closingText, seoTitle, seoDescription,
});

/** A picture box: upload, change or remove. */
function Picture({ label, url, busy, onUpload, onRemove, className }) {
  const input = useRef(null);
  return (
    <div>
      <div className={`relative overflow-hidden rounded-lg border border-ink/15 bg-mist ${className}`}>
        {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : null}
        {busy ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80" role="status"><Spinner size={20} /><span className="sr-only">Uploading</span></div>
        ) : !url ? (
          <button type="button" onClick={() => input.current.click()} className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-ink/55 hover:text-ink">
            <ImageUp size={20} strokeWidth={1.75} aria-hidden="true" />
            <span className="text-xs font-semibold">Upload {label}</span>
          </button>
        ) : null}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-label={`Upload ${label}`}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ''; // the same file can be picked again
            if (file) onUpload(file);
          }}
        />
      </div>
      {url ? (
        <div className="mt-2 flex gap-2">
          <AdminBtn variant="ghost" onClick={() => input.current.click()} disabled={busy}>Change</AdminBtn>
          <AdminBtn variant="ghost" onClick={onRemove} disabled={busy}>Remove</AdminBtn>
        </div>
      ) : null}
    </div>
  );
}

/**
 * @param {object|null} post The post being edited (from the API), or null for a new one.
 * @param {() => void} onClose Back to the list.
 */
export default function PostEditor({ post, onClose }) {
  const [saved, setSaved] = useState(post); // the version on the server
  const [form, setForm] = useState(() => (post ? toForm(post) : emptyPost()));
  const [baseline, setBaseline] = useState(() => JSON.stringify(post ? toForm(post) : emptyPost()));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState('');
  const [uploading, setUploading] = useState('');
  const uploaded = useRef(new Set()); // pictures added during this visit
  const { confirmAction, ConfirmModal } = useConfirm();

  const isDirty = JSON.stringify(form) !== baseline;
  const isLive = saved?.status === 'Published';
  const busy = Boolean(saving || uploading);

  // The browser asks before a reload or closed tab throws unsaved writing away.
  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([key]) => !(key in patch))));
  };
  const setSection = (index, patch) => set({ sections: form.sections.map((s, i) => (i === index ? { ...s, ...patch } : s)) });
  const moveSection = (index, step) => {
    const next = [...form.sections];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    set({ sections: next });
  };

  const upload = async (slot, file, apply) => {
    if (file.size > 8 * 1024 * 1024) return toast.error('The picture must be 8 MB or smaller.');
    const data = new FormData();
    data.append('images', file);
    data.append('folder', 'blog');
    setUploading(slot);
    try {
      const res = await axios.post('/api/admin/upload', data);
      uploaded.current.add(res.data.urls[0]);
      apply(res.data.urls[0]);
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'The picture could not be uploaded.');
    } finally {
      setUploading('');
    }
    return undefined;
  };

  /** Asks the server to delete pictures uploaded here that no post kept. It keeps any still in use. */
  const discardUploads = (keep) => {
    uploaded.current.forEach((url) => {
      if (!keep.has(url)) axios.post('/api/admin/upload/delete', { imageUrl: url }).catch(() => {});
    });
    uploaded.current.clear();
  };

  const close = () => {
    const leave = () => {
      discardUploads(new Set());
      onClose();
    };
    if (!isDirty) return leave();
    return confirmAction({ title: 'Leave without saving?', message: 'Your changes to this post will be lost.', confirmText: 'Leave', onConfirm: leave });
  };

  const save = async (status) => {
    const payload = { ...toPayload(form), status };
    // The same checks the server makes, so mistakes show at once.
    const { values, errors: found } = parseBlogInput(payload);
    if (!values.title) found.title = found.title || 'Give the post a title.';
    if (status === 'Published') Object.assign(found, { ...publishErrors(values), ...found });
    if (Object.keys(found).length) {
      setErrors(found);
      return toast.error(Object.values(found)[0]);
    }

    setSaving(status);
    try {
      const { data } = saved ? await axios.put(`/api/admin/blog/${saved.id}`, payload) : await axios.post('/api/admin/blog', payload);
      const next = toForm(data);
      discardUploads(new Set([data.coverImage, ...data.sections.map((s) => s.image)]));
      setSaved(data);
      setForm(next);
      setBaseline(JSON.stringify(next));
      setErrors({});
      toast.success(data.effectiveStatus === 'Scheduled' ? 'Saved. It will appear on the date you chose.' : data.status === 'Published' ? 'Saved. It is live on the blog.' : 'Draft saved. Shoppers cannot see it.');
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(err.response?.data?.message || 'The post could not be saved.');
    } finally {
      setSaving('');
    }
    return undefined;
  };

  const actions = (
    <div className="flex flex-wrap gap-2 sm:justify-end">
      {isLive ? (
        <>
          <AdminBtn variant="ghost" loading={saving === 'Draft'} disabled={busy} onClick={() => save('Draft')}>Move to draft</AdminBtn>
          <AdminBtn loading={saving === 'Published'} disabled={busy || !isDirty} onClick={() => save('Published')}>Save changes</AdminBtn>
        </>
      ) : (
        <>
          <AdminBtn variant="ghost" loading={saving === 'Draft'} disabled={busy} onClick={() => save('Draft')}>Save draft</AdminBtn>
          <AdminBtn loading={saving === 'Published'} disabled={busy} onClick={() => save('Published')}>Publish</AdminBtn>
        </>
      )}
    </div>
  );

  const address = saved?.slug || slugify(form.slug || form.title) || 'made-from-the-title';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 border-b border-ink/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={close} disabled={busy} className="flex w-fit items-center gap-1.5 text-[13px] font-semibold text-ink/65 hover:text-ink">
          <ArrowLeft size={14} aria-hidden="true" /> Back to Blog
        </button>
        {actions}
      </div>

      <AdminCard className="space-y-5">
        <SectionTitle>Post details</SectionTitle>
        <AdminField label="Title" required error={errors.title}>
          <AdminInput value={form.title} maxLength={BLOG_LIMITS.title} aria-invalid={Boolean(errors.title)} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. How to Track Your Order in 3 Easy Steps" />
        </AdminField>
        {saved ? (
          <p className="text-[13px] text-ink/60">Web address: <span className="font-mono">/blog/{address}</span> (it stays the same, so shared links keep working)</p>
        ) : (
          <AdminField label="Web address" error={errors.slug} hint={`The post will be at /blog/${address}. Leave empty to use the title. It cannot be changed later.`}>
            <AdminInput value={form.slug} maxLength={BLOG_LIMITS.slug} onChange={(e) => set({ slug: e.target.value })} />
          </AdminField>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminField label="Category" error={errors.category}>
            <AdminSelect value={form.category} onChange={(e) => set({ category: e.target.value })} className="w-full">
              {BLOG_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </AdminSelect>
          </AdminField>
          <AdminField label="Author" error={errors.author}>
            <AdminInput value={form.author} maxLength={BLOG_LIMITS.author} onChange={(e) => set({ author: e.target.value })} />
          </AdminField>
          <AdminField label="Date" error={errors.publishedDay} hint="A future date publishes it then.">
            <AdminInput type="date" value={form.publishedDay} onChange={(e) => set({ publishedDay: e.target.value })} />
          </AdminField>
        </div>
        <AdminField label="Excerpt" required error={errors.excerpt} hint={`${form.excerpt.length} / ${BLOG_LIMITS.excerpt}. Shown on the blog cards and in search results.`}>
          <AdminTextarea rows={2} value={form.excerpt} maxLength={BLOG_LIMITS.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />
        </AdminField>
      </AdminCard>

      <AdminCard className="space-y-3">
        <SectionTitle>Cover picture</SectionTitle>
        <Picture
          label="cover picture"
          className="aspect-video max-w-md"
          url={form.coverImage}
          busy={uploading === 'cover'}
          onUpload={(file) => upload('cover', file, (url) => set({ coverImage: url }))}
          onRemove={() => set({ coverImage: '' })}
        />
        {errors.coverImage ? <p className="field-error" role="alert">{errors.coverImage}</p> : null}
      </AdminCard>

      <AdminCard className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionTitle>Sections</SectionTitle>
          <AdminBtn variant="ghost" disabled={form.sections.length >= BLOG_LIMITS.sections} onClick={() => set({ sections: [...form.sections, emptySection()] })}>
            <Plus size={13} aria-hidden="true" /> Add section
          </AdminBtn>
        </div>
        {errors.sections ? <p className="field-error" role="alert">{errors.sections}</p> : null}
        {form.sections.map((section, index) => (
          <fieldset key={index} className="rounded-xl border border-ink/12 bg-mist/60 p-4">
            <legend className="px-1 text-[13px] font-semibold text-ink">Section {index + 1}</legend>
            <div className="mb-3 flex justify-end gap-1">
              <AdminBtn variant="ghost" aria-label={`Move section ${index + 1} up`} disabled={index === 0 || busy} onClick={() => moveSection(index, -1)}><ArrowUp size={13} aria-hidden="true" /></AdminBtn>
              <AdminBtn variant="ghost" aria-label={`Move section ${index + 1} down`} disabled={index === form.sections.length - 1 || busy} onClick={() => moveSection(index, 1)}><ArrowDown size={13} aria-hidden="true" /></AdminBtn>
              <AdminBtn variant="ghost" aria-label={`Remove section ${index + 1}`} disabled={form.sections.length === 1 || busy} onClick={() => set({ sections: form.sections.filter((_, i) => i !== index) })}><Trash2 size={13} aria-hidden="true" /></AdminBtn>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
              <div className="space-y-3">
                <AdminField label="Heading">
                  <AdminInput value={section.title} maxLength={BLOG_LIMITS.sectionTitle} onChange={(e) => setSection(index, { title: e.target.value })} />
                </AdminField>
                <AdminField label="Text" hint="Leave an empty line to start a new paragraph.">
                  <AdminTextarea rows={7} value={section.content} maxLength={BLOG_LIMITS.sectionContent} onChange={(e) => setSection(index, { content: e.target.value })} />
                </AdminField>
              </div>
              <Picture
                label={`picture for section ${index + 1}`}
                className="aspect-[4/5] max-w-[200px]"
                url={section.image}
                busy={uploading === `section-${index}`}
                onUpload={(file) => upload(`section-${index}`, file, (url) => setForm((f) => ({ ...f, sections: f.sections.map((s, i) => (i === index ? { ...s, image: url } : s)) })))}
                onRemove={() => setSection(index, { image: '' })}
              />
            </div>
          </fieldset>
        ))}
      </AdminCard>

      <AdminCard className="space-y-4">
        <SectionTitle>Closing line and search results</SectionTitle>
        <AdminField label="Closing line" error={errors.closingText} hint="Shown large and centred at the end of the post.">
          <AdminTextarea rows={2} value={form.closingText} maxLength={BLOG_LIMITS.closingText} onChange={(e) => set({ closingText: e.target.value })} />
        </AdminField>
        <AdminField label="SEO title" error={errors.seoTitle}>
          <AdminInput value={form.seoTitle} maxLength={BLOG_LIMITS.seoTitle} onChange={(e) => set({ seoTitle: e.target.value })} placeholder="Uses the post title if empty." />
        </AdminField>
        <AdminField label="SEO description" error={errors.seoDescription}>
          <AdminTextarea rows={2} value={form.seoDescription} maxLength={BLOG_LIMITS.seoDescription} onChange={(e) => set({ seoDescription: e.target.value })} placeholder="Uses the excerpt if empty." />
        </AdminField>
      </AdminCard>

      <div className="flex flex-col gap-2 border-t border-ink/15 pt-4 sm:flex-row sm:justify-between">
        <AdminBtn variant="ghost" onClick={close} disabled={busy}>Close</AdminBtn>
        {actions}
      </div>
      <ConfirmModal />
    </div>
  );
}
