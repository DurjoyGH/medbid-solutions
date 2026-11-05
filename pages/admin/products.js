// pages/admin/products.js
import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import axios from 'axios';
import useConfirm from '@/hooks/useConfirm';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminSearch, AdminTable, Td, StatusBadge,
  SectionTitle, AdminField, AdminInput, AdminTextarea, AdminSelect, EmptyState, AdminLoading,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, ImageOff, Upload, Eye } from 'lucide-react';
import Fuse from 'fuse.js';
import { colornames as colorNameList } from 'color-name-list';
import { getHex } from '@/utils/getHex';
import {
  DEFAULT_ESTIMATED_DELIVERY, DEFAULT_SHIPPING_NOTICE, DEFAULT_RETURN_POLICY, computeStockStatus,
} from '@/data/admin/catalogTaxonomy';

const fuse = new Fuse(colorNameList, { keys: ['name'], threshold: 0.3 });
const PAGE_SIZE = 20;

const emptyForm = {
  name: '', sku: '',
  rootCategoryId: '', categoryId: '', brandId: '',
  price: '', salePrice: '',
  description: '', shortDescription: '', materials: '', care: '', specifications: '',
  benefits: '', useCases: '',
  sizeGuide: { headers: ['Option', 'Details'], rows: [['', '']], tips: '' },
  estimatedDelivery: DEFAULT_ESTIMATED_DELIVERY, shippingNotice: DEFAULT_SHIPPING_NOTICE, returnPolicy: DEFAULT_RETURN_POLICY,
  status: 'Active', colors: [], sizes: [], hasSizes: true, baseQuantity: 0, images: [], isNew: false, isBestSeller: false,
};

const WIZARD_STEPS = [
  { id: 1, label: 'Basic Info', icon: '📝' },
  { id: 2, label: 'Category', icon: '🏷️' },
  { id: 3, label: 'Variants', icon: '🎨' },
  { id: 4, label: 'Details', icon: '📄' },
  { id: 5, label: 'Benefits', icon: '✨' },
  { id: 6, label: 'Size Guide', icon: '📏' },
  { id: 7, label: 'Shipping', icon: '🚚' },
  { id: 8, label: 'Media', icon: '🖼️' },
];

