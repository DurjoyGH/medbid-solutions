// pages/admin/products.js
import { useState, useEffect, useCallback, useRef } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import axios from 'axios';
import useConfirm from '@/hooks/useConfirm';
import useProductDraft, { newDraftKey } from '@/hooks/useProductDraft';
import AnnounceButton from '@/components/admin/AnnounceButton';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminSearch, AdminTable, Td, StatusBadge,
  SectionTitle, AdminField, AdminInput, AdminTextarea, AdminSelect, EmptyState, AdminLoading,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import WizardStepper from '@/components/admin/products/WizardStepper';
import VariantsStep from '@/components/admin/products/VariantsStep';
import SizeGuideStep from '@/components/admin/products/SizeGuideStep';
import MediaStep, { MAX_IMAGES } from '@/components/admin/products/MediaStep';
import DraftList from '@/components/admin/products/DraftList';
import Spinner from '@/components/ui/Spinner';
import { Plus, Pencil, Trash2, X, ImageOff, Eye } from 'lucide-react';
import { emptyForm, buildPayload, productToForm } from '@/lib/products/form';
import { FIELD_STEP, validateProduct, firstErrorStep } from '@/lib/products/validation';

const PAGE_SIZE = 20;

const WIZARD_STEPS = [
  { id: 1, label: 'Basic Info' },
  { id: 2, label: 'Category' },
  { id: 3, label: 'Variants' },
  { id: 4, label: 'Details' },
  { id: 5, label: 'Benefits' },
  { id: 6, label: 'Size Guide' },
  { id: 7, label: 'Shipping' },
  { id: 8, label: 'Media' },
];

/** Steps whose fields can clash with existing data, so Next asks the server. */
const SERVER_CHECKED_STEPS = new Set([1, 2, 3]);

const DRAFT_STATUS_TEXT = {
  idle: 'Changes are saved as a draft automatically.',
  saving: 'Saving draft…',
  saved: 'Draft saved.',
  error: 'Draft could not be saved. Check your connection.',
};

