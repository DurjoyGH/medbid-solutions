// components/admin/categories/CategoryDialog.jsx — create or edit a category or a subcategory.
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { AdminBtn, AdminField, AdminInput, AdminSelect, AdminTextarea } from '@/components/admin/AdminShared';
import Modal from '@/components/ui/Modal';
import { CATALOG_LIMITS, parseCategoryInput } from '@/lib/catalog/schema';

/**
 * `item`: what is edited (null for a new one). `parent`: the category a new
 * subcategory goes in, or the parent of the subcategory being edited (null for a category).
 */
export default function CategoryDialog({ item, parent, onClose, onSaved }) {
  const isSub = Boolean(parent);
  const [form, setForm] = useState(() => (item ? { name: item.name, description: item.description, isActive: item.isActive } : { name: '', description: '', isActive: true }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const invalid = (field) => (errors[field] ? { 'aria-invalid': 'true' } : {});
  const noun = isSub ? 'subcategory' : 'category';

  const submit = async (e) => {
    e.preventDefault();
    const { errors: found } = parseCategoryInput(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await (item ? axios.put(`/api/admin/categories/${item._id}`, form) : axios.post('/api/admin/categories', { ...form, ...(isSub ? { parentCategoryId: parent._id } : {}) }));
      toast.success(`${isSub ? 'Subcategory' : 'Category'} ${item ? 'saved' : 'created'}.`);
      onSaved();
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(err.response?.data?.errors ? 'Please fix the highlighted fields.' : err.response?.data?.message || `Could not save the ${noun}.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      title={`${item ? 'Edit' : 'New'} ${noun}`}
      description={isSub ? `In ${parent.name}` : ''}
      footer={
        <>
          <AdminBtn variant="ghost" onClick={onClose}>Cancel</AdminBtn>
          <AdminBtn type="submit" form="category-form" loading={saving}>{saving ? 'Saving…' : item ? 'Save changes' : `Create ${noun}`}</AdminBtn>
        </>
      }
    >
      <form id="category-form" onSubmit={submit} noValidate className="space-y-4">
        <AdminField label="Name" required error={errors.name} hint={item ? `The name can be corrected. The web address (/${item.slug}) stays the same.` : undefined}>
          <AdminInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={CATALOG_LIMITS.name} placeholder={isSub ? 'e.g. Wearables' : 'e.g. Electronics'} {...invalid('name')} />
        </AdminField>
        <AdminField label="Description" error={errors.description} hint="For your team. Not shown to customers.">
          <AdminTextarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} maxLength={CATALOG_LIMITS.description} {...invalid('description')} />
        </AdminField>
        <AdminField label="Status" error={errors.status} hint={`Inactive: hidden from the menu and the shop filters.${isSub ? '' : ' Its subcategories are hidden too.'}`}>
          <AdminSelect value={form.isActive ? 'Active' : 'Inactive'} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'Active' }))} className="w-full">
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </AdminSelect>
        </AdminField>
      </form>
    </Modal>
  );
}
