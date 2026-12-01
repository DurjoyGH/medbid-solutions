// components/admin/sizeGuides/GuideDialog.jsx — create or edit one template.
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Plus, Trash2, X } from 'lucide-react';
import { AdminBtn, AdminField, AdminInput, AdminSelect, AdminTextarea } from '@/components/admin/AdminShared';
import Modal from '@/components/ui/Modal';
import { GUIDE_LIMITS, parseGuideInput } from '@/lib/sizeGuides/schema';

const NEW = { name: '', category: '', description: '', tips: '', headers: ['Size', 'Details'], rows: [['', '']] };
const iconButton = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/40 transition-colors hover:bg-danger/10 hover:text-danger disabled:pointer-events-none disabled:opacity-30';

/** `guide`: the template to edit (has an id), a copy to start from (no id), or null for a blank one. */
export default function GuideDialog({ guide, tagOptions, onClose, onSaved }) {
  const [form, setForm] = useState(() => (guide ? { ...NEW, ...guide, headers: [...guide.headers], rows: guide.rows.map((r) => [...r]) } : NEW));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = Boolean(guide?.id);
  const { headers, rows } = form;
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const invalid = (field) => (errors[field] ? { 'aria-invalid': 'true' } : {});
  const tags = form.category && !tagOptions.includes(form.category) ? [...tagOptions, form.category] : tagOptions;

  const addColumn = () => setForm((f) => ({ ...f, headers: [...f.headers, ''], rows: f.rows.map((r) => [...r, '']) }));
  const removeColumn = (ci) => setForm((f) => ({ ...f, headers: f.headers.filter((_, i) => i !== ci), rows: f.rows.map((r) => r.filter((_, i) => i !== ci)) }));
  const addRow = () => setForm((f) => ({ ...f, rows: [...f.rows, f.headers.map(() => '')] }));
  const removeRow = (ri) => setForm((f) => ({ ...f, rows: f.rows.filter((_, i) => i !== ri) }));
  const setHeader = (ci, value) => setForm((f) => ({ ...f, headers: f.headers.map((h, i) => (i === ci ? value : h)) }));
  const setCell = (ri, ci, value) => setForm((f) => ({ ...f, rows: f.rows.map((r, i) => (i === ri ? r.map((c, k) => (k === ci ? value : c)) : r)) }));

  const submit = async (e) => {
    e.preventDefault();
    const { errors: found } = parseGuideInput(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await (editing ? axios.put(`/api/admin/size-guides/${guide.id}`, form) : axios.post('/api/admin/size-guides', form));
      toast.success(editing ? 'Template saved.' : 'Template created.');
      onSaved();
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(err.response?.data?.errors ? 'Please fix the highlighted fields.' : err.response?.data?.message || 'Could not save the template.');
    } finally {
      setSaving(false);
    }
  };

  const columns = `repeat(${headers.length}, minmax(9rem, 1fr)) 2.25rem`;

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={editing ? 'Edit template' : guide ? 'Duplicate template' : 'New template'}
      footer={
        <>
          <AdminBtn variant="ghost" onClick={onClose}>Cancel</AdminBtn>
          <AdminBtn type="submit" form="guide-form" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create template'}</AdminBtn>
        </>
      }
    >
      <form id="guide-form" onSubmit={submit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="Template name" required error={errors.name}>
            <AdminInput value={form.name} onChange={set('name')} maxLength={GUIDE_LIMITS.name} placeholder="e.g. Hospital bed sizes" {...invalid('name')} />
          </AdminField>
          <AdminField label="Category" error={errors.category} hint="Optional. Only helps you find the template.">
            <AdminSelect value={form.category} onChange={set('category')} className="w-full">
              <option value="">No category</option>
              {tags.map((c) => <option key={c} value={c}>{c}</option>)}
            </AdminSelect>
          </AdminField>
        </div>

        <AdminField label="Description" error={errors.description} hint="When should this template be used?">
          <AdminTextarea value={form.description} onChange={set('description')} rows={2} maxLength={GUIDE_LIMITS.description} {...invalid('description')} />
        </AdminField>

        <section aria-labelledby="table-heading" className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="table-heading" className="font-display text-base font-extrabold text-ink">Table</h3>
            <div className="flex gap-2">
              <AdminBtn variant="ghost" onClick={addColumn} disabled={headers.length >= GUIDE_LIMITS.columns}><Plus size={13} aria-hidden="true" /> Column</AdminBtn>
              <AdminBtn variant="ghost" onClick={addRow} disabled={rows.length >= GUIDE_LIMITS.rows}><Plus size={13} aria-hidden="true" /> Row</AdminBtn>
            </div>
          </div>
          {(errors.headers || errors.rows) && <p className="field-error" role="alert">{errors.headers || errors.rows}</p>}
          <p className="text-xs text-ink/50">Up to {GUIDE_LIMITS.columns} columns, so it fits a product's own table.</p>

          <div className="overflow-x-auto rounded-xl border border-ink/10 p-3" data-lenis-prevent="true">
            <div className="min-w-max space-y-2">
              <div className="grid items-start gap-2" style={{ gridTemplateColumns: columns }}>
                {headers.map((h, ci) => (
                  <div key={ci} className="relative">
                    <input value={h} onChange={(e) => setHeader(ci, e.target.value)} maxLength={GUIDE_LIMITS.header} placeholder={`Column ${ci + 1}`} aria-label={`Column ${ci + 1} name`} className="field h-10 pr-8 text-[13px] font-bold" />
                    {headers.length > 1 && (
                      <button type="button" onClick={() => removeColumn(ci)} aria-label={`Remove column ${h || ci + 1}`} className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/40 hover:bg-danger/10 hover:text-danger">
                        <X size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
                <span aria-hidden="true" />
              </div>
              {rows.map((row, ri) => (
                <div key={ri} className="grid items-center gap-2" style={{ gridTemplateColumns: columns }}>
                  {row.map((cell, ci) => (
                    <input key={ci} value={cell} onChange={(e) => setCell(ri, ci, e.target.value)} maxLength={GUIDE_LIMITS.cell} placeholder="—" aria-label={`Row ${ri + 1}, ${headers[ci] || `column ${ci + 1}`}`} className="field h-10 text-[13px]" />
                  ))}
                  <button type="button" onClick={() => removeRow(ri)} disabled={rows.length <= 1} aria-label={`Remove row ${ri + 1}`} className={iconButton}>
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <AdminField label="Tip or note" error={errors.tips} hint="Shown under the table, e.g. how to measure.">
          <AdminTextarea value={form.tips} onChange={set('tips')} rows={2} maxLength={GUIDE_LIMITS.tips} {...invalid('tips')} />
        </AdminField>
      </form>
    </Modal>
  );
}
