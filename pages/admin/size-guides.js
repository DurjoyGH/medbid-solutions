// pages/admin/size-guides.js
import { useState } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import useConfirm from '@/hooks/useConfirm';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminField,
  AdminInput,
  AdminTextarea,
  SectionTitle,
  EmptyState,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, Copy, AlertCircle } from 'lucide-react';
import { CATEGORY_TAXONOMY } from '@/data/admin/catalogTaxonomy';
import { initialTemplates } from '@/data/admin/sizeGuideTemplates';

const emptyTemplate = {
  name: '', tag: '', description: '', tips: '',
  headers: ['Option', 'Details'],
  rows: [['', '']],
};

// NOTE (MVP Step 1 — Frontend): Local state only, seeded with mock starter
// templates — nothing persists across a refresh yet. Real persistence
// (a SizeGuideTemplate collection admins can maintain over time) is
// Step 2/3 work. "Copy JSON" is genuinely functional (real clipboard write)
// even without a backend, since applying it means pasting into a product's
// own Size / Spec Guide field on the Products page.
export default function SizeGuideTemplatesPage() {
  const { confirmDelete, ConfirmModal } = useConfirm();
  const [templates, setTemplates] = useState(initialTemplates);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTemplate);
  const [expandedId, setExpandedId] = useState(initialTemplates[0]?.id || null);

  const openNew = () => { setForm(emptyTemplate); setEditingId(null); setShowForm(true); };
  const openEdit = (t) => {
    setForm({ ...t, rows: t.rows.map((r) => [...r]), headers: [...t.headers] });
    setEditingId(t.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    confirmDelete(() => {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      toast.success('Template deleted (local only — not yet persisted).');
    });
  };

  const handleCopyJson = (t) => {
    const payload = { headers: t.headers, rows: t.rows, tips: t.tips };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    toast.success('Copied — paste into a product\'s Size / Spec Guide on the Products page.');
  };

  const addRow = () => setForm((f) => ({ ...f, rows: [...f.rows, f.headers.map(() => '')] }));
  const removeRow = (i) => setForm((f) => ({ ...f, rows: f.rows.filter((_, idx) => idx !== i) }));
  const addColumn = () => setForm((f) => ({ ...f, headers: [...f.headers, ''], rows: f.rows.map((r) => [...r, '']) }));
  const removeColumn = (i) => setForm((f) => ({ ...f, headers: f.headers.filter((_, idx) => idx !== i), rows: f.rows.map((r) => r.filter((_, idx) => idx !== i)) }));
  const updateCell = (ri, ci, val) => setForm((f) => ({ ...f, rows: f.rows.map((r, ri2) => (ri2 === ri ? r.map((c, ci2) => (ci2 === ci ? val : c)) : r)) }));
  const updateHeader = (ci, val) => setForm((f) => ({ ...f, headers: f.headers.map((h, i) => (i === ci ? val : h)) }));

  const handleSave = () => {
    if (!form.name.trim()) return toast.error('Template name is required.');

    if (editingId) {
      setTemplates((prev) => prev.map((t) => (t.id === editingId ? { ...t, ...form } : t)));
    } else {
      setTemplates((prev) => [{ ...form, id: `tpl-${Date.now()}` }, ...prev]);
    }
    setShowForm(false);
    toast.success(`Template ${editingId ? 'updated' : 'created'} (local only — not yet persisted).`);
  };

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-5xl space-y-6">
        <AdminPageHeader
          title="Size Guide Templates"
          subtitle={`${templates.length} reusable templates`}
          action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} /> New Template</AdminBtn>}
        />

        <div className="flex items-start gap-2.5 border-2 border-dashed border-black/20 bg-white p-4 text-[11px] leading-relaxed text-black/60">
          <AlertCircle size={14} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-[#8A6B00]" />
          <p>
            Every product now has its <strong>own</strong> Size / Spec Guide, editable directly on the Products page —
            since a laptop's storage comparison and a jacket's size chart share nothing in common. Templates here are
            just reusable starting points: use <strong>Copy JSON</strong> on a template, then paste it into a
            product's Size / Spec Guide field when creating or editing it.
          </p>
        </div>

        <div className="space-y-4">
          {templates.length === 0 ? (
            <EmptyState message="No templates yet." />
          ) : (
            templates.map((t) => (
              <AdminCard key={t.id} className="!p-0 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4">
                  <button
                    onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <div>
                      <p className="font-bold text-black">{t.name}</p>
                      {t.tag && <p className="text-[10px] uppercase tracking-[0.15em] text-black/50">{t.tag}</p>}
                    </div>
                  </button>
                  <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                    <button onClick={() => handleCopyJson(t)} className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-black/50 hover:text-black">
                      <Copy size={13} strokeWidth={1.75} /> Copy JSON
                    </button>
                    <button onClick={() => openEdit(t)} className="text-black/40 hover:text-black"><Pencil size={14} strokeWidth={1.75} /></button>
                    <button onClick={() => handleDelete(t.id)} className="text-black/40 hover:text-[#B3261E]"><Trash2 size={14} strokeWidth={1.75} /></button>
                  </div>
                </div>

                {expandedId === t.id && (
                  <div className="space-y-4 border-t-2 border-black/10 px-5 pb-5 pt-4">
                    {t.description && <p className="text-[12px] text-black/70">{t.description}</p>}

                    <div className="overflow-x-auto border-2 border-black/10">
                      <table className="w-full text-left text-[13px]">
                        <thead>
                          <tr className="border-b-2 border-black/10 bg-black/[0.02]">
                            {t.headers.map((h, i) => (
                              <th key={i} className="px-3 py-2 text-[9px] font-bold uppercase tracking-[0.2em] text-black/50">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/10">
                          {t.rows.map((row, ri) => (
                            <tr key={ri} className="hover:bg-black/[0.02]">
                              {row.map((cell, ci) => (
                                <td key={ci} className={`px-3 py-2 text-black/80 ${ci === 0 ? 'font-bold text-black' : ''}`}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {t.tips && (
                      <div className="border-2 border-[#FFD400] bg-[#FFD400]/10 px-4 py-3">
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8A6B00]">Tip</p>
                        <p className="text-[12px] text-black/80">{t.tips}</p>
                      </div>
                    )}
                  </div>
                )}
              </AdminCard>
            ))
          )}
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-10">
            <div className="w-full max-w-3xl bg-white border-2 border-black my-10">
              <div className="flex items-center justify-between border-b-2 border-black px-6 py-4">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">
                  {editingId ? 'Edit Template' : 'New Template'}
                </h3>
                <button onClick={() => setShowForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
              </div>

              <div className="space-y-5 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AdminField label="Template Name" required>
                    <AdminInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Storage Capacity Comparison" />
                  </AdminField>
                  <AdminField label="Tag (optional, for organizing the library only)">
                    <select value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} className="w-full border-2 border-black bg-white px-3 py-2.5 text-[13px] text-black focus:outline-none">
                      <option value="">No tag</option>
                      {CATEGORY_TAXONOMY.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
                    </select>
                  </AdminField>
                </div>

                <AdminField label="Description">
                  <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="When should this template be used?" />
                </AdminField>

                <SectionTitle>Table</SectionTitle>

                <div className="overflow-x-auto pb-4 theme-scrollbar">
                  <div className="min-w-max space-y-2">
                    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${form.headers.length}, minmax(140px, 1fr)) 32px` }}>
                      {form.headers.map((h, ci) => (
                        <div key={ci} className="flex flex-col gap-1">
                          <AdminInput value={h} onChange={(e) => updateHeader(ci, e.target.value)} placeholder={`Column ${ci + 1}`} className="!text-[11px]" />
                          {form.headers.length > 1 && (
                            <button onClick={() => removeColumn(ci)} className="self-end text-[10px] text-[#B3261E] hover:underline">Remove</button>
                          )}
                        </div>
                      ))}
                      <div />
                    </div>

                    <div className="space-y-2">
                      {form.rows.map((row, ri) => (
                        <div key={ri} className="grid items-center gap-2" style={{ gridTemplateColumns: `repeat(${form.headers.length}, minmax(140px, 1fr)) 32px` }}>
                          {row.map((cell, ci) => (
                            <AdminInput key={ci} value={cell} onChange={(e) => updateCell(ri, ci, e.target.value)} placeholder="—" className="!text-[12px]" />
                          ))}
                          <button onClick={() => removeRow(ri)} className="flex items-center justify-center text-black/40 hover:text-[#B3261E]">
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 sm:gap-4">
                  <AdminBtn variant="ghost" onClick={addRow}><Plus size={12} strokeWidth={2} /> Add Row</AdminBtn>
                  <AdminBtn variant="ghost" onClick={addColumn}><Plus size={12} strokeWidth={2} /> Add Column</AdminBtn>
                </div>

                <AdminField label="Tip / Note">
                  <AdminTextarea value={form.tips} onChange={(e) => setForm({ ...form, tips: e.target.value })} rows={2} placeholder="e.g. Choose the larger option if you expect to upgrade later…" />
                </AdminField>

                <div className="flex justify-end gap-3 border-t-2 border-black/10 pt-4">
                  <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                  <AdminBtn onClick={handleSave}>{editingId ? 'Save Changes' : 'Create Template'}</AdminBtn>
                </div>
              </div>
            </div>
          </div>
        )}

        <ConfirmModal />
      </div>
    </>
  );
}

SizeGuideTemplatesPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
