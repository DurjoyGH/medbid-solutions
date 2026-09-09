// pages/admin/products.js
import Head from 'next/head';
import { useState } from 'react';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  SectionTitle,
  AdminField,
  AdminInput,
  AdminTextarea,
  AdminSelect,
  EmptyState,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, ImageOff, Upload, Eye } from 'lucide-react';
import { toast } from 'sonner';
import useConfirm from '@/hooks/useConfirm';
import { colornames as colorNameList } from 'color-name-list';
import Fuse from 'fuse.js';
import { getHex } from '@/utils/getHex';
import { products as seedProducts } from '@/data/products/productsData';
import { brands as brandDirectory } from '@/data/home/brandsData';
import {
  CATEGORY_TAXONOMY,
  DEFAULT_ESTIMATED_DELIVERY,
  DEFAULT_SHIPPING_NOTICE,
  DEFAULT_RETURN_POLICY,
  getMockProductStats,
  computeStockStatus,
} from '@/data/admin/catalogTaxonomy';

const fuse = new Fuse(colorNameList, { keys: ['name'], threshold: 0.3 });

const emptyForm = {
  name: '', slug: '', sku: '',
  category: CATEGORY_TAXONOMY[0].slug,
  type: CATEGORY_TAXONOMY[0].types[0],
  brand: brandDirectory[0]?.id || '',
  price: '', salePrice: '',
  description: '', shortDescription: '', materials: '', care: '', specifications: '',
  sizeGuide: { headers: ['Option', 'Details'], rows: [['', '']], tips: '' },
  estimatedDelivery: DEFAULT_ESTIMATED_DELIVERY,
  shippingNotice: DEFAULT_SHIPPING_NOTICE,
  returnPolicy: DEFAULT_RETURN_POLICY,
  status: 'Active', colors: [], sizes: [], images: [], isNew: false, isBestSeller: false,
};

