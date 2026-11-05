// pages/admin/brands.js
import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import axios from 'axios';
import useConfirm from '@/hooks/useConfirm';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminSearch, AdminTable, Td, StatusBadge,
  AdminField, AdminInput, AdminTextarea, EmptyState, AdminLoading,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, Upload, ImageOff } from 'lucide-react';

const emptyForm = { name: '', description: '', logo: null, status: 'Active' };

export default function BrandsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);

  const fetchBrands = useCallback(async () => {
    try {
      const res = await axios.get('/api/admin/brands');
      setBrands(res.data);
    } catch {
      toast.error('Failed to load brands.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchBrands(); }, [fetchBrands]);

  const filtered = brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (b) => { setForm({ name: b.name, description: b.description, logo: b.logo, status: b.isActive ? 'Active' : 'Inactive' }); setEditingId(b._id); setShowForm(true); };

  const handleDelete = (b) => {
    confirmDelete(
      async () => {
        try {
          await axios.delete(`/api/admin/brands/${b._id}`);
          toast.success('Brand deleted.');
          fetchBrands();
        } catch (err) {
          toast.error(err.response?.data?.error || 'Failed to delete brand.');
        }
      },
      b.productCount > 0 ? `"${b.name}" has ${b.productCount} product(s) assigned. Reassign them first.` : `Are you sure you want to delete "${b.name}"?`,
      'Delete Brand'
    );
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Brand name is required.');
    try {
      if (editingId) await axios.put(`/api/admin/brands/${editingId}`, form);
      else await axios.post('/api/admin/brands', form);
      setShowForm(false);
      toast.success(`Brand ${editingId ? 'updated' : 'created'}.`);
      fetchBrands();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save brand.');
    }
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
    if (url) fetch('/api/admin/upload/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imageUrl: url }) }).catch(() => {});
  };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <AdminPageHeader title="Brands" subtitle={`${brands.length} brands`} action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} /> Add Brand</AdminBtn>} />

      <AdminCard className="py-3">
        <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search brands…" />
      </AdminCard>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState message="No brands found." />
        ) : (
          <AdminTable headers={['Logo', 'Name', 'Slug', 'Description', 'Products', 'Status', '']}>
            {filtered.map((b) => (
              <tr key={b._id} className="hover:bg-black/[0.02] transition">
                <Td>
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden border border-[#272930]/20 bg-[#F5F5F5]">
                    {b.logo ? <img src={b.logo} alt={b.name} className="h-full w-full object-cover" /> : <span className="font-['Archivo'] text-[10px] font-extrabold text-black/40">{b.name.slice(0, 2).toUpperCase()}</span>}
                  </div>
                </Td>
                <Td><span className="font-bold text-black">{b.name}</span></Td>
                <Td><span className="font-mono text-[11px] text-black/50">/{b.slug}</span></Td>
                <Td><span className="line-clamp-1 text-black/60">{b.description || '—'}</span></Td>
                <Td>{b.productCount}</Td>
                <Td><StatusBadge status={b.isActive ? 'Active' : 'Inactive'} /></Td>
                <Td>
                  <div className="flex items-center gap-3">
                    <button onClick={() => openEdit(b)} className="text-black/40 hover:text-black"><Pencil size={14} strokeWidth={1.75} /></button>
                    <button onClick={() => handleDelete(b)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={14} strokeWidth={1.75} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </AdminTable>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-[#272930]/20">
            <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">{editingId ? 'Edit Brand' : 'New Brand'}</h3>
              <button onClick={() => setShowForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
            </div>
            <div className="space-y-4 p-6">
              <AdminField label="Brand Name" required>
                <AdminInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Aurelia" disabled={!!editingId} />
              </AdminField>
              {editingId && <p className="-mt-3 text-[10px] text-black/40">Name/slug can&apos;t be changed here — existing product references and /shop?brand= URLs depend on it staying stable.</p>}

              <AdminField label="Logo">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden border border-[#272930]/20 bg-[#F5F5F5]">
                    {form.logo ? <img src={form.logo} alt="Logo preview" className="h-full w-full object-cover" /> : <ImageOff size={18} className="text-black/25" />}
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="inline-flex w-fit cursor-pointer items-center gap-2 border border-[#272930]/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-black transition hover:bg-black hover:text-white">
                      <Upload size={12} strokeWidth={1.75} /> {uploading ? 'Uploading…' : form.logo ? 'Replace' : 'Upload Logo'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
                    </label>
                    {form.logo && <button type="button" onClick={removeLogo} className="text-left text-[10px] font-bold uppercase tracking-[0.1em] text-[#B3261E] hover:underline">Remove</button>}
                  </div>
                </div>
              </AdminField>

              <AdminField label="Description">
                <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
              </AdminField>

              <AdminField label="Status">
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </AdminField>

              <div className="flex justify-end gap-3 border-t border-[#272930]/20/10 pt-4">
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

BrandsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;
