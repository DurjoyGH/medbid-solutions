// pages/admin/products.js
import { useState, useEffect, useCallback, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import axios from 'axios';
import useConfirm from '@/hooks/useConfirm';
import useProductDraft, { newDraftKey } from '@/hooks/useProductDraft';
import AnnounceButton from '@/components/admin/AnnounceButton';
import {
  AdminPageHeader, AdminCard, AdminBtn, AdminSearch, AdminTable, Td, StatusBadge,
  SectionTitle, AdminField, AdminInput, AdminTextarea, AdminSelect, AdminLoading,
} from '@/components/admin/AdminShared';
import { FilterChips, ListFooter, ListState } from '@/components/admin/lists/ListParts';
import useApi, { useDebounced } from '@/components/admin/lists/useApi';
import Modal from '@/components/ui/Modal';
import usePublicSettings from '@/hooks/usePublicSettings';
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
import { formatNumber, formatPrice } from '@/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/utils/pagination';

const iconButton = 'flex h-9 w-9 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-mist hover:text-ink';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'Active', label: 'Active' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Coming Soon', label: 'Coming Soon' },
  { value: 'Sold Out', label: 'Sold Out' },
  { value: 'Archived', label: 'Archived' },
];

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
  const router = useRouter();
  const { confirmDelete, confirmAction, ConfirmModal } = useConfirm();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const query = useDebounced(search.trim());
  const { data, error, isLoading, reload } = useApi('/api/admin/products', { search: query, status: filterStatus, page, limit });
  const lowStock = usePublicSettings()?.lowStockThreshold ?? 15;
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [viewingStats, setViewingStats] = useState(null);
  const [loadedForm, setLoadedForm] = useState(null); // what an edit started with, to notice unsaved changes
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [isChecking, setIsChecking] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [draftKey, setDraftKey] = useState(null); // set only while adding a new product
  const bodyRef = useRef(null);
  const wizardRef = useRef(null);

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
    setBrands(brandsRes.data);
  }, []);

  useEffect(() => { fetchTaxonomy().catch(() => toast.error('Could not load categories and brands.')); }, [fetchTaxonomy]);
  useEffect(() => { fetchDrafts(); }, [fetchDrafts]);
  useEffect(() => { bodyRef.current?.scrollTo(0, 0); }, [currentStep]);

  const rootCategoryOf = (id) => categories.find((c) => c._id === id);
  // Inactive categories and brands cannot be picked, but a product that already has one still shows it.
  const subcategoriesOf = (rootId) => (rootCategoryOf(rootId)?.subcategories || []).filter((t) => t.isActive || t._id === form.categoryId);
  const choosableCategories = categories.filter((c) => c.isActive || c._id === form.rootCategoryId);
  const choosableBrands = brands.filter((b) => b.isActive || b._id === form.brandId);

  const closeView = useCallback(() => setViewingProduct(null), []);

  const openView = async (p) => {
    setViewingProduct(p);
    setViewingStats(null);
    try {
      const res = await axios.get(`/api/admin/products/${p._id}/stats`);
      setViewingStats(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load product stats.');
      setViewingProduct(null);
    }
  };

  const openWizard = ({ values, id = null, key = null, step = 1 }) => {
    setForm(values);
    setLoadedForm(id ? JSON.stringify(values) : null);
    setEditingId(id);
    setDraftKey(key);
    setCurrentStep(step);
    setErrors({});
    setShowForm(true);
  };

  const openNew = () => openWizard({ values: emptyForm, key: newDraftKey() });

  // The dashboard's "Add Product" shortcut opens the form straight away.
  useEffect(() => {
    if (!router.isReady || router.query.action !== 'new') return;
    router.replace('/admin/products', undefined, { shallow: true });
    openNew();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, router.query.action]);

  const resumeDraft = (saved) =>
    openWizard({ values: { ...emptyForm, ...saved.data }, key: saved.key, step: saved.step });

  const closeNow = async () => {
    setShowForm(false);
    if (!draftKey) return;
    await draft.flush();
    fetchDrafts();
  };

  // A new product is kept as a draft, but changes to a saved product are not: ask first.
  const closeWizard = () => {
    if (isSaving || uploading) return;
    if (editingId && loadedForm !== null && JSON.stringify(form) !== loadedForm) {
      return confirmAction({ title: 'Close without saving?', message: 'The changes you made to this product will be lost.', confirmText: 'Close without saving', onConfirm: closeNow });
    }
    return closeNow();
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
      toast.error(err.response?.data?.message || 'Failed to load product for editing.');
    }
  };

  // Escape closes the form (asking first if a saved product has unsaved changes). Focus moves
  // into the form when it opens, so the keyboard starts there.
  const closeRef = useRef(closeWizard);
  closeRef.current = closeWizard;
  useEffect(() => {
    if (!showForm) return undefined;
    const previous = document.activeElement;
    wizardRef.current?.focus();
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.target?.tagName === 'SELECT') return;
      if (wizardRef.current?.contains(document.activeElement)) closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previous && typeof previous.focus === 'function') previous.focus();
    };
  }, [showForm]);

  const handleDelete = (p) => {
    confirmDelete(async () => {
      try {
        const res = await axios.delete(`/api/admin/products/${p._id}`);
        toast.success(res.data.archived ? res.data.message : 'Product deleted.');
        reload();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete product.');
      }
    }, p.status === 'Archived'
      ? `Delete "${p.name}"? If customers ordered it, it stays archived for the order history.`
      : `Delete "${p.name}"? If customers ordered it, it is archived instead, so the order history stays complete.`, 'Delete product?');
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
      else toast.error(err.response?.data?.message || 'Failed to save product.');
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
    reload();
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
        toast.error(err.response?.data?.message || 'Could not check the product. Please try again.');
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
            else reject(new Error(res.error || res.message || 'Upload failed.'));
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

      <div className="mx-auto max-w-7xl space-y-5">
        <AdminPageHeader
          title="Products"
          subtitle={data ? `${formatNumber(data.counts.all)} product${data.counts.all === 1 ? '' : 's'}${query ? ' match this search' : ''}` : 'Manage catalog & inventory'}
          action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} aria-hidden="true" /> Add Product</AdminBtn>}
        />

        <AdminCard className="space-y-3">
          <AdminSearch value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or SKU…" />
          <FilterChips
            label="Filter by status"
            options={STATUS_FILTERS.map((f) => ({ ...f, count: data?.counts[f.value] ?? (data ? 0 : undefined) }))}
            value={filterStatus}
            onChange={(value) => { setFilterStatus(value); setPage(1); }}
          />
        </AdminCard>

        {(filterStatus === 'all' || filterStatus === 'Draft') && (
          <DraftList drafts={drafts} totalSteps={WIZARD_STEPS.length} onResume={resumeDraft} onDiscard={discardDraft} />
        )}

        <ListState data={data} error={error} isLoading={isLoading} onRetry={reload} isEmpty={!data?.items.length} emptyMessage={query || filterStatus !== 'all' ? 'No products match your filters.' : 'No products yet. Add the first one.'}>
          <div className="space-y-4">
            <AdminTable headers={['Product', 'SKU', 'Category', 'Brand', 'Price', 'Stock', 'Status', '']}>
              {data?.items.map((p) => (
                <tr key={p._id} className="transition hover:bg-black/[0.02]">
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden border border-ink/20 bg-mist">
                        {p.image ? <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center"><ImageOff size={14} aria-hidden="true" className="text-black/25" /></div>}
                      </div>
                      <span className="min-w-[9rem] break-words font-bold text-black">{p.name}</span>
                    </div>
                  </Td>
                  <Td><span className="font-mono text-[11px]">{p.sku}</span></Td>
                  <Td>{p.category?.name || '—'}</Td>
                  <Td>{p.brand?.name || '—'}</Td>
                  <Td className="whitespace-nowrap">
                    {p.salePrice ? (
                      <>
                        <span className="font-semibold text-ink">{formatPrice(p.salePrice)}</span>
                        <span className="ml-1.5 text-xs text-ink/45 line-through">{formatPrice(p.price)}</span>
                      </>
                    ) : formatPrice(p.price)}
                  </Td>
                  <Td className="whitespace-nowrap">
                    <span className={`tabular font-semibold ${p.stock === 0 ? 'text-danger' : p.stock <= lowStock ? 'text-ochre' : 'text-ink'}`}>{formatNumber(p.stock)}</span>
                    {p.stock === 0 && <span className="ml-1.5 text-xs text-danger">Out</span>}
                    {p.stock > 0 && p.stock <= lowStock && <span className="ml-1.5 text-xs text-ochre">Low</span>}
                  </Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    <div className="flex items-center gap-0.5">
                      {p.status === 'Active' && p.isNew && (
                        <AnnounceButton
                          endpoint={`/api/admin/products/${p._id}/announce`}
                          subject={`"${p.name}"`}
                          audience="New Arrivals"
                          announcedAt={p.announcedAt}
                          confirm={confirmAction}
                          onSent={reload}
                          className={iconButton}
                        />
                      )}
                      <button type="button" onClick={() => openView(p)} className={iconButton} aria-label={`View sales and stock of ${p.name}`} title="Sales & stock"><Eye size={15} strokeWidth={1.75} aria-hidden="true" /></button>
                      <button type="button" onClick={() => openEdit(p)} className={iconButton} aria-label={`Edit ${p.name}`} title="Edit"><Pencil size={14} strokeWidth={1.75} aria-hidden="true" /></button>
                      <button type="button" onClick={() => handleDelete(p)} className={`${iconButton} hover:!bg-danger/10 hover:!text-danger`} aria-label={`Delete ${p.name}`} title="Delete"><Trash2 size={14} strokeWidth={1.75} aria-hidden="true" /></button>
                    </div>
                  </Td>
                </tr>
              ))}
            </AdminTable>
            <ListFooter data={data} onPageChange={setPage} onPageSizeChange={(size) => { setLimit(size); setPage(1); }} />
          </div>
        </ListState>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 sm:p-4" data-lenis-prevent="true">
          <div ref={wizardRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="wizard-title" className="flex h-dvh w-full max-w-4xl flex-col overflow-hidden bg-white shadow-pop outline-none sm:h-[92dvh] sm:rounded-2xl">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-ink/10 px-5 py-3 sm:px-6">
              <div className="min-w-0">
                <h3 id="wizard-title" className="font-display text-base font-extrabold tracking-tight text-ink">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
                {draftKey && (
                  <p aria-live="polite" className={`truncate text-xs ${draft.status === 'error' ? 'text-danger' : 'text-ink/50'}`}>{draft.status === 'error' && draft.message ? draft.message : DRAFT_STATUS_TEXT[draft.status]}</p>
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
                    <AdminInput type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={(e) => updateForm({ price: e.target.value })} aria-invalid={Boolean(errors.price)} />
                  </AdminField>
                  <AdminField label="Sale Price (৳)" error={errors.salePrice}>
                    <AdminInput type="number" min="0" step="0.01" inputMode="decimal" value={form.salePrice} onChange={(e) => updateForm({ salePrice: e.target.value })} aria-invalid={Boolean(errors.salePrice)} placeholder="Leave blank if no sale" />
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
                      {choosableCategories.map((c) => <option key={c._id} value={c._id}>{c.name}{c.isActive ? '' : ' (inactive)'}</option>)}
                    </AdminSelect>
                  </AdminField>
                  <AdminField label="Type (Subcategory)" required>
                    <AdminSelect value={form.categoryId} onChange={(e) => updateForm({ categoryId: e.target.value })} disabled={!form.rootCategoryId} className="w-full">
                      <option value="">Select type</option>
                      {subcategoriesOf(form.rootCategoryId).map((t) => <option key={t._id} value={t._id}>{t.name}{t.isActive ? '' : ' (inactive)'}</option>)}
                    </AdminSelect>
                  </AdminField>
                  <AdminField label="Brand" required error={errors.brandId}>
                    <AdminSelect value={form.brandId} onChange={(e) => updateForm({ brandId: e.target.value })} aria-invalid={Boolean(errors.brandId)} className="w-full">
                      <option value="">Select brand</option>
                      {choosableBrands.map((b) => <option key={b._id} value={b._id}>{b.name}{b.isActive ? '' : ' (inactive)'}</option>)}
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

      <Modal open={Boolean(viewingProduct)} onClose={closeView} title="Sales & stock" description={viewingProduct ? `${viewingProduct.name} · ${viewingProduct.sku}` : undefined} size="md">
        {!viewingStats ? <AdminLoading variant="rows" /> : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Total Added</p><p className="tabular mt-1 font-display text-2xl font-extrabold text-black">{formatNumber(viewingStats.totalAdded)}</p></div>
              <div className="rounded-lg border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Total Sold</p><p className="tabular mt-1 font-display text-2xl font-extrabold text-black">{formatNumber(viewingStats.totalSold)}</p></div>
              <div className="rounded-lg border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Current Stock</p><p className="tabular mt-1 font-display text-2xl font-extrabold text-black">{formatNumber(viewingStats.currentStock)}</p></div>
              <div className="rounded-lg border border-ink/15 p-4 text-center"><p className="text-xs text-black/60">Revenue</p><p className="tabular mt-1 text-xl font-bold text-black">{formatPrice(viewingStats.totalRevenue)}</p></div>
            </div>
            <p className="text-xs text-ink/50">Sales do not include cancelled, returned or unpaid orders.</p>
            <div className="overflow-hidden rounded-lg border border-ink/15">
              <div className="border-b border-ink/15 bg-black/[0.03] px-4 py-2"><p className="text-xs font-semibold text-black">Size / Variant Breakdown</p></div>
              <div className="space-y-3 p-4">
                {viewingStats.sizesStats.length === 0 && <p className="text-[13px] text-ink/50">This product has no sizes yet.</p>}
                {viewingStats.sizesStats.map((s) => (
                  <div key={s.size || 'base'} className="flex items-center justify-between gap-2 text-[12px] text-black">
                    <span className="w-1/4 break-words font-bold">{s.size || 'Quantity'}</span><span className="w-1/4 text-center text-black/60">Added: {s.initialAdded}</span>
                    <span className="w-1/4 text-center text-black/60">Sold: {s.sold}</span><span className="w-1/4 text-right font-bold">Left: {s.currentStock}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal />
    </>
  );
}

ProductsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