// NOTE: `categoryId` sent to the backend is always the LEAF/subcategory's
// real _id (e.g. "Audio") — rootCategory is derived server-side from its
// parent. `rootCategoryId` here is UI-only, used to filter which
// subcategories are offered in the "Type" dropdown.
export default function ProductsPage() {
  const { confirmDelete, confirmAction, ConfirmModal } = useConfirm();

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
  const [errors, setErrors] = useState({});
  const [isChecking, setIsChecking] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [draftKey, setDraftKey] = useState(null); // set only while adding a new product
  const bodyRef = useRef(null);

  const draft = useProductDraft(draftKey, form, currentStep);

  const fetchDrafts = useCallback(async () => {
    try {
      const res = await axios.get('/api/admin/product-drafts');
      setDrafts(res.data);
    } catch {
      toast.error('Failed to load drafts.');
    }
  }, []);

  const fetchTaxonomy = useCallback(async () => {
    const [catsRes, brandsRes] = await Promise.all([axios.get('/api/admin/categories'), axios.get('/api/admin/brands/options')]);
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
  useEffect(() => { fetchDrafts(); }, [fetchDrafts]);
  useEffect(() => { bodyRef.current?.scrollTo(0, 0); }, [currentStep]);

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

  const openWizard = ({ values, id = null, key = null, step = 1 }) => {
    setForm(values);
    setEditingId(id);
    setDraftKey(key);
    setCurrentStep(step);
    setErrors({});
    setShowForm(true);
  };

  const openNew = () => openWizard({ values: emptyForm, key: newDraftKey() });

  const resumeDraft = (saved) =>
    openWizard({ values: { ...emptyForm, ...saved.data }, key: saved.key, step: saved.step });

  const closeWizard = async () => {
    setShowForm(false);
    if (!draftKey) return;
    await draft.flush();
    fetchDrafts();
  };

  const discardDraft = (saved) => {
    confirmDelete(async () => {
      try {
        await draft.discard(saved.key);
        if (saved.key === draftKey) setDraftKey(null);
        setDrafts((prev) => prev.filter((d) => d.key !== saved.key));
        toast.success('Draft discarded.');
      } catch {
        toast.error('Failed to discard draft.');
      }
    }, 'This unfinished product will be removed.', 'Discard draft?', 'Discard');
  };

  const openEdit = async (p) => {
    try {
      const res = await axios.get(`/api/admin/products/${p._id}`);
      openWizard({ values: productToForm(res.data, categories), id: res.data._id });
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

  /** Updates form fields and clears the errors shown for them. */
  const updateForm = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((field) => delete next[field]);
      if ('hasSizes' in patch || 'baseQuantity' in patch) delete next.sizes;
      return next;
    });
  };

  const showErrors = (found) => {
    setErrors(found);
    setCurrentStep(firstErrorStep(found));
    toast.error(Object.values(found)[0]);
  };

  const handleSave = async () => {
    const payload = buildPayload(form);
    const found = validateProduct(payload);
    if (Object.keys(found).length) return showErrors(found);

    setIsSaving(true);
    try {
      if (editingId) await axios.put(`/api/admin/products/${editingId}`, payload);
      else await axios.post('/api/admin/products', payload);
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors && Object.keys(serverErrors).length) showErrors(serverErrors);
      else toast.error(err.response?.data?.error || 'Failed to save product.');
      setIsSaving(false);
      return;
    }

    toast.success(`Product ${editingId ? 'updated' : 'created'}.`);
    setShowForm(false);
    setIsSaving(false);
    if (draftKey) {
      const key = draftKey;
      setDraftKey(null);
      // The product exists now; a leftover draft can still be discarded by hand.
      await draft.discard(key).catch((err) => console.error('Draft cleanup failed:', err));
      fetchDrafts();
    }
    fetchProducts();
  };

  /** Moves on only when everything on the current step is valid. */
  const handleNext = async () => {
    const payload = buildPayload(form);
    const onThisStep = (all) => Object.fromEntries(Object.entries(all).filter(([field]) => FIELD_STEP[field] === currentStep));

    let found = onThisStep(validateProduct(payload));
    if (!Object.keys(found).length && SERVER_CHECKED_STEPS.has(currentStep)) {
      setIsChecking(true);
      try {
        const res = await axios.post('/api/admin/products/validate', { ...payload, id: editingId });
        found = onThisStep(res.data.errors);
      } catch (err) {
        toast.error(err.response?.data?.error || 'Could not check the product. Please try again.');
        return;
      } finally {
        setIsChecking(false);
      }
    }

    if (Object.keys(found).length) return showErrors(found);
    setErrors({});
    setCurrentStep((step) => Math.min(step + 1, WIZARD_STEPS.length));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    e.target.value = ''; // lets the same file be picked again
    if (!files.length) return;
    if (form.images.length + files.length > MAX_IMAGES) return toast.error(`You can upload a maximum of ${MAX_IMAGES} images.`);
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

  // Nothing is deleted here: the server removes the file after "Save Changes",
  // so closing the form leaves the product as it was.
  const removeImage = (indexToRemove) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== indexToRemove) }));
  };

  const makeCover = (index) => {
    setForm((prev) => ({ ...prev, images: [prev.images[index], ...prev.images.filter((_, i) => i !== index)] }));
    toast.success('Cover image changed.');
  };

  const errorSteps = new Set(Object.keys(errors).map((field) => FIELD_STEP[field]));
  const isLastStep = currentStep === WIZARD_STEPS.length;
  const isBusy = isSaving || isChecking || uploading;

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

      {(filterStatus === 'all' || filterStatus === 'Draft') && (
        <DraftList drafts={drafts} totalSteps={WIZARD_STEPS.length} onResume={resumeDraft} onDiscard={discardDraft} />
      )}

      <div className="mt-6">
        {isLoading ? <AdminLoading variant="rows" /> : products.length === 0 ? <EmptyState message="No products match your filters." /> : (
          <>
            <AdminTable headers={['Product', 'SKU', 'Category', 'Brand', 'Price', 'Status', '']}>
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-black/[0.02] transition">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden border border-ink/20 bg-mist">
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
                      {p.status === 'Active' && p.isNew && (
                        <AnnounceButton
                          endpoint={`/api/admin/products/${p._id}/announce`}
                          subject={`"${p.name}"`}
                          audience="New Arrivals"
                          announcedAt={p.announcedAt}
                          confirm={confirmAction}
                          onSent={(announcedAt) => setProducts((prev) => prev.map((x) => (x._id === p._id ? { ...x, announcedAt } : x)))}
                        />
                      )}
                      <button onClick={() => openView(p)} className="text-black/40 hover:text-black"><Eye size={15} strokeWidth={1.75} /></button>
                      <button onClick={() => openEdit(p)} className="text-black/40 hover:text-black"><Pencil size={14} strokeWidth={1.75} /></button>
                      <button onClick={() => handleDelete(p)} className="text-black/40 hover:text-danger"><Trash2 size={14} strokeWidth={1.75} /></button>
                    </div>
                  </Td>
                </tr>
              ))}
            </AdminTable>

            {totalPages > 1 && (
              <div className="mt-4 flex justify-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button key={page} onClick={() => setCurrentPage(page)} className={`flex h-8 w-8 items-center justify-center border-2 text-[11px] ${currentPage === page ? 'border-black bg-black text-white' : 'border-black/20 text-black/70 hover:border-ink'}`}>{page}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 sm:p-4" data-lenis-prevent="true">
          <div role="dialog" aria-modal="true" aria-labelledby="wizard-title" className="flex h-dvh w-full max-w-4xl flex-col overflow-hidden bg-white shadow-pop sm:h-[92dvh] sm:rounded-2xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-ink/10 px-5 py-3 sm:px-6">
              <div className="min-w-0">
                <h3 id="wizard-title" className="font-display text-base font-extrabold tracking-tight text-ink">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
                {draftKey && (
                  <p aria-live="polite" className={`truncate text-xs ${draft.status === 'error' ? 'text-danger' : 'text-ink/50'}`}>{DRAFT_STATUS_TEXT[draft.status]}</p>
                )}
              </div>
              <button type="button" onClick={closeWizard} disabled={isSaving || uploading} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/50 hover:bg-mist hover:text-ink disabled:opacity-40"><X size={18} aria-hidden="true" /></button>
            </div>

            <WizardStepper
              steps={WIZARD_STEPS}
              current={currentStep}
              errorSteps={errorSteps}
              canOpen={(id) => Boolean(editingId) || id <= currentStep}
              onSelect={setCurrentStep}
            />

            <div ref={bodyRef} className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 lg:p-8" data-lenis-prevent="true">
              {currentStep === 1 && (
              <div>
                <SectionTitle>Basic Information</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <AdminField label="Product Name" required error={errors.name}>
                    <AdminInput value={form.name} onChange={(e) => updateForm({ name: e.target.value })} aria-invalid={Boolean(errors.name)} placeholder="e.g. Wireless Noise-Cancelling Headphones" />
                  </AdminField>
                  <AdminField label="SKU" required error={errors.sku} hint={editingId ? 'The SKU cannot be changed after the product is created.' : undefined}>
                    <AdminInput value={form.sku} onChange={(e) => updateForm({ sku: e.target.value })} aria-invalid={Boolean(errors.sku)} disabled={Boolean(editingId)} placeholder="e.g. MB-ELC-006" />
                  </AdminField>
                  <AdminField label="Price (৳)" required error={errors.price}>
                    <AdminInput type="number" min="0" value={form.price} onChange={(e) => updateForm({ price: e.target.value })} aria-invalid={Boolean(errors.price)} />
                  </AdminField>
                  <AdminField label="Sale Price (৳)" error={errors.salePrice}>
                    <AdminInput type="number" min="0" value={form.salePrice} onChange={(e) => updateForm({ salePrice: e.target.value })} aria-invalid={Boolean(errors.salePrice)} placeholder="Leave blank if no sale" />
                  </AdminField>
                  <AdminField label="Status">
                    <AdminSelect value={form.status} onChange={(e) => updateForm({ status: e.target.value })} className="w-full">
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      {form.status === 'Coming Soon' && <option value="Coming Soon" disabled>Coming Soon</option>}
                      {form.status === 'Sold Out' && <option value="Sold Out" disabled>Sold Out</option>}
                      {form.status === 'Archived' && <option value="Archived" disabled>Archived</option>}
                    </AdminSelect>
                  </AdminField>
                </div>
                <div className="mt-4 flex gap-4">
                  <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={form.isNew} onChange={(e) => updateForm({ isNew: e.target.checked })} className="accent-black" /><span className="text-[13px] text-black">New Arrival</span></label>
                  <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={form.isBestSeller} onChange={(e) => updateForm({ isBestSeller: e.target.checked })} className="accent-black" /><span className="text-[13px] text-black">Best Seller</span></label>
                </div>
              </div>
              )}
              {currentStep === 2 && (
              <div>
                <SectionTitle>Taxonomy</SectionTitle>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
                  <AdminField label="Category" required error={errors.categoryId}>
                    <AdminSelect
                      value={form.rootCategoryId}
                      aria-invalid={Boolean(errors.categoryId)}
                      onChange={(e) => updateForm({ rootCategoryId: e.target.value, categoryId: subcategoriesOf(e.target.value)[0]?._id || '' })}
                      className="w-full"
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </AdminSelect>
                  </AdminField>
                  <AdminField label="Type (Subcategory)" required>
                    <AdminSelect value={form.categoryId} onChange={(e) => updateForm({ categoryId: e.target.value })} disabled={!form.rootCategoryId} className="w-full">
                      <option value="">Select type</option>
                      {subcategoriesOf(form.rootCategoryId).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </AdminSelect>
                  </AdminField>
                  <AdminField label="Brand" required error={errors.brandId}>
                    <AdminSelect value={form.brandId} onChange={(e) => updateForm({ brandId: e.target.value })} aria-invalid={Boolean(errors.brandId)} className="w-full">
                      <option value="">Select brand</option>
                      {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                    </AdminSelect>
                  </AdminField>
                </div>
              </div>
              )}
              {currentStep === 3 && <VariantsStep form={form} onChange={updateForm} error={errors.sizes} />}
              {currentStep === 4 && (
              <div>
                <SectionTitle>Product Details</SectionTitle>
                <div className="mt-4 space-y-4">
                  <AdminField label="Short Description" hint="One short paragraph, shown beside the product photo."><AdminTextarea className="no-scrollbar" value={form.shortDescription} onChange={(e) => updateForm({ shortDescription: e.target.value })} rows={3} /></AdminField>
                  <p className="rounded-lg bg-mist px-3 py-2 text-[12px] text-black/60">In the fields below, write one item per line. Start a line with an emoji or ✓ and it is used as that line’s bullet.</p>
                  <AdminField label="Full Description (one per line)"><AdminTextarea className="no-scrollbar" value={form.description} onChange={(e) => updateForm({ description: e.target.value })} rows={4} /></AdminField>
                  <AdminField label="Materials (one per line)"><AdminTextarea className="no-scrollbar" value={form.materials} onChange={(e) => updateForm({ materials: e.target.value })} rows={2} /></AdminField>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Specifications (one per line)"><AdminTextarea className="no-scrollbar" value={form.specifications} onChange={(e) => updateForm({ specifications: e.target.value })} rows={3} /></AdminField>
                    <AdminField label="Care Instructions (one per line)"><AdminTextarea className="no-scrollbar" value={form.care} onChange={(e) => updateForm({ care: e.target.value })} rows={3} /></AdminField>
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
                    <AdminTextarea className="no-scrollbar" value={form.benefits} onChange={(e) => updateForm({ benefits: e.target.value })} rows={6} placeholder={'e.g. 30-hour battery life\nActive noise cancellation'} />
                  </AdminField>
                  <AdminField label="Use Cases (one per line)">
                    <AdminTextarea className="no-scrollbar" value={form.useCases} onChange={(e) => updateForm({ useCases: e.target.value })} rows={6} placeholder={'e.g. Daily commute\nOffice & remote work'} />
                  </AdminField>
                </div>
              </div>
              )}
              {currentStep === 6 && <SizeGuideStep guide={form.sizeGuide} onChange={(sizeGuide) => updateForm({ sizeGuide })} />}
              {currentStep === 7 && (
              <div>
                <SectionTitle>Shipping & Extras</SectionTitle>
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Estimated Delivery" hint="Leave empty to show the delivery days from Settings."><AdminInput value={form.estimatedDelivery} onChange={(e) => updateForm({ estimatedDelivery: e.target.value })} /></AdminField>
                    <AdminField label="Shipping Notice"><AdminInput value={form.shippingNotice} onChange={(e) => updateForm({ shippingNotice: e.target.value })} /></AdminField>
                  </div>
                  <AdminField label="Return Policy"><AdminInput value={form.returnPolicy} onChange={(e) => updateForm({ returnPolicy: e.target.value })} /></AdminField>
                </div>
              </div>
              )}
              {currentStep === 8 && (
                <MediaStep images={form.images} uploading={uploading} progress={uploadProgress} onUpload={handleImageUpload} onRemove={removeImage} onMakeCover={makeCover} />
              )}
            </div>

            <div className="safe-bottom shrink-0 border-t border-ink/10 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <AdminBtn variant="ghost" onClick={closeWizard} disabled={isSaving || uploading}>{draftKey ? 'Close' : 'Cancel'}</AdminBtn>
                <div className="flex flex-wrap gap-2">
                  {currentStep > 1 && <AdminBtn variant="ghost" onClick={() => setCurrentStep((step) => step - 1)} disabled={isBusy}>← Back</AdminBtn>}
                  {!isLastStep && (
                    <AdminBtn onClick={handleNext} disabled={isBusy} aria-busy={isChecking || undefined}>
                      {isChecking ? <><Spinner size={14} /> Checking…</> : 'Next →'}
                    </AdminBtn>
                  )}
                  {(isLastStep || editingId) && (
                    <AdminBtn onClick={handleSave} disabled={isBusy} aria-busy={isSaving || undefined}>
                      {isSaving ? <><Spinner size={14} /> Saving…</> : editingId ? 'Save Changes' : 'Create Product'}
                    </AdminBtn>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewingProduct && (
        <div data-lenis-prevent="true" className="fixed inset-0 z-50 overscroll-contain flex justify-end bg-ink/55">
          <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-pop overscroll-contain">
            <div className="flex items-center justify-between border-b border-ink/20 px-6 py-4">
              <div><h3 className="text-[13px] font-semibold text-black">Inventory Details</h3><p className="font-mono text-sm font-bold text-black">{viewingProduct.sku}</p></div>
              <button onClick={() => setViewingProduct(null)} className="text-black/50 hover:text-black"><X size={20} /></button>
            </div>
            <div className="flex-1 space-y-6 p-6">
              {!viewingStats ? <AdminLoading variant="rows" /> : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Total Added</p><p className="mt-1 font-display font-extrabold text-2xl text-black">{viewingStats.totalAdded}</p></div>
                    <div className="border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Total Sold</p><p className="mt-1 font-display font-extrabold text-2xl text-black">{viewingStats.totalSold}</p></div>
                    <div className="border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Current Stock</p><p className="mt-1 font-display font-extrabold text-2xl text-black">{viewingStats.currentStock}</p></div>
                    <div className="border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Revenue Gen.</p><p className="mt-1 text-xl font-bold text-black">৳{viewingStats.totalRevenue.toLocaleString()}</p></div>
                  </div>
                  <div className="border border-ink/15">
                    <div className="border-b border-ink/15 bg-black/[0.03] px-4 py-2"><p className="text-xs font-semibold text-black">Size / Variant Breakdown</p></div>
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
