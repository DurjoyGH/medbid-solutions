// components/admin/brands/BrandDialog.jsx — create or edit one brand.
import { useCallback, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { ImageOff, Upload } from 'lucide-react';
import { AdminBtn, AdminField, AdminInput, AdminSelect, AdminTextarea } from '@/components/admin/AdminShared';
import Modal from '@/components/ui/Modal';
import { CATALOG_LIMITS, parseBrandInput } from '@/lib/catalog/schema';

const EMPTY = { name: '', description: '', logo: '', isActive: true };

const discard = (urls) => {
  urls.forEach((url) => axios.post('/api/admin/upload/delete', { imageUrl: url }).catch(() => {}));
};

/** `brand`: the brand to edit, or null for a new one. */
export default function BrandDialog({ brand, onClose, onSaved }) {
  const [form, setForm] = useState(() => (brand ? { name: brand.name, description: brand.description, logo: brand.logo, isActive: brand.isActive } : EMPTY));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);
  // Pictures uploaded while this window is open and not saved: they are removed again if it is cancelled.
  const unsaved = useRef([]);
  const invalid = (field) => (errors[field] ? { 'aria-invalid': 'true' } : {});

  // Stable, so the window does not take the focus back from the box being typed in.
  const cancel = useCallback(() => {
    discard(unsaved.current);
    onClose();
  }, [onClose]);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const body = new FormData();
    body.append('folder', 'brands');
    body.append('images', file);
    setUploading(true);
    try {
      const { data } = await axios.post('/api/admin/upload', body);
      // A logo uploaded earlier in this window and replaced again is not needed.
      discard(unsaved.current.filter((url) => url === form.logo));
      unsaved.current = [...unsaved.current.filter((url) => url !== form.logo), data.urls[0]];
      setForm((f) => ({ ...f, logo: data.urls[0] }));
      setLogoBroken(false);
      setErrors((x) => ({ ...x, logo: undefined }));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not upload the logo.');
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const { errors: found } = parseBrandInput(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await (brand ? axios.put(`/api/admin/brands/${brand._id}`, form) : axios.post('/api/admin/brands', form));
      // The logo that was uploaded and then replaced before saving is not needed.
      discard(unsaved.current.filter((url) => url !== form.logo));
      toast.success(brand ? 'Brand saved.' : 'Brand created.');
      onSaved();
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(err.response?.data?.errors ? 'Please fix the highlighted fields.' : err.response?.data?.message || 'Could not save the brand.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={cancel}
      size="md"
      title={brand ? 'Edit brand' : 'New brand'}
      footer={
        <>
          <AdminBtn variant="ghost" onClick={cancel}>Cancel</AdminBtn>
          <AdminBtn type="submit" form="brand-form" loading={saving} disabled={uploading}>{saving ? 'Saving…' : brand ? 'Save changes' : 'Create brand'}</AdminBtn>
        </>
      }
    >
      <form id="brand-form" onSubmit={submit} noValidate className="space-y-4">
        <AdminField label="Brand name" required error={errors.name} hint={brand ? 'The name can be corrected. The web address (/shop?brand=' + brand.slug + ') stays the same.' : 'Becomes part of the web address, e.g. /shop?brand=aurelia.'}>
          <AdminInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={CATALOG_LIMITS.name} placeholder="e.g. Aurelia" {...invalid('name')} />
        </AdminField>

        <div>
          <p className="field-label">Logo</p>
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink/15 bg-white p-2">
              {form.logo && !logoBroken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.logo} alt="Logo preview" onError={() => setLogoBroken(true)} className="max-h-full max-w-full object-contain" />
              ) : (
                <ImageOff size={20} aria-hidden="true" className="text-ink/25" />
              )}
            </div>
            <div className="flex flex-col items-start gap-2">
              <label className={`btn btn-outline btn-sm h-9 cursor-pointer ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
                <Upload size={13} aria-hidden="true" /> {uploading ? 'Uploading…' : form.logo ? 'Replace logo' : 'Upload logo'}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={upload} disabled={uploading} />
              </label>
              {form.logo && <button type="button" onClick={() => setForm((f) => ({ ...f, logo: '' }))} className="text-[13px] font-semibold text-danger underline underline-offset-4">Remove logo</button>}
            </div>
          </div>
          {errors.logo ? <p className="field-error" role="alert">{errors.logo}</p> : <p className="field-hint">Shown in colour on the home page. A PNG with a clear background looks best.</p>}
        </div>

        <AdminField label="Description" error={errors.description} hint="For your team. Not shown to customers.">
          <AdminTextarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} maxLength={CATALOG_LIMITS.description} {...invalid('description')} />
        </AdminField>

        <AdminField label="Status" error={errors.status} hint="Inactive brands are hidden from the menu, filters and home page.">
          <AdminSelect value={form.isActive ? 'Active' : 'Inactive'} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'Active' }))} className="w-full">
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </AdminSelect>
        </AdminField>
      </form>
    </Modal>
  );
}
