// pages/admin/brands.js
import { useState } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import useConfirm from '@/hooks/useConfirm';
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
  EmptyState,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, Upload, ImageOff } from 'lucide-react';
import { brands as seedBrands } from '@/data/home/brandsData';
import { products } from '@/data/products/productsData';

function buildInitialBrands() {
  // NOTE: data/home/brandsData.js only ever held { id, name } — the minimum
  // needed to render the Navbar/Shop/Homepage brand strip. Extending each
  // entry here with description/logo/status for real management, without
  // changing the ids the rest of the site already references.
  return seedBrands.map((b) => ({
    ...b,
    slug: b.id,
    logo: null,
    description: '',
    status: 'Active',
  }));
}

const emptyForm = { name: '', slug: '', description: '', logo: null, status: 'Active' };
const autoSlug = (name) => name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

function getBrandProductCount(slug) {
  return products.filter((p) => (p.brand?.slug ?? p.brand) === slug).length;
}

// NOTE (MVP Step 1 — Frontend): Seeded from data/home/brandsData.js, the
// same list already wired into the live Navbar megamenu, homepage brand
// strip, Shop brand filter, and the Product form's Brand dropdown. All
// add/edit/delete actions here are local-state only. Real persistence
// (a proper Brand model — id, name, slug, logo_url, description, is_active
// — matching the DB Design doc's brand-service schema) is Step 2/3 work;
// once that lands, every one of those site sections switches from the
// static import to a live query against this same data.
export default function BrandsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [brands, setBrands] = useState(buildInitialBrands);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);

  const filtered = brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));

  const openNew = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (b) => {
    setForm({ name: b.name, slug: b.slug, description: b.description, logo: b.logo, status: b.status });
    setEditingId(b.id);
    setShowForm(true);
  };

  const handleDelete = (b) => {
    const count = getBrandProductCount(b.slug);
    confirmDelete(
      () => {
        setBrands((prev) => prev.filter((x) => x.id !== b.id));
        toast.success('Brand deleted (local only — not yet persisted).');
      },
      count > 0
        ? `"${b.name}" has ${count} product${count > 1 ? 's' : ''} assigned. Deleting it will leave those products without a valid brand. Continue?`
        : `Are you sure you want to delete "${b.name}"?`,
      'Delete Brand'
    );
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error('Brand name is required.');
      return;
    }

    if (editingId) {
      setBrands((prev) => prev.map((b) => (b.id === editingId ? { ...b, ...form, slug: b.slug } : b)));
    } else {
      const slug = autoSlug(form.name);
      if (brands.some((b) => b.slug === slug)) {
        toast.error('A brand with this name already exists.');
        return;
      }
      setBrands((prev) => [...prev, { id: slug, slug, ...form }]);
    }

    setShowForm(false);
    toast.success(`Brand ${editingId ? 'updated' : 'created'} (local only — not yet persisted).`);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append('images', file);

    setUploading(true);
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setForm((prev) => ({ ...prev, logo: data.urls[0] }));
      toast.success('Logo uploaded.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = () => {
    const url = form.logo;
    setForm((prev) => ({ ...prev, logo: null }));
    if (url) {
      fetch('/api/admin/upload/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: url }),
      }).catch(() => {});
    }
  };

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <AdminPageHeader
        title="Brands"
        subtitle={`${brands.length} brands`}
        action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} /> Add Brand</AdminBtn>}
      />

      <AdminCard className="py-3">
        <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search brands…" />
      </AdminCard>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState message="No brands found." />
        ) : (
          <AdminTable headers={['Logo', 'Name', 'Slug', 'Description', 'Products', 'Status', '']}>
            {filtered.map((b) => {
              const count = getBrandProductCount(b.slug);
              return (
                <tr key={b.id} className="hover:bg-black/[0.02] transition">
                  <Td>
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden border-2 border-black bg-[#F5F5F5]">
                      {b.logo ? (
                        <img src={b.logo} alt={b.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="font-['Archivo'] text-[10px] font-extrabold text-black/40">
                          {b.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </Td>
                  <Td><span className="font-bold text-black">{b.name}</span></Td>
                  <Td><span className="font-mono text-[11px] text-black/50">/{b.slug}</span></Td>
                  <Td><span className="line-clamp-1 text-black/60">{b.description || '—'}</span></Td>
                  <Td>{count}</Td>
                  <Td><StatusBadge status={b.status} /></Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <button onClick={() => openEdit(b)} className="text-black/40 hover:text-black"><Pencil size={14} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDelete(b)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={14} strokeWidth={1.75} /></button>
                    </div>
                  </Td>
                </tr>
              );
            })}
          </AdminTable>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-10">
          <div className="my-10 w-full max-w-md bg-white border-2 border-black shadow-xl">
            <div className="flex items-center justify-between border-b-2 border-black px-6 py-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">
                {editingId ? 'Edit Brand' : 'New Brand'}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
            </div>

            <div className="space-y-4 p-6">
              <AdminField label="Brand Name" required>
                <AdminInput
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Aurelia"
                />
              </AdminField>

              {editingId && (
                <AdminField label="Slug">
                  <div className="border-2 border-black/15 bg-black/[0.02] px-3 py-2.5 font-mono text-[13px] text-black/60">
                    /{form.slug}
                  </div>
                </AdminField>
              )}

              <AdminField label="Logo">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden border-2 border-black bg-[#F5F5F5]">
                    {form.logo ? (
                      <img src={form.logo} alt="Logo preview" className="h-full w-full object-cover" />
                    ) : (
                      <ImageOff size={18} className="text-black/25" />
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="inline-flex w-fit cursor-pointer items-center gap-2 border-2 border-black px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-black transition hover:bg-black hover:text-white">
                      <Upload size={12} strokeWidth={1.75} />
                      {uploading ? 'Uploading…' : form.logo ? 'Replace' : 'Upload Logo'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
                    </label>
                    {form.logo && (
                      <button type="button" onClick={removeLogo} className="text-left text-[10px] font-bold uppercase tracking-[0.1em] text-[#B3261E] hover:underline">
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </AdminField>

              <AdminField label="Description">
                <AdminTextarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Shown on the brand's storefront page…"
                  rows={3}
                />
              </AdminField>

              <AdminField label="Status">
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </AdminField>

              <div className="flex justify-end gap-3 border-t-2 border-black/10 pt-4">
                <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                <AdminBtn onClick={handleSave}>{editingId ? 'Save Changes' : 'Create'}</AdminBtn>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal />
    </>
  );
}

BrandsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
