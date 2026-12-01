// pages/admin/read-into.js
import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  AdminField,
  AdminInput,
  AdminTextarea,
  SectionTitle,
  EmptyState,
  AdminLoading,
  AdminSelect,
} from '@/components/admin/AdminShared';
import { Plus, Pencil, Trash2, X, Upload, Eye, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { blogCategories } from '@/data/blog/blogData';

const autoSlug = (title) => title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

const emptyPost = {
  title: '', slug: '', category: blogCategories[0], author: 'MedBid Solutions Team',
  publishedAt: new Date().toISOString().slice(0, 10), status: 'Draft',
  coverImage: '', excerpt: '', seoTitle: '', seoDescription: '',
  sections: [{ title: '', image: '', content: '' }],
  closingText: '',
};

// NOTE (MVP Step 1 — Frontend): Seeded from data/blog/blogData.js, the same
// data powering the public /read-into blog. All add/edit/delete/publish
// actions here are local-state only — nothing persists across a refresh.
// Real persistence (a proper Blog model/API, matching FR-026's create/edit/
// publish/unpublish requirement) is Step 2/3.
export default function BlogAdminPage() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [view, setView] = useState('list'); // 'list' | 'editor'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyPost);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(''); // 'draft' or 'publish' while a save is running

  const fetchPosts = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/api/admin/read-into');
      setPosts(res.data);
    } catch (err) {
      toast.error('Failed to load posts.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const filtered = posts.filter((p) => {
    const s = search.toLowerCase();
    const matchSearch = p.title.toLowerCase().includes(s);
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchCategory = filterCategory === 'all' || p.category === filterCategory;
    return matchSearch && matchStatus && matchCategory;
  });

  const openNew = () => { setForm(emptyPost); setEditingId(null); setView('editor'); };
  const openEdit = (post) => { setForm({ ...post, sections: post.sections.map((s) => ({ ...s })) }); setEditingId(post.id); setView('editor'); };

  const handleDelete = async (id) => {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    const toastId = toast.loading('Deleting post...');
    try {
      await axios.delete(`/api/admin/read-into/${id}`);
      toast.success('Post deleted.', { id: toastId });
      fetchPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete post.', { id: toastId });
    }
  };

  const handleTogglePublish = async (post) => {
    const newStatus = post.status === 'Published' ? 'Draft' : 'Published';
    const toastId = toast.loading(newStatus === 'Published' ? 'Publishing…' : 'Unpublishing...');
    try {
      await axios.put(`/api/admin/read-into/${post.id}`, { ...post, status: newStatus });
      toast.success(newStatus === 'Published' ? 'Post published.' : 'Post unpublished — no longer visible on the live blog.', { id: toastId });
      fetchPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.', { id: toastId });
    }
  };

  const handleImageUpload = async (e, callback) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    setUploading(true);
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      callback(data.urls[0]);
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const addSection = () => setForm((f) => ({ ...f, sections: [...f.sections, { title: '', image: '', content: '' }] }));
  const removeSection = (i) => setForm((f) => ({ ...f, sections: f.sections.filter((_, idx) => idx !== i) }));
  const updateSection = (i, field, value) => setForm((f) => ({ ...f, sections: f.sections.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)) }));

  const handleSave = async (publish) => {
    if (!form.title.trim()) return toast.error('Title is required.');
    if (!form.excerpt.trim()) return toast.error('Excerpt is required (shown on cards and used as a fallback SEO description).');
    if (!form.coverImage) return toast.error('Cover image is required.');

    const payload = { ...form, slug: form.slug || autoSlug(form.title), status: publish ? 'Published' : form.status };

    if (saving) return undefined;
    setSaving(publish ? 'publish' : 'draft');
    const toastId = toast.loading('Saving post...');
    try {
      if (editingId) {
        await axios.put(`/api/admin/read-into/${editingId}`, payload);
      } else {
        await axios.post('/api/admin/read-into', payload);
      }
      toast.success(`Post ${editingId ? 'updated' : 'created'} successfully.`, { id: toastId });
      setView('list');
      fetchPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save post.', { id: toastId });
    } finally {
      setSaving('');
    }
    return undefined;
  };

  // ---------------- List View ----------------
  if (view === 'list') {
    return (
      <>
        <Head><meta name="robots" content="noindex, nofollow" /></Head>
        <div className="mx-auto max-w-6xl space-y-6">
          <AdminPageHeader
            title="Blog"
            subtitle={`${posts.length} posts — ${posts.filter((p) => p.status === 'Published').length} published`}
            action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} /> New Post</AdminBtn>}
          />

          <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1"><AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts…" /></div>
            <AdminSelect aria-label="Filter by category" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="sm:w-52 w-full">
              <option value="all">All Categories</option>
              {blogCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </AdminSelect>
            <AdminSelect aria-label="Filter by status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="sm:w-40 w-full">
              <option value="all">All Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </AdminSelect>
          </AdminCard>

          {filtered.length === 0 ? (
            <EmptyState message="No posts found." />
          ) : (
            <AdminTable headers={['Post', 'Category', 'Author', 'Date', 'Status', '']}>
              {filtered.map((p) => (
                <tr key={p.id} className="transition hover:bg-black/[0.02]">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-14 shrink-0 overflow-hidden border border-ink/20 bg-mist">
                        {p.coverImage && <img src={p.coverImage} alt={p.title} className="h-full w-full object-cover" />}
                      </div>
                      <span className="max-w-xs truncate font-bold text-black">{p.title}</span>
                    </div>
                  </Td>
                  <Td>{p.category}</Td>
                  <Td className="text-black/60">{p.author}</Td>
                  <Td className="whitespace-nowrap text-black/60">{new Date(p.publishedAt).toLocaleDateString()}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      {p.status === 'Published' && (
                        <a href={`/read-into/${p.slug}`} target="_blank" rel="noreferrer" className="text-black/40 hover:text-black" title="View live">
                          <Eye size={14} strokeWidth={1.75} />
                        </a>
                      )}
                      <button onClick={() => handleTogglePublish(p)} className="text-xs font-semibold text-black/50 underline hover:text-black">
                        {p.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button onClick={() => openEdit(p)} className="text-black/40 hover:text-black"><Pencil size={13} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDelete(p.id)} className="text-black/40 hover:text-danger"><Trash2 size={13} strokeWidth={1.75} /></button>
                    </div>
                  </Td>
                </tr>
              ))}
            </AdminTable>
          )}
        </div>
      </>
    );
  }

  // ---------------- Editor View ----------------
  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-4 border-b border-ink/20 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <button onClick={() => setView('list')} className="flex w-fit items-center gap-1.5 text-[13px] font-semibold text-black/60 hover:text-black">
            <ArrowLeft size={13} strokeWidth={1.75} /> Back to Blog
          </button>
          <div className="flex gap-3">
            <AdminBtn variant="ghost" loading={saving === 'draft'} disabled={Boolean(saving)} onClick={() => handleSave(false)} className="flex-1 justify-center sm:flex-none">Save as Draft</AdminBtn>
            <AdminBtn loading={saving === 'publish'} disabled={Boolean(saving)} onClick={() => handleSave(true)} className="flex-1 justify-center sm:flex-none">Publish</AdminBtn>
          </div>
        </div>

        <AdminCard className="space-y-5">
          <SectionTitle>Post Details</SectionTitle>
          <AdminField label="Title" required>
            <AdminInput
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value, slug: editingId ? form.slug : autoSlug(e.target.value) })}
              placeholder="e.g. How to Track Your Order in 3 Easy Steps"
            />
          </AdminField>
          <AdminField label="URL Slug">
            <div className="border border-ink/15 bg-black/[0.02] px-3 py-2.5 font-mono text-[13px] text-black/60">
              /read-into/{form.slug || 'auto-generated-from-title'}
            </div>
          </AdminField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Category">
              <AdminSelect value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full">
                {blogCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </AdminSelect>
            </AdminField>
            <AdminField label="Author">
              <AdminInput value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </AdminField>
          </div>
          <AdminField label="Published Date">
            <AdminInput type="date" value={form.publishedAt} onChange={(e) => setForm({ ...form, publishedAt: e.target.value })} />
          </AdminField>
          <AdminField label="Excerpt" required>
            <AdminTextarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} rows={2} placeholder="Shown on blog cards and used as a fallback meta description." />
          </AdminField>
        </AdminCard>

        <AdminCard className="space-y-4">
          <SectionTitle>Cover Image</SectionTitle>
          <div className="group relative aspect-video max-w-md overflow-hidden border border-ink/20 bg-mist">
            {form.coverImage ? (
              <>
                <img src={form.coverImage} alt="Cover" className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-ink/55 opacity-0 transition-opacity group-hover:opacity-100">
                  <label className="cursor-pointer bg-white px-4 py-2 text-xs font-semibold text-black shadow-sm">
                    {uploading ? 'Uploading…' : 'Change Image'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => setForm({ ...form, coverImage: url }))} disabled={uploading} />
                  </label>
                </div>
              </>
            ) : (
              <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 text-black/50 hover:text-black">
                <Upload size={22} strokeWidth={1.75} />
                <span className="text-xs font-semibold">{uploading ? 'Uploading…' : 'Upload Cover Image'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => setForm({ ...form, coverImage: url }))} disabled={uploading} />
              </label>
            )}
          </div>
        </AdminCard>

        <AdminCard className="space-y-4">
          <div className="flex items-center justify-between">
            <SectionTitle>Post Sections</SectionTitle>
            <AdminBtn variant="ghost" onClick={addSection}><Plus size={12} strokeWidth={2} /> Add Section</AdminBtn>
          </div>
          {form.sections.map((section, idx) => (
            <div key={idx} className="relative border border-ink/12 bg-mist p-5">
              {form.sections.length > 1 && (
                <button onClick={() => removeSection(idx)} className="absolute right-3 top-3 text-black/40 hover:text-danger">
                  <Trash2 size={14} strokeWidth={1.75} />
                </button>
              )}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-3">
                  <AdminField label={`Section ${idx + 1} Title`}>
                    <AdminInput value={section.title} onChange={(e) => updateSection(idx, 'title', e.target.value)} placeholder="e.g. Find Your Order Number" />
                  </AdminField>
                  <AdminField label="Section Content">
                    <AdminTextarea value={section.content} onChange={(e) => updateSection(idx, 'content', e.target.value)} rows={5} placeholder="Paragraph text…" />
                  </AdminField>
                </div>
                <div className="group relative aspect-[3/4] overflow-hidden border border-ink/20 bg-white">
                  {section.image ? (
                    <>
                      <img src={section.image} alt="" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center bg-ink/55 opacity-0 transition-opacity group-hover:opacity-100">
                        <label className="cursor-pointer bg-white px-3 py-2 text-xs font-semibold text-black shadow-sm">
                          Change
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => updateSection(idx, 'image', url))} />
                        </label>
                      </div>
                    </>
                  ) : (
                    <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 text-black/40 hover:text-black">
                      <Upload size={18} strokeWidth={1.75} />
                      <span className="text-xs font-semibold">Upload</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => updateSection(idx, 'image', url))} />
                    </label>
                  )}
                </div>
              </div>
            </div>
          ))}
        </AdminCard>

        <AdminCard className="space-y-4">
          <SectionTitle>Closing Statement</SectionTitle>
          <AdminField label="Closing Text (shown in a large centered quote at the end of the post)">
            <AdminTextarea value={form.closingText} onChange={(e) => setForm({ ...form, closingText: e.target.value })} rows={2} />
          </AdminField>
        </AdminCard>

        <AdminCard className="space-y-4">
          <SectionTitle>SEO Metadata</SectionTitle>
          <AdminField label="SEO Title">
            <AdminInput value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} placeholder="Falls back to the post title if left blank." />
          </AdminField>
          <AdminField label="SEO Description">
            <AdminTextarea value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} rows={2} placeholder="Falls back to the excerpt if left blank." />
          </AdminField>
        </AdminCard>

        <div className="flex flex-col gap-3 border-t border-ink/20 pt-5 sm:flex-row sm:justify-end">
          <AdminBtn variant="ghost" onClick={() => setView('list')} className="justify-center">Cancel</AdminBtn>
          <AdminBtn variant="ghost" loading={saving === 'draft'} disabled={Boolean(saving)} onClick={() => handleSave(false)} className="justify-center">Save as Draft</AdminBtn>
          <AdminBtn loading={saving === 'publish'} disabled={Boolean(saving)} onClick={() => handleSave(true)} className="justify-center">Publish</AdminBtn>
        </div>
      </div>
    </>
  );
}

BlogAdminPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