// NOTE: `categoryId` sent to the backend is always the LEAF/subcategory's
// real _id (e.g. "Audio") — rootCategory is derived server-side from its
// parent. `rootCategoryId` here is UI-only, used to filter which
// subcategories are offered in the "Type" dropdown.
export default function ProductsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [viewingStats, setViewingStats] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const [colorInput, setColorInput] = useState('');
  const [colorSuggestions, setColorSuggestions] = useState([]);

  const fetchTaxonomy = useCallback(async () => {
    const [catsRes, brandsRes] = await Promise.all([axios.get('/api/admin/categories'), axios.get('/api/admin/brands')]);
    setCategories(catsRes.data);
    setBrands(brandsRes.data.filter((b) => b.isActive));
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/admin/products', { params: { search, status: filterStatus, page: currentPage, limit: PAGE_SIZE } });
      setProducts(res.data.products);
      setTotalPages(res.data.totalPages);
    } catch {
      toast.error('Failed to load products.');
    } finally {
      setIsLoading(false);
    }
  }, [search, filterStatus, currentPage]);

  useEffect(() => { fetchTaxonomy(); }, [fetchTaxonomy]);
  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { setCurrentPage(1); }, [search, filterStatus]);

  const rootCategoryOf = (id) => categories.find((c) => c._id === id);
  const subcategoriesOf = (rootId) => rootCategoryOf(rootId)?.subcategories || [];

  const openView = async (p) => {
    setViewingProduct(p);
    setViewingStats(null);
    try {
      const res = await axios.get(`/api/admin/products/${p._id}/stats`);
      setViewingStats(res.data);
    } catch {
      toast.error('Failed to load product stats.');
    }
  };

  const openNew = () => { setForm(emptyForm); setEditingId(null); setCurrentStep(1); setShowForm(true); };

  const openEdit = async (p) => {
    try {
      const res = await axios.get(`/api/admin/products/${p._id}`);
      const product = res.data;
      const hasSizes = product.sizes && product.sizes.some(s => s.size && s.size !== 'No Size');
      const baseQuantity = !hasSizes && product.sizes?.length > 0 ? product.sizes[0].quantity : 0;
      const leafCategory = categories.flatMap((c) => c.subcategories).find((s) => s._id === product.category);

      setForm({
        ...product,
        rootCategoryId: leafCategory?.parentCategory || '',
        categoryId: product.category,
        brandId: product.brand,
        price: String(product.price), salePrice: product.salePrice ? String(product.salePrice) : '',
        sizes: (product.sizes || []).filter(s => s.size && s.size !== 'No Size').map((s) => ({ size: s.size, quantity: s.quantity, _id: s._id })),
        hasSizes: product.sizes?.length === 0 ? true : hasSizes,
        baseQuantity,
        description: Array.isArray(product.description) ? product.description.join('\n') : (product.description || ''),
        shortDescription: Array.isArray(product.shortDescription) ? product.shortDescription.join('\n') : (product.shortDescription || ''),
        materials: Array.isArray(product.materials) ? product.materials.join('\n') : (product.materials || ''),
        care: Array.isArray(product.care) ? product.care.join('\n') : '',
        specifications: Array.isArray(product.specifications) ? product.specifications.join('\n') : '',
        benefits: Array.isArray(product.benefits) ? product.benefits.join('\n') : (product.benefits || ''),
        useCases: Array.isArray(product.useCases) ? product.useCases.join('\n') : (product.useCases || ''),
        images: (product.images || []).map((img) => (typeof img === 'string' ? img : img.url)),
        sizeGuide: product.sizeGuide?.headers?.length > 0 ? product.sizeGuide : { headers: ['Option', 'Details'], rows: [['', '']], tips: '' },
      });
      setEditingId(product._id);
      setCurrentStep(1);
      setShowForm(true);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load product for editing.');
    }
  };

  const handleDelete = (p) => {
    confirmDelete(async () => {
      try {
        const res = await axios.delete(`/api/admin/products/${p._id}`);
        toast.success(res.data.archived ? 'Product has order history — archived instead of deleted.' : 'Product deleted.');
        fetchProducts();
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to delete product.');
      }
    }, `Are you sure you want to delete "${p.name}"? Products with order history will be archived instead.`);
  };

  const handleSave = async () => {
    if (!form.name || !form.sku || !form.categoryId || !form.brandId || !form.price) {
      return toast.error('Name, SKU, Category/Type, Brand, and Price are required.');
    }

    setIsSaving(true);
    const payload = {
      name: form.name, sku: form.sku, categoryId: form.categoryId, brandId: form.brandId,
      price: Number(form.price), salePrice: form.salePrice ? Number(form.salePrice) : null,
      description: typeof form.description === 'string' ? form.description.split('\n').filter(Boolean) : form.description,
      shortDescription: typeof form.shortDescription === 'string' ? form.shortDescription.split('\n').filter(Boolean) : form.shortDescription,
      materials: typeof form.materials === 'string' ? form.materials.split('\n').filter(Boolean) : form.materials,
      care: typeof form.care === 'string' ? form.care.split('\n').filter(Boolean) : form.care,
      specifications: typeof form.specifications === 'string' ? form.specifications.split('\n').filter(Boolean) : form.specifications,
      benefits: typeof form.benefits === 'string' ? form.benefits.split('\n').filter(Boolean) : form.benefits,
      useCases: typeof form.useCases === 'string' ? form.useCases.split('\n').filter(Boolean) : form.useCases,
      sizeGuide: form.sizeGuide, estimatedDelivery: form.estimatedDelivery, shippingNotice: form.shippingNotice, returnPolicy: form.returnPolicy,
      colors: form.colors, images: form.images, status: form.status, isNew: form.isNew, isBestSeller: form.isBestSeller,
      sizes: form.hasSizes ? form.sizes : [{ size: 'No Size', quantity: form.baseQuantity }],
    };

    try {
      if (editingId) await axios.put(`/api/admin/products/${editingId}`, payload);
      else await axios.post('/api/admin/products', payload);
      setShowForm(false);
      toast.success(`Product ${editingId ? 'updated' : 'created'}.`);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save product.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (form.images.length + files.length > 10) return toast.error('You can upload a maximum of 10 images.');
    const fd = new FormData();
    files.forEach((file) => fd.append('images', file));

    setUploading(true);
    setUploadProgress(0);
    try {
      const data = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin/upload');
        xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) setUploadProgress(Math.round((ev.loaded / ev.total) * 100)); };
        xhr.onload = () => {
          try {
            const res = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) resolve(res);
            else reject(new Error(res.error || 'Upload failed.'));
          } catch { reject(new Error('Upload failed.')); }
        };
        xhr.onerror = () => reject(new Error('Upload failed.'));
        xhr.send(fd);
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...data.urls] }));
      toast.success(`${data.urls.length} image(s) uploaded.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeImage = (indexToRemove) => {
    const imageUrl = form.images[indexToRemove];
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== indexToRemove) }));
    fetch('/api/admin/upload/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imageUrl }) }).catch(() => {});
  };

  const handleColorInputChange = (e) => {
    const val = e.target.value;
    setColorInput(val);
    setColorSuggestions(val.trim().length > 1 ? fuse.search(val).map((r) => r.item).slice(0, 5) : []);
  };
  const handleAddColor = (item) => { setForm((prev) => (prev.colors.includes(item.name) ? prev : { ...prev, colors: [...prev.colors, item.name] })); setColorInput(''); setColorSuggestions([]); };
  const handleRemoveColor = (name) => setForm((prev) => ({ ...prev, colors: prev.colors.filter((c) => c !== name) }));

  const toggleSize = (s) => {
    setForm((prev) => {
      const exists = prev.sizes.find((x) => x.size === s);
      return exists ? { ...prev, sizes: prev.sizes.filter((x) => x.size !== s) } : { ...prev, sizes: [...prev.sizes, { size: s, quantity: 0 }] };
    });
  };
  const updateSizeQuantity = (s, qty) => setForm((prev) => ({ ...prev, sizes: prev.sizes.map((x) => (x.size === s ? { ...x, quantity: parseInt(qty) || 0 } : x)) }));

  const addSgRow = () => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: [...f.sizeGuide.rows, f.sizeGuide.headers.map(() => '')] } }));
  const removeSgRow = (i) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: f.sizeGuide.rows.filter((_, idx) => idx !== i) } }));
  const addSgColumn = () => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: [...f.sizeGuide.headers, ''], rows: f.sizeGuide.rows.map((r) => [...r, '']) } }));
  const removeSgColumn = (i) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: f.sizeGuide.headers.filter((_, idx) => idx !== i), rows: f.sizeGuide.rows.map((r) => r.filter((_, idx) => idx !== i)) } }));
  const updateSgCell = (ri, ci, val) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: f.sizeGuide.rows.map((r, ri2) => (ri2 === ri ? r.map((c, ci2) => (ci2 === ci ? val : c)) : r)) } }));
  const updateSgHeader = (ci, val) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: f.sizeGuide.headers.map((h, i) => (i === ci ? val : h)) } }));

  const currentStockStatus = computeStockStatus(form.hasSizes ? form.sizes : [{ quantity: form.baseQuantity }]);

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, WIZARD_STEPS.length));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));
  const goToStep = (step) => setCurrentStep(step);
  const handleNext = () => {
    if (!canProceedFromStep(currentStep)) {
      return toast.error(currentStep === 1 ? 'Name, SKU and Price are required.' : 'Please select a category, type and brand.');
    }
    nextStep();
  };

  const canProceedFromStep = (step) => {
    switch (step) {
      case 1: return form.name && form.sku && form.price;
      case 2: return form.categoryId && form.brandId;
      default: return true;
    }
  };

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <AdminPageHeader title="Products" subtitle="Manage catalog & inventory" action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} /> Add Product</AdminBtn>} />

      <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1"><AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or SKU…" /></div>
        <AdminSelect value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="sm:w-44" options={[
          { value: 'all', label: 'All Statuses' }, { value: 'Active', label: 'Active' }, { value: 'Coming Soon', label: 'Coming Soon' },
          { value: 'Sold Out', label: 'Sold Out' }, { value: 'Draft', label: 'Draft' }, { value: 'Archived', label: 'Archived' },
        ]} />
      </AdminCard>

      <div className="mt-6">
        {isLoading ? <AdminLoading /> : products.length === 0 ? <EmptyState message="No products match your filters." /> : (
          <>
            <AdminTable headers={['Product', 'SKU', 'Category', 'Brand', 'Price', 'Status', '']}>
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-black/[0.02] transition">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden border border-[#272930]/20 bg-[#F5F5F5]">
                        {p.images?.[0] ? <img src={typeof p.images[0] === 'string' ? p.images[0] : p.images[0].url} alt={p.name} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center"><ImageOff size={14} className="text-black/25" /></div>}
                      </div>
                      <span className="font-bold text-black">{p.name}</span>
                    </div>
                  </Td>
                  <Td><span className="font-mono text-[11px]">{p.sku}</span></Td>
                  <Td>{p.category?.name || '—'}</Td>
                  <Td>{p.brand?.name || '—'}</Td>
                  <Td>৳{Number(p.price).toLocaleString()}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <button onClick={() => openView(p)} className="text-black/40 hover:text-black"><Eye size={15} strokeWidth={1.75} /></button>
                      <button onClick={() => openEdit(p)} className="text-black/40 hover:text-black"><Pencil size={14} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDelete(p)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={14} strokeWidth={1.75} /></button>
                    </div>
                  </Td>
                </tr>
              ))}
            </AdminTable>

            {totalPages > 1 && (
              <div className="mt-4 flex justify-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button key={page} onClick={() => setCurrentPage(page)} className={`flex h-8 w-8 items-center justify-center border-2 text-[11px] ${currentPage === page ? 'border-black bg-black text-white' : 'border-black/20 text-black/70 hover:border-[#272930]'}`}>{page}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-10">
          <div className="w-full max-w-4xl bg-white mb-20 border border-[#272930]/20 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#272930]/20 bg-white px-6 py-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
            </div>
            <div className="border-b border-[#272930]/20 bg-[#F5F5F5] px-4 py-4 sm:px-6">
              <ol className="flex items-center gap-1 overflow-x-auto theme-scrollbar">
                {WIZARD_STEPS.map((s, i) => {
                  const done = currentStep > s.id;
                  const active = currentStep === s.id;
                  return (
                    <li key={s.id} className="flex items-center">
                      <button type="button" onClick={() => goToStep(s.id)} disabled={s.id > currentStep && !(editingId)} className={`flex items-center gap-2 border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] transition ${active ? 'border-black bg-black text-white' : done ? 'border-black bg-white text-black' : 'border-black/20 bg-white text-black/50'} ${s.id > currentStep && !editingId ? 'cursor-not-allowed' : 'hover:border-black'}`}>
                        <span>{done ? '✓' : s.icon}</span><span className="whitespace-nowrap">{s.label}</span>
                      </button>
                      {i < WIZARD_STEPS.length - 1 && <span className={`mx-1 h-0.5 w-3 shrink-0 ${done ? 'bg-black' : 'bg-black/20'}`} />}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-2 text-[11px] text-black/50">Step {currentStep} of {WIZARD_STEPS.length}</p>
            </div>
            <div className="space-y-8 p-6 lg:p-8">
              {currentStep === 1 && (
              <div>
                <SectionTitle>Basic Information</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <AdminField label="Product Name" required>
                    <AdminInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Wireless Noise-Cancelling Headphones" />
                  </AdminField>
                  <AdminField label="SKU" required>
                    <AdminInput value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. NM-ELC-006" />
                  </AdminField>
                  <AdminField label="Price (৳)" required><AdminInput type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></AdminField>
                  <AdminField label="Sale Price (৳)"><AdminInput type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} placeholder="Leave blank if no sale" /></AdminField>
                  <AdminField label="Status">
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none">
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      {form.status === 'Coming Soon' && <option value="Coming Soon" disabled>Coming Soon</option>}
                      {form.status === 'Sold Out' && <option value="Sold Out" disabled>Sold Out</option>}
                      {form.status === 'Archived' && <option value="Archived" disabled>Archived</option>}
                    </select>
                  </AdminField>
                  <AdminField label="Stock Status (auto-calculated)">
                    <div className={`flex h-[42px] items-center border border-[#272930]/20/15 bg-black/[0.02] px-3 text-[13px] font-bold ${currentStockStatus === 'out-of-stock' ? 'text-[#B3261E]' : currentStockStatus === 'low-stock' ? 'text-[#8A6B00]' : 'text-[#2E6B34]'}`}>
                      {currentStockStatus === 'in-stock' ? 'In Stock' : currentStockStatus === 'low-stock' ? 'Low Stock' : 'Out of Stock'}
                    </div>
                  </AdminField>
                </div>
                <div className="mt-4 flex gap-4">
                  <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} className="accent-black" /><span className="text-[11px] uppercase tracking-[0.1em] text-black">New Arrival</span></label>
                  <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} className="accent-black" /><span className="text-[11px] uppercase tracking-[0.1em] text-black">Best Seller</span></label>
                </div>
              </div>
              )}
              {currentStep === 2 && (
              <div>
                <SectionTitle>Taxonomy</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
                  <AdminField label="Category" required>
                    <select
                      value={form.rootCategoryId}
                      onChange={(e) => setForm({ ...form, rootCategoryId: e.target.value, categoryId: subcategoriesOf(e.target.value)[0]?._id || '' })}
                      className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none"
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </AdminField>
                  <AdminField label="Type (Subcategory)" required>
                    <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} disabled={!form.rootCategoryId} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none disabled:opacity-50">
                      <option value="">Select type</option>
                      {subcategoriesOf(form.rootCategoryId).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </AdminField>
                  <AdminField label="Brand" required>
                    <select value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="w-full border border-[#272930]/20 bg-white px-3 py-2.5 text-[13px] focus:outline-none">
                      <option value="">Select brand</option>
                      {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                    </select>
                  </AdminField>
                </div>
              </div>
              )}
              {currentStep === 3 && (
              <div>
                <SectionTitle>Variants (Colors & Sizes)</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                  <AdminField label="Available Colors">
                    <div className="flex flex-col gap-3">
                      <div className="relative">
                        <AdminInput value={colorInput} onChange={handleColorInputChange} placeholder="Type a color (e.g. Teal)..." />
                        {colorSuggestions.length > 0 && (
                          <div className="absolute top-full left-0 z-50 mt-1 w-full border border-[#272930]/20 bg-white shadow-lg">
                            {colorSuggestions.map((item) => (
                              <div key={item.hex + item.name} onClick={() => handleAddColor(item)} className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-black/5">
                                <div className="h-4 w-4 rounded-full border border-black/20" style={{ backgroundColor: item.hex }} /><span className="text-[12px] text-black">{item.name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {form.colors.map((cName) => (
                          <div key={cName} className="flex items-center gap-2 border border-[#272930]/20/20 bg-black/[0.02] px-2 py-1 pr-1">
                            <div className="h-3 w-3 rounded-full border border-black/20" style={{ backgroundColor: getHex(cName) }} />
                            <span className="text-[11px] uppercase tracking-[0.05em] text-black">{cName}</span>
                            <button type="button" onClick={() => handleRemoveColor(cName)} className="ml-1 text-black/50 hover:text-[#B3261E]"><X size={12} /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </AdminField>

                  <AdminField label="Sizes / Variants & Quantities">
                    <div className="flex flex-col gap-3">
                      <div className="flex gap-4 mb-2">
                        <label className="flex cursor-pointer items-center gap-2">
                          <input type="radio" checked={form.hasSizes} onChange={() => setForm({ ...form, hasSizes: true })} className="accent-black" />
                          <span className="text-[12px] text-black">Size-wise Quantities</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-2">
                          <input type="radio" checked={!form.hasSizes} onChange={() => setForm({ ...form, hasSizes: false })} className="accent-black" />
                          <span className="text-[12px] text-black">Just Quantity</span>
                        </label>
                      </div>

                      {!form.hasSizes ? (
                        <div className="flex items-center gap-2 border border-[#272930]/20/15 bg-white px-3 py-2 w-full sm:w-1/2">
                          <span className="w-20 text-[11px] font-bold uppercase tracking-[0.05em] text-black">Quantity</span>
                          <input type="number" value={form.baseQuantity} onChange={(e) => setForm({ ...form, baseQuantity: parseInt(e.target.value) || 0 })} className="w-full text-[13px] text-black focus:outline-none" min="0" />
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-2">
                            {['Standard', 'Small', 'Medium', 'Large', 'XL'].map((s) => (
                              <button key={s} type="button" onClick={() => toggleSize(s)} className={`border-2 px-3 py-1 text-[11px] uppercase tracking-[0.1em] transition ${form.sizes.some((x) => x.size === s) ? 'border-black bg-black text-white' : 'border-black/20 text-black/70 hover:border-[#272930]'}`}>{s}</button>
                            ))}
                          </div>
                          {form.sizes.length > 0 && (
                            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                              {form.sizes.map((obj) => (
                                <div key={obj.size} className="flex items-center gap-2 border border-[#272930]/20/15 bg-white px-3 py-2">
                                  <span className="w-16 truncate text-[11px] font-bold uppercase tracking-[0.05em] text-black">{obj.size}</span>
                                  <input type="number" value={obj.quantity} onChange={(e) => updateSizeQuantity(obj.size, e.target.value)} className="w-full text-[13px] text-black focus:outline-none" min="0" />
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </AdminField>
                </div>
              </div>
              )}
              {currentStep === 4 && (
              <div>
                <SectionTitle>Product Details</SectionTitle>
                <div className="mt-4 space-y-4">
                  <AdminField label="Short Description (one per line)"><AdminTextarea value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} rows={2} /></AdminField>
                  <AdminField label="Full Description (one per line)"><AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} /></AdminField>
                  <AdminField label="Materials (one per line)"><AdminTextarea value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} rows={2} /></AdminField>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Specifications (one per line)"><AdminTextarea value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} rows={3} /></AdminField>
                    <AdminField label="Care Instructions (one per line)"><AdminTextarea value={form.care} onChange={(e) => setForm({ ...form, care: e.target.value })} rows={3} /></AdminField>
                  </div>
                </div>
              </div>
              )}
              {currentStep === 5 && (
              <div>
                <SectionTitle>Benefits & Use Cases</SectionTitle>
                <p className="mt-2 text-[12px] text-black/50">Shown on the product page. Enter one item per line.</p>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <AdminField label="Benefits (one per line)">
                    <AdminTextarea value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} rows={6} placeholder={'e.g. 30-hour battery life\nActive noise cancellation'} />
                  </AdminField>
                  <AdminField label="Use Cases (one per line)">
                    <AdminTextarea value={form.useCases} onChange={(e) => setForm({ ...form, useCases: e.target.value })} rows={6} placeholder={'e.g. Daily commute\nOffice & remote work'} />
                  </AdminField>
                </div>
              </div>
              )}
              {currentStep === 6 && (
              <div>
                <SectionTitle>Product-Specific Size / Spec Guide</SectionTitle>
                <div className="mt-4 border border-[#272930]/20/15 bg-white p-4">
                  <div className="overflow-x-auto pb-4 theme-scrollbar">
                    <div className="min-w-max space-y-2">
                      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${form.sizeGuide.headers.length}, minmax(140px, 1fr)) 32px` }}>
                        {form.sizeGuide.headers.map((h, ci) => (
                          <div key={ci} className="flex flex-col gap-1">
                            <AdminInput value={h} onChange={(e) => updateSgHeader(ci, e.target.value)} placeholder={`Column ${ci + 1}`} />
                            {form.sizeGuide.headers.length > 1 && <button type="button" onClick={() => removeSgColumn(ci)} className="self-end text-[10px] text-[#B3261E] hover:underline">Remove</button>}
                          </div>
                        ))}
                        <div />
                      </div>
                      {form.sizeGuide.rows.map((row, ri) => (
                        <div key={ri} className="grid items-center gap-2" style={{ gridTemplateColumns: `repeat(${form.sizeGuide.headers.length}, minmax(140px, 1fr)) 32px` }}>
                          {row.map((cell, ci) => <AdminInput key={ci} value={cell} onChange={(e) => updateSgCell(ri, ci, e.target.value)} placeholder="—" />)}
                          <button type="button" onClick={() => removeSgRow(ri)} className="flex items-center justify-center text-black/40 hover:text-[#B3261E]"><X size={14} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-4 mt-2 flex gap-4">
                    <AdminBtn type="button" variant="ghost" onClick={addSgRow}><Plus size={12} strokeWidth={2} /> Add Row</AdminBtn>
                    <AdminBtn type="button" variant="ghost" onClick={addSgColumn}><Plus size={12} strokeWidth={2} /> Add Column</AdminBtn>
                  </div>
                  <AdminField label="Tip / Note"><AdminTextarea value={form.sizeGuide.tips} onChange={(e) => setForm({ ...form, sizeGuide: { ...form.sizeGuide, tips: e.target.value } })} rows={2} /></AdminField>
                </div>
              </div>
              )}
              {currentStep === 7 && (
              <div>
                <SectionTitle>Shipping & Extras</SectionTitle>
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Estimated Delivery"><AdminInput value={form.estimatedDelivery} onChange={(e) => setForm({ ...form, estimatedDelivery: e.target.value })} /></AdminField>
                    <AdminField label="Shipping Notice"><AdminInput value={form.shippingNotice} onChange={(e) => setForm({ ...form, shippingNotice: e.target.value })} /></AdminField>
                  </div>
                  <AdminField label="Return Policy"><AdminInput value={form.returnPolicy} onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })} /></AdminField>
                </div>
              </div>
              )}
              {currentStep === 8 && (
              <div>
                <div className="flex items-center justify-between"><SectionTitle>Media (Max 10 images)</SectionTitle><span className="text-[11px] text-black/50">{form.images.length} / 10</span></div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="group relative aspect-[3/4] border border-[#272930]/20/15 bg-[#F5F5F5]">
                      <img src={img} alt={`Product ${idx}`} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                        <button type="button" onClick={() => removeImage(idx)} className="rounded-full bg-white p-2 text-[#B3261E] transition hover:bg-black hover:text-white"><Trash2 size={16} /></button>
                      </div>
                      {idx === 0 && <span className="absolute left-2 top-2 bg-[#FFD400] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-black border border-black">Cover</span>}
                    </div>
                  ))}
                  {form.images.length < 10 && (
                    <label className={`relative flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-black/30 text-black/50 transition hover:border-[#272930] hover:bg-black/5 hover:text-black ${uploading ? 'pointer-events-none opacity-70' : ''}`}>
                      {uploading ? (
                        <>
                          <span className="text-[10px] font-bold uppercase tracking-wide">{uploadProgress}%</span>
                          <div className="h-1 w-3/4 overflow-hidden bg-black/15"><div className="h-full bg-black transition-all duration-150" style={{ width: `${uploadProgress}%` }} /></div>
                        </>
                      ) : (
                        <><Upload size={22} strokeWidth={1.75} /><span className="text-[10px] font-bold uppercase tracking-wide">Upload Image</span></>
                      )}
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                    </label>
                  )}
                </div>
              </div>
              )}

              <div className="-mx-6 mt-8 flex items-center justify-between gap-3 border-t border-[#272930]/20 bg-white px-6 py-4 lg:-mx-8 lg:px-8">
                <AdminBtn variant="ghost" onClick={() => setShowForm(false)} disabled={isSaving}>Cancel</AdminBtn>
                <div className="flex gap-3">
                  {currentStep > 1 && <AdminBtn variant="ghost" onClick={prevStep} disabled={isSaving}>← Back</AdminBtn>}
                  {currentStep < WIZARD_STEPS.length && <AdminBtn onClick={handleNext}>Next →</AdminBtn>}
                  {(currentStep === WIZARD_STEPS.length || editingId) && <AdminBtn onClick={handleSave} disabled={isSaving}>{isSaving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}</AdminBtn>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewingProduct && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#272930]/20 px-6 py-4">
              <div><h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">Inventory Details</h3><p className="font-mono text-sm font-bold text-black">{viewingProduct.sku}</p></div>
              <button onClick={() => setViewingProduct(null)} className="text-black/50 hover:text-black"><X size={20} /></button>
            </div>
            <div className="flex-1 space-y-6 p-6">
              {!viewingStats ? <AdminLoading /> : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-[#272930]/20/15 p-4 text-center"><p className="text-[10px] uppercase tracking-[0.15em] text-black/60">Total Added</p><p className="mt-1 font-['Archivo'] font-extrabold text-2xl text-black">{viewingStats.totalAdded}</p></div>
                    <div className="border border-[#272930]/20/15 p-4 text-center"><p className="text-[10px] uppercase tracking-[0.15em] text-black/60">Total Sold</p><p className="mt-1 font-['Archivo'] font-extrabold text-2xl text-black">{viewingStats.totalSold}</p></div>
                    <div className="border border-[#272930]/20/15 p-4 text-center"><p className="text-[10px] uppercase tracking-[0.15em] text-black/60">Current Stock</p><p className="mt-1 font-['Archivo'] font-extrabold text-2xl text-black">{viewingStats.currentStock}</p></div>
                    <div className="border border-[#272930]/20/15 p-4 text-center"><p className="text-[10px] uppercase tracking-[0.15em] text-black/60">Revenue Gen.</p><p className="mt-1 text-xl font-bold text-black">৳{viewingStats.totalRevenue.toLocaleString()}</p></div>
                  </div>
                  <div className="border border-[#272930]/20/15">
                    <div className="border-b border-[#272930]/20/15 bg-black/[0.03] px-4 py-2"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black">Size / Variant Breakdown</p></div>
                    <div className="space-y-3 p-4">
                      {viewingStats.sizesStats.map((s) => (
                        <div key={s.size} className="flex items-center justify-between text-[12px] text-black">
                          <span className="w-1/4 font-bold">{s.size || 'Quantity'}</span><span className="w-1/4 text-center text-black/60">Added: {s.initialAdded}</span>
                          <span className="w-1/4 text-center text-black/60">Sold: {s.sold}</span><span className="w-1/4 text-right font-bold">Left: {s.currentStock}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal />
    </>
  );
}

ProductsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;
