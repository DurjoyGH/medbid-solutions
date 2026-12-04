// pages/admin/blog.js — the blog posts, and the editor for one of them.
import { useCallback, useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { toast } from 'sonner';
import { Eye, ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminBtn, AdminCard, AdminPageHeader, AdminSearch, AdminSelect, AdminTable, StatusBadge, Td } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import PostEditor from '@/components/admin/blog/PostEditor';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import useConfirm from '@/hooks/useConfirm';
import { BLOG_CATEGORIES } from '@/lib/blog/schema';
import { formatDay, formatNumber } from '@/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const iconButton = 'flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink';
const STATUS_FILTERS = [
  { value: '', label: 'All', count: 'all' },
  { value: 'Published', label: 'Published', count: 'Published' },
  { value: 'Scheduled', label: 'Scheduled', count: 'Scheduled' },
  { value: 'Draft', label: 'Draft', count: 'Draft' },
];

export default function BlogAdminPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/blog', { search: query, status, category, page, limit });
  const [editing, setEditing] = useState(null); // { post } while the editor is open
  const [working, setWorking] = useState('');

  const restart = (change) => (value) => {
    change(value);
    setPage(1);
  };
  const closeEditor = useCallback(() => {
    setEditing(null);
    reload();
  }, [reload]);

  const openEdit = async (post) => {
    setWorking(post.id);
    try {
      const res = await axios.get(`/api/admin/blog/${post.id}`);
      setEditing({ post: res.data });
    } catch (err) {
      toast.error(err.response?.data?.message || 'The post could not be opened.');
    } finally {
      setWorking('');
    }
  };

  const togglePublish = async (post) => {
    const next = post.status === 'Published' ? 'Draft' : 'Published';
    setWorking(post.id);
    try {
      await axios.put(`/api/admin/blog/${post.id}`, { status: next });
      toast.success(next === 'Published' ? 'Post published.' : 'Post moved to draft. Shoppers can no longer see it.');
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'The post could not be changed.');
    } finally {
      setWorking('');
    }
  };

  const remove = (post) =>
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/blog/${post.id}`);
          toast.success('Post deleted.');
          reload();
        } catch (err) {
          toast.error(err.response?.data?.message || 'The post could not be deleted.');
        }
      },
      `Delete "${post.title}"? This cannot be undone.`,
      'Delete post?'
    );

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      {editing ? (
        <PostEditor key={editing.post?.id || 'new'} post={editing.post} onClose={closeEditor} />
      ) : (
        <div className="mx-auto max-w-6xl space-y-5">
          <AdminPageHeader
            title="Blog"
            subtitle={data ? `${formatNumber(data.counts.all)} posts, ${formatNumber(data.counts.Published)} live` : 'Guides and news shown on the website'}
            action={<AdminBtn onClick={() => setEditing({ post: null })}><Plus size={13} aria-hidden="true" /> New post</AdminBtn>}
          />

          <AdminCard className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1"><AdminSearch value={search} onChange={(e) => restart(setSearch)(e.target.value)} placeholder="Search by title…" /></div>
              <AdminSelect aria-label="Filter by category" value={category} onChange={(e) => restart(setCategory)(e.target.value)} className="w-full sm:w-56">
                <option value="">All categories</option>
                {BLOG_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </AdminSelect>
            </div>
            <FilterChips label="Filter by status" options={STATUS_FILTERS.map((f) => ({ value: f.value, label: f.label, count: data?.counts[f.count] }))} value={status} onChange={restart(setStatus)} />
          </AdminCard>

          <ListState data={data} error={error} isLoading={isLoading} onRetry={reload} isEmpty={!data?.items.length} emptyMessage={query || status || category ? 'No posts match your filters.' : 'No posts yet. Write the first one.'}>
            <div className="space-y-4">
              <AdminTable headers={['Post', 'Category', 'Date', 'Status', '']}>
                {data?.items.map((p) => (
                  <tr key={p.id} className="transition hover:bg-black/[0.02]">
                    <Td>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-ink/15 bg-mist">
                          {p.coverImage ? <img src={p.coverImage} alt="" loading="lazy" className="h-full w-full object-cover" /> : <ImageOff size={14} aria-hidden="true" className="text-ink/25" />}
                        </div>
                        <div className="min-w-[10rem] max-w-[13rem]">
                          <p className="truncate font-bold text-ink" title={p.title}>{p.title}</p>
                          <p className="truncate font-mono text-[11px] text-ink/45">/blog/{p.slug}</p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <p>{p.category}</p>
                      <p className="max-w-[9rem] truncate text-xs text-ink/50" title={p.author}>{p.author}</p>
                    </Td>
                    <Td className="whitespace-nowrap text-ink/60">{formatDay(p.publishedDay)}</Td>
                    <Td><StatusBadge status={p.effectiveStatus} /></Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <AdminBtn variant="ghost" className="!px-2.5" loading={working === p.id} disabled={Boolean(working)} onClick={() => togglePublish(p)}>
                          {p.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </AdminBtn>
                        {p.effectiveStatus === 'Published' ? (
                          <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className={iconButton} aria-label={`View ${p.title} on the website`} title="View"><Eye size={14} aria-hidden="true" /></a>
                        ) : null}
                        <button type="button" onClick={() => openEdit(p)} disabled={Boolean(working)} className={iconButton} aria-label={`Edit ${p.title}`} title="Edit"><Pencil size={14} aria-hidden="true" /></button>
                        <button type="button" onClick={() => remove(p)} disabled={Boolean(working)} className={`${iconButton} hover:!bg-danger/10 hover:!text-danger`} aria-label={`Delete ${p.title}`} title="Delete"><Trash2 size={14} aria-hidden="true" /></button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </AdminTable>
              <ListFooter data={data} onPageChange={setPage} onPageSizeChange={(size) => { setLimit(size); setPage(1); }} />
            </div>
          </ListState>
          <ConfirmModal />
        </div>
      )}
    </>
  );
}

BlogAdminPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