// NOTE (MVP Step 1 — Frontend): Product data is seeded from the same mock
// catalog the public site uses (data/products/productsData.js), and all
// add/edit/delete actions here operate on local state only — nothing
// persists across a page refresh yet. Real persistence via
// /api/admin/products -> MongoDB returns in Step 2 (Database) / Step 3
// (Backend). Image upload (Cloudinary) is real and already works, since
// it's independent of product persistence.
export default function ProductsPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [products, setProducts] = useState(seedProducts);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);

  const [colorInput, setColorInput] = useState('');
  const [colorSuggestions, setColorSuggestions] = useState([]);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const categoryForSlug = (slug) => CATEGORY_TAXONOMY.find((c) => c.slug === slug);

  const openView = (p) => setViewingProduct(p);

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };

  const openEdit = (p) => {
    setForm({
      ...p,
      category: p.category?.slug || p.category,
      brand: p.brand?.slug || p.brand,
      price: String(p.price),
      salePrice: p.salePrice ? String(p.salePrice) : '',
      sizes: (p.sizes || []).map((s) => (typeof s === 'string' ? { size: s, quantity: 0 } : s)),
      care: Array.isArray(p.care) ? p.care.join('\n') : p.care || '',
      specifications: Array.isArray(p.specifications) ? p.specifications.join('\n') : p.specifications || '',
      sizeGuide: (p.sizeGuide && p.sizeGuide.headers?.length > 0)
        ? p.sizeGuide
        : { headers: ['Option', 'Details'], rows: [['', '']], tips: '' },
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success('Product deleted (local only — not yet persisted).');
    });
  };

  const handleSave = () => {
    if (!form.name || !form.sku || !form.category || !form.price) {
      toast.error('Name, SKU, Category, and Price are required.');
      return;
    }

    setIsSaving(true);

    const categoryMeta = categoryForSlug(form.category);
    const brandMeta = brandDirectory.find((b) => b.id === form.brand);

    const payload = {
      ...form,
      category: { slug: form.category, name: categoryMeta?.name || form.category },
      brand: { slug: form.brand, name: brandMeta?.name || form.brand },
      price: Number(form.price),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      sizes: form.sizes.map((s) => (typeof s === 'string' ? { size: s, quantity: 0 } : s)),
      care: typeof form.care === 'string' ? form.care.split('\n').filter(Boolean) : form.care,
      specifications: typeof form.specifications === 'string' ? form.specifications.split('\n').filter(Boolean) : form.specifications,
    };
    payload.stock = computeStockStatus(payload.sizes);

    setTimeout(() => {
      if (editingId) {
        setProducts((prev) => prev.map((p) => (p.id === editingId ? { ...p, ...payload } : p)));
      } else {
        const newProduct = { ...payload, id: `p${Date.now()}`, createdAt: new Date().toISOString() };
        setProducts((prev) => [newProduct, ...prev]);
      }
      setShowForm(false);
      setIsSaving(false);
      toast.success(`Product ${editingId ? 'updated' : 'created'} (local only — not yet persisted).`);
    }, 300);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (form.images.length + files.length > 10) {
      toast.error('You can upload a maximum of 10 images.');
      return;
    }
    const fd = new FormData();
    files.forEach((file) => fd.append('images', file));

    setUploading(true);
    setUploadProgress(0);

    try {
      const data = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin/upload');

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setUploadProgress(Math.round((event.loaded / event.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const res = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) resolve(res);
            else reject(new Error(res.error || 'Upload failed.'));
          } catch {
            reject(new Error('Upload failed.'));
          }
        };

        xhr.onerror = () => reject(new Error('Upload failed.'));
        xhr.send(fd);
      });

      setForm((prev) => ({ ...prev, images: [...prev.images, ...data.urls] }));
      toast.success(`${data.urls.length} image${data.urls.length > 1 ? 's' : ''} uploaded.`);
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

    fetch('/api/admin/upload/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl }),
    }).catch(() => {});
  };

  const handleColorInputChange = (e) => {
    const val = e.target.value;
    setColorInput(val);
    if (val.trim().length > 1) {
      setColorSuggestions(fuse.search(val).map((res) => res.item).slice(0, 5));
    } else {
      setColorSuggestions([]);
    }
  };

  const handleAddColor = (colorItem) => {
    const colorName = colorItem.name;
    setForm((prev) => {
      const current = prev.colors || [];
      return current.includes(colorName) ? prev : { ...prev, colors: [...current, colorName] };
    });
    setColorInput('');
    setColorSuggestions([]);
  };

  const handleRemoveColor = (colorName) => {
    setForm((prev) => ({ ...prev, colors: (prev.colors || []).filter((c) => c !== colorName) }));
  };

  const toggleSize = (s) => {
    setForm((prev) => {
      const current = prev.sizes || [];
      const exists = current.find((x) => (x.size || x) === s);
      return exists
        ? { ...prev, sizes: current.filter((x) => (x.size || x) !== s) }
        : { ...prev, sizes: [...current, { size: s, quantity: 0 }] };
    });
  };

  const updateSizeQuantity = (s, qty) => {
    setForm((prev) => ({
      ...prev,
      sizes: (prev.sizes || []).map((x) => ((x.size || x) === s ? { size: s, quantity: parseInt(qty) || 0 } : x)),
    }));
  };

  const addSgRow = () => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: [...f.sizeGuide.rows, f.sizeGuide.headers.map(() => '')] } }));
  const removeSgRow = (i) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: f.sizeGuide.rows.filter((_, idx) => idx !== i) } }));
  const addSgColumn = () => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: [...f.sizeGuide.headers, ''], rows: f.sizeGuide.rows.map((r) => [...r, '']) } }));
  const removeSgColumn = (i) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: f.sizeGuide.headers.filter((_, idx) => idx !== i), rows: f.sizeGuide.rows.map((r) => r.filter((_, idx) => idx !== i)) } }));
  const updateSgCell = (ri, ci, val) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, rows: f.sizeGuide.rows.map((r, ri2) => (ri2 === ri ? r.map((c, ci2) => (ci2 === ci ? val : c)) : r)) } }));
  const updateSgHeader = (ci, val) => setForm((f) => ({ ...f, sizeGuide: { ...f.sizeGuide, headers: f.sizeGuide.headers.map((h, i) => (i === ci ? val : h)) } }));

  const selectedCategoryTypes = categoryForSlug(form.category)?.types || [];
  const currentStockStatus = computeStockStatus(form.sizes);

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <AdminPageHeader
        title="Products"
        subtitle={`${products.length} products total`}
        action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} /> Add Product</AdminBtn>}
      />

      <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or SKU…" />
        </div>
        <AdminSelect
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full sm:w-44"
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'Active', label: 'Active' },
            { value: 'Coming Soon', label: 'Coming Soon' },
            { value: 'Sold Out', label: 'Sold Out' },
            { value: 'Draft', label: 'Draft' },
          ]}
        />
      </AdminCard>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState message="No products match your filters." />
        ) : (
          <AdminTable headers={['Product', 'SKU', 'Category', 'Brand', 'Price', 'Qty', 'Stock', 'Status', '']}>
            {filtered.map((p) => {
              const totalQty = p.sizes ? p.sizes.reduce((acc, s) => acc + (s.quantity || 0), 0) : 0;
              return (
                <tr key={p.id} className="hover:bg-black/[0.02] transition">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden border-2 border-black bg-[#F5F5F5]">
                        {p.images && p.images.length > 0 ? (
                          <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ImageOff size={14} className="text-black/25" />
                          </div>
                        )}
                      </div>
                      <span className="font-bold text-black">{p.name}</span>
                    </div>
                  </Td>
                  <Td><span className="font-mono text-[11px]">{p.sku}</span></Td>
                  <Td>{p.category?.name || '—'}</Td>
                  <Td>{p.brand?.name || '—'}</Td>
                  <Td>৳{p.price.toLocaleString()}</Td>
                  <Td>{totalQty}</Td>
                  <Td>
                    <span className={p.stock === 'out-of-stock' ? 'text-[#B3261E]' : p.stock === 'low-stock' ? 'text-[#8A6B00]' : 'text-[#2E6B34]'}>
                      {p.stock === 'in-stock' ? 'In Stock' : p.stock === 'low-stock' ? 'Low Stock' : 'Out of Stock'}
                    </span>
                  </Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <button onClick={() => openView(p)} className="text-black/40 transition hover:text-black"><Eye size={15} strokeWidth={1.75} /></button>
                      <button onClick={() => openEdit(p)} className="text-black/40 transition hover:text-black"><Pencil size={14} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDelete(p.id)} className="text-black/40 transition hover:text-[#B3261E]"><Trash2 size={14} strokeWidth={1.75} /></button>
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
          <div className="w-full max-w-4xl bg-white mb-20 border-2 border-black shadow-xl">
            <div className="flex items-center justify-between border-b-2 border-black bg-white px-6 py-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-black/50 transition hover:text-black"><X size={18} /></button>
            </div>

            <div className="space-y-8 p-6 lg:p-8">
              {/* Basic Info */}
              <div>
                <SectionTitle>Basic Information</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <AdminField label="Product Name" required>
                    <AdminInput
                      value={form.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm({ ...form, name: val, slug: val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') });
                      }}
                      placeholder="e.g. Wireless Noise-Cancelling Headphones"
                    />
                  </AdminField>
                  <AdminField label="Auto-generated Slug">
                    <div className="flex h-[42px] items-center overflow-x-auto whitespace-nowrap border-2 border-black/15 bg-black/[0.02] px-3 font-mono text-[13px] text-black/60 theme-scrollbar">
                      {form.slug || 'auto-generated-slug'}
                    </div>
                  </AdminField>
                  <AdminField label="SKU" required>
                    <AdminInput value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. NM-ELC-006" />
                  </AdminField>
                  <AdminField label="Price (৳)" required>
                    <AdminInput type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="4200" />
                  </AdminField>
                  <AdminField label="Sale Price (৳)">
                    <AdminInput type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} placeholder="Leave blank if no sale" />
                  </AdminField>
                  <AdminField label="Status">
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none">
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      {form.status === 'Coming Soon' && <option value="Coming Soon" disabled>Coming Soon</option>}
                      {form.status === 'Sold Out' && <option value="Sold Out" disabled>Sold Out</option>}
                    </select>
                  </AdminField>
                  <AdminField label="Stock Status (auto-calculated)">
                    <div className={`flex h-[42px] min-w-0 items-center border-2 border-black/15 bg-black/[0.02] px-3 text-[13px] font-bold ${
                      currentStockStatus === 'out-of-stock' ? 'text-[#B3261E]' : currentStockStatus === 'low-stock' ? 'text-[#8A6B00]' : 'text-[#2E6B34]'
                    }`}>
                      <span className="shrink-0">{currentStockStatus === 'in-stock' ? 'In Stock' : currentStockStatus === 'low-stock' ? 'Low Stock' : 'Out of Stock'}</span>
                      <span className="ml-2 truncate font-normal text-black/40">— based on size quantities below</span>
                    </div>
                  </AdminField>
                </div>

                <div className="mt-4 flex flex-wrap gap-4">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} className="accent-black" />
                    <span className="text-[11px] uppercase tracking-[0.1em] text-black">New Arrival</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} className="accent-black" />
                    <span className="text-[11px] uppercase tracking-[0.1em] text-black">Best Seller</span>
                  </label>
                </div>
              </div>

              {/* Taxonomy */}
              <div>
                <SectionTitle>Taxonomy</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
                  <AdminField label="Category" required>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value, type: categoryForSlug(e.target.value)?.types[0] || '' })}
                      className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none"
                    >
                      {CATEGORY_TAXONOMY.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </select>
                  </AdminField>
                  <AdminField label="Product Type" required>
                    <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none">
                      {selectedCategoryTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </AdminField>
                  <AdminField label="Brand" required>
                    <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none">
                      {brandDirectory.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </AdminField>
                </div>
              </div>

              {/* Variants */}
              <div>
                <SectionTitle>Variants (Colors & Sizes)</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                  <AdminField label="Available Colors">
                    <div className="flex flex-col gap-3">
                      <div className="relative">
                        <AdminInput value={colorInput} onChange={handleColorInputChange} placeholder="Type a color (e.g. Teal)..." />
                        {colorSuggestions.length > 0 && (
                          <div className="absolute top-full left-0 z-50 mt-1 w-full border-2 border-black bg-white shadow-lg">
                            {colorSuggestions.map((item) => (
                              <div key={item.hex + item.name} onClick={() => handleAddColor(item)} className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-black/5">
                                <div className="h-4 w-4 rounded-full border border-black/20" style={{ backgroundColor: item.hex }} />
                                <span className="text-[12px] text-black">{item.name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {form.colors?.map((cName) => (
                          <div key={cName} className="flex items-center gap-2 border-2 border-black/20 bg-black/[0.02] px-2 py-1 pr-1">
                            <div className="h-3 w-3 rounded-full border border-black/20" style={{ backgroundColor: getHex(cName) }} />
                            <span className="text-[11px] uppercase tracking-[0.05em] text-black">{cName}</span>
                            <button type="button" onClick={() => handleRemoveColor(cName)} className="ml-1 text-black/50 hover:text-[#B3261E]">
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </AdminField>

                  <AdminField label="Sizes / Variants & Quantities">
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-wrap gap-2">
                        {['Standard', 'Small', 'Medium', 'Large', 'XL'].map((s) => {
                          const isSelected = form.sizes?.some((x) => (x.size || x) === s);
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => toggleSize(s)}
                              className={`border-2 px-3 py-1 text-[11px] uppercase tracking-[0.1em] transition ${
                                isSelected ? 'border-black bg-black text-white' : 'border-black/20 text-black/70 hover:border-black'
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-black/40">Quick presets above, or type a custom variant name directly in the quantity list below after adding one.</p>
                      {form.sizes?.length > 0 && (
                        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {form.sizes.map((obj, i) => {
                            const sizeName = obj.size || obj;
                            const qty = obj.quantity !== undefined ? obj.quantity : 0;
                            return (
                              <div key={i} className="flex items-center gap-2 border-2 border-black/15 bg-white px-3 py-2">
                                <span className="w-16 truncate text-[11px] font-bold uppercase tracking-[0.05em] text-black">{sizeName}</span>
                                <input
                                  type="number"
                                  value={qty}
                                  onChange={(e) => updateSizeQuantity(sizeName, e.target.value)}
                                  className="w-full text-[13px] text-black focus:outline-none"
                                  placeholder="Qty"
                                  min="0"
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </AdminField>
                </div>
              </div>

              {/* Details */}
              <div>
                <SectionTitle>Product Details</SectionTitle>
                <div className="mt-4 space-y-4">
                  <AdminField label="Short Description">
                    <AdminTextarea value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} rows={2} placeholder="Brief summary for product cards..." />
                  </AdminField>
                  <AdminField label="Full Description">
                    <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Full product description..." />
                  </AdminField>
                  <AdminField label="Materials">
                    <AdminTextarea value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} rows={2} placeholder="Material / construction notes..." />
                  </AdminField>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Specifications (one per line)">
                      <AdminTextarea value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} rows={3} placeholder={'Bluetooth 5.3\n30-hour battery life'} />
                    </AdminField>
                    <AdminField label="Care Instructions (one per line)">
                      <AdminTextarea value={form.care} onChange={(e) => setForm({ ...form, care: e.target.value })} rows={3} placeholder={'Wipe with a dry cloth\nAvoid direct sunlight'} />
                    </AdminField>
                  </div>
                </div>
              </div>

              {/* Size Guide Table */}
              <div>
                <SectionTitle>Product-Specific Size / Spec Guide</SectionTitle>
                <div className="mt-4 border-2 border-black/15 bg-white p-4">
                  <div className="overflow-x-auto pb-4 theme-scrollbar">
                    <div className="min-w-max space-y-2">
                      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${form.sizeGuide?.headers?.length || 0}, minmax(140px, 1fr)) 32px` }}>
                        {form.sizeGuide?.headers?.map((h, ci) => (
                          <div key={ci} className="flex flex-col gap-1">
                            <AdminInput value={h} onChange={(e) => updateSgHeader(ci, e.target.value)} placeholder={`Column ${ci + 1}`} className="!text-[11px]" />
                            {form.sizeGuide?.headers?.length > 1 && (
                              <button type="button" onClick={() => removeSgColumn(ci)} className="self-end text-[10px] text-[#B3261E] hover:underline">
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                        <div />
                      </div>

                      <div className="space-y-2">
                        {form.sizeGuide?.rows?.map((row, ri) => (
                          <div key={ri} className="grid items-center gap-2" style={{ gridTemplateColumns: `repeat(${form.sizeGuide?.headers?.length || 0}, minmax(140px, 1fr)) 32px` }}>
                            {row.map((cell, ci) => (
                              <AdminInput key={ci} value={cell} onChange={(e) => updateSgCell(ri, ci, e.target.value)} placeholder="—" className="!text-[12px]" />
                            ))}
                            <button type="button" onClick={() => removeSgRow(ri)} className="flex items-center justify-center text-black/40 hover:text-[#B3261E]">
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mb-4 mt-2 flex flex-wrap gap-3 sm:gap-4">
                    <AdminBtn type="button" variant="ghost" onClick={addSgRow}><Plus size={12} strokeWidth={2} /> Add Row</AdminBtn>
                    <AdminBtn type="button" variant="ghost" onClick={addSgColumn}><Plus size={12} strokeWidth={2} /> Add Column</AdminBtn>
                  </div>

                  <AdminField label="Tip / Note">
                    <AdminTextarea value={form.sizeGuide?.tips || ''} onChange={(e) => setForm({ ...form, sizeGuide: { ...form.sizeGuide, tips: e.target.value } })} rows={2} placeholder="e.g. Choose the larger option if you expect to upgrade later…" />
                  </AdminField>
                </div>
              </div>

              {/* Shipping & Extras */}
              <div>
                <SectionTitle>Shipping & Extras</SectionTitle>
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Estimated Delivery">
                      <AdminInput value={form.estimatedDelivery} onChange={(e) => setForm({ ...form, estimatedDelivery: e.target.value })} />
                    </AdminField>
                    <AdminField label="Shipping Notice">
                      <AdminInput value={form.shippingNotice} onChange={(e) => setForm({ ...form, shippingNotice: e.target.value })} />
                    </AdminField>
                  </div>
                  <AdminField label="Return Policy">
                    <AdminInput value={form.returnPolicy} onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })} />
                  </AdminField>
                </div>
              </div>

              {/* Media */}
              <div>
                <div className="flex items-center justify-between">
                  <SectionTitle>Media (Max 10 images)</SectionTitle>
                  <span className="text-[11px] text-black/50">{form.images?.length || 0} / 10</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {form.images?.map((img, idx) => (
                    <div key={idx} className="group relative aspect-[3/4] border-2 border-black/15 bg-[#F5F5F5]">
                      <img src={img} alt={`Product ${idx}`} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                        <button type="button" onClick={() => removeImage(idx)} className="rounded-full bg-white p-2 text-[#B3261E] transition hover:bg-black hover:text-white">
                          <Trash2 size={16} />
                        </button>
                        <span className="text-[9px] font-bold uppercase text-white">Remove</span>
                      </div>
                      {idx === 0 && (
                        <span className="absolute left-2 top-2 bg-[#FFD400] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-black border border-black">Cover</span>
                      )}
                    </div>
                  ))}

                  {(!form.images || form.images.length < 10) && (
                    <label className={`relative flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-black/30 text-black/50 transition hover:border-black hover:bg-black/5 hover:text-black ${uploading ? 'pointer-events-none opacity-70' : ''}`}>
                      {uploading ? (
                        <>
                          <span className="text-[10px] font-bold uppercase tracking-wide">{uploadProgress}%</span>
                          <div className="h-1 w-3/4 overflow-hidden bg-black/15">
                            <div className="h-full bg-black transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                          </div>
                        </>
                      ) : (
                        <>
                          <Upload size={22} strokeWidth={1.75} />
                          <span className="text-[10px] font-bold uppercase tracking-wide">Upload Image</span>
                        </>
                      )}
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                    </label>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="-mx-6 mt-8 flex justify-end gap-3 border-t-2 border-black bg-white px-6 py-4 lg:-mx-8 lg:px-8">
                <AdminBtn variant="ghost" onClick={() => setShowForm(false)} disabled={isSaving}>Cancel</AdminBtn>
                <AdminBtn onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : (editingId ? 'Save Changes' : 'Create Product')}
                </AdminBtn>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Drawer */}
      {viewingProduct && (
        <ProductDetailsDrawer product={viewingProduct} onClose={() => setViewingProduct(null)} />
      )}

      <ConfirmModal />
    </>
  );
}

function ProductDetailsDrawer({ product, onClose }) {
  const stats = getMockProductStats(product);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-black px-6 py-4">
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">Inventory Details</h3>
            <p className="font-mono text-sm font-bold text-black">{product.sku}</p>
          </div>
          <button onClick={onClose} className="text-black/50 hover:text-black"><X size={20} /></button>
        </div>

        <div className="flex-1 space-y-6 p-6">
          <div className="flex items-start gap-4">
            <div className="h-20 w-16 shrink-0 overflow-hidden border-2 border-black bg-[#F5F5F5]">
              {product.images?.length > 0 ? (
                <img src={product.images[0]} className="h-full w-full object-cover" alt={product.name} />
              ) : <ImageOff className="m-auto h-full text-black/25" />}
            </div>
            <div>
              <h4 className="font-['Archivo'] font-extrabold text-base text-black">{product.name}</h4>
              <p className="mt-1 text-[11px] uppercase tracking-widest text-black/60">{product.category?.name} · {product.brand?.name}</p>
            </div>
          </div>

          <p className="border-2 border-dashed border-black/15 bg-black/[0.02] p-3 text-[10px] leading-relaxed text-black/50">
            Mock stats — Step 1 has no historical Order data yet. Real figures will aggregate actual order line items in Step 2/3.
          </p>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="border-2 border-black/15 p-3 sm:p-4 text-center">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.15em] text-black/60">Total Added</p>
              <p className="mt-1 font-['Archivo'] font-extrabold text-xl sm:text-2xl text-black">{stats.totalAdded}</p>
            </div>
            <div className="border-2 border-black/15 p-3 sm:p-4 text-center">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.15em] text-black/60">Total Sold</p>
              <p className="mt-1 font-['Archivo'] font-extrabold text-xl sm:text-2xl text-black">{stats.totalSold}</p>
            </div>
            <div className="border-2 border-black/15 p-3 sm:p-4 text-center">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.15em] text-black/60">Current Stock</p>
              <p className="mt-1 font-['Archivo'] font-extrabold text-xl sm:text-2xl text-black">{stats.currentStock}</p>
            </div>
            <div className="border-2 border-black/15 p-3 sm:p-4 text-center">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.15em] text-black/60">Revenue Gen.</p>
              <p className="mt-1 text-lg sm:text-xl font-bold text-black">৳{stats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>

          <div className="border-2 border-black/15">
            <div className="border-b-2 border-black/15 bg-black/[0.03] px-3 py-2 sm:px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black">Size / Variant Breakdown</p>
            </div>
            <div className="space-y-3 p-3 sm:p-4">
              {stats.sizesStats.map((s) => (
                <div key={s.size} className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-black sm:flex-nowrap sm:text-[12px]">
                  <span className="w-full font-bold sm:w-1/4">{s.size}</span>
                  <span className="w-[30%] text-black/60 sm:w-1/4 sm:text-center">Added: {s.initialAdded}</span>
                  <span className="w-[30%] text-black/60 sm:w-1/4 sm:text-center">Sold: {s.sold}</span>
                  <span className="w-[30%] text-right font-bold sm:w-1/4">Left: {s.currentStock}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

ProductsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
