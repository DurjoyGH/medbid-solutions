// Step 6: the product's own size / spec table. Columns share the width, and on
// phones each row becomes a card, so it never scrolls sideways.
import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { AdminBtn, AdminField, AdminSelect, AdminTextarea } from '@/components/admin/AdminShared';
import useApi from '@/components/admin/lists/useApi';
import useConfirm from '@/hooks/useConfirm';

const MAX_COLUMNS = 5;
const iconButton = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/40 transition-colors hover:bg-danger/10 hover:text-danger';

export default function SizeGuideStep({ guide, onChange }) {
  const { headers, rows } = guide;
  const { data: templates } = useApi('/api/admin/size-guides/options'); // nothing is shown if this role may not see templates
  const { confirmAction, ConfirmModal } = useConfirm();
  const [templateId, setTemplateId] = useState('');
  const hasContent = headers.some((h, i) => i > 1 || (h && !['Option', 'Details'].includes(h))) || rows.some((row) => row.some((cell) => cell?.trim()));

  const useTemplate = () => {
    const template = templates?.items.find((t) => t.id === templateId);
    if (!template) return;
    const apply = () => {
      onChange({ ...guide, headers: [...template.headers], rows: template.rows.map((r) => [...r]), tips: template.tips || guide.tips || '' });
      setTemplateId('');
    };
    if (!hasContent) return apply();
    return confirmAction({ title: 'Replace the table?', message: `The table below is replaced by "${template.name}". Your own entries in it are lost.`, confirmText: 'Replace', onConfirm: apply });
  };
  const update = (patch) => onChange({ ...guide, ...patch });
  const without = (list, index) => list.filter((_, i) => i !== index);

  const addColumn = () => update({ headers: [...headers, ''], rows: rows.map((row) => [...row, '']) });
  const removeColumn = (ci) => update({ headers: without(headers, ci), rows: rows.map((row) => without(row, ci)) });
  const addRow = () => update({ rows: [...rows, headers.map(() => '')] });
  const setHeader = (ci, value) => update({ headers: headers.map((h, i) => (i === ci ? value : h)) });
  const setCell = (ri, ci, value) =>
    update({ rows: rows.map((row, i) => (i === ri ? headers.map((_, c) => (c === ci ? value : row[c] ?? '')) : row)) });

  return (
    <div className="space-y-4">
      {templates?.items.length > 0 && (
        <section aria-label="Start from a template" className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:p-5">
          <div className="min-w-0 flex-1">
            <AdminField label="Start from a template" hint="Fills the table below. You can still change it for this product.">
              <AdminSelect value={templateId} onChange={(e) => setTemplateId(e.target.value)} className="w-full">
                <option value="">Choose a template…</option>
                {templates.items.map((t) => <option key={t.id} value={t.id}>{t.name}{t.category ? ` (${t.category})` : ''}</option>)}
              </AdminSelect>
            </AdminField>
          </div>
          <AdminBtn variant="ghost" onClick={useTemplate} disabled={!templateId}>Use template</AdminBtn>
        </section>
      )}

      <section aria-labelledby="guide-heading" className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 id="guide-heading" className="font-display text-base font-extrabold tracking-tight text-ink">Size / spec table</h4>
            <p className="mt-0.5 text-[13px] text-ink/55">Optional. Shown on the product page. Up to {MAX_COLUMNS} columns.</p>
          </div>
          <button type="button" onClick={addColumn} disabled={headers.length >= MAX_COLUMNS} className="btn btn-outline btn-sm">
            <Plus size={14} aria-hidden="true" /> Add column
          </button>
        </div>

        <div className="mt-4 sm:overflow-hidden sm:rounded-lg sm:border sm:border-ink/15">
          {/* Column names */}
          <div className="flex flex-col gap-2 rounded-lg bg-ink p-3 sm:flex-row sm:rounded-none sm:p-2">
            <span className="text-xs font-semibold text-white/60 sm:hidden">Column names</span>
            {headers.map((header, ci) => (
              <div key={ci} className="relative min-w-0 sm:flex-1">
                <input
                  type="text"
                  value={header}
                  onChange={(e) => setHeader(ci, e.target.value)}
                  placeholder={`Column ${ci + 1}`}
                  aria-label={`Column ${ci + 1} name`}
                  className="field h-10 pr-8 text-[13.5px] font-semibold"
                />
                {headers.length > 1 && (
                  <button type="button" onClick={() => removeColumn(ci)} aria-label={`Remove column ${header || ci + 1}`} className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/40 hover:bg-danger/10 hover:text-danger">
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
            <span className="hidden w-9 shrink-0 sm:block" aria-hidden="true" />
          </div>

          {/* Rows */}
          <ul className="mt-2 space-y-2 sm:mt-0 sm:space-y-0 sm:divide-y sm:divide-ink/10">
            {rows.map((row, ri) => (
              <li key={ri} className="flex flex-col gap-2 rounded-lg border border-ink/15 p-3 sm:flex-row sm:items-center sm:rounded-none sm:border-0 sm:p-2">
                {headers.map((header, ci) => (
                  <label key={ci} className="min-w-0 sm:flex-1">
                    <span className="mb-1 block text-xs font-semibold text-ink/55 sm:sr-only">{header || `Column ${ci + 1}`}</span>
                    <input type="text" value={row[ci] ?? ''} onChange={(e) => setCell(ri, ci, e.target.value)} placeholder="—" className="field h-10 text-[13.5px]" />
                  </label>
                ))}
                <button type="button" onClick={() => update({ rows: without(rows, ri) })} aria-label={`Remove row ${ri + 1}`} className={`${iconButton} self-end sm:self-center`}>
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button type="button" onClick={addRow} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-ink/25 text-[13px] font-semibold text-ink/60 transition-colors hover:border-ink hover:text-ink">
          <Plus size={14} aria-hidden="true" /> Add row
        </button>
      </section>

      <section className="card p-4 sm:p-5">
        <AdminField label="Tip / note" hint="e.g. how to measure, or which size to pick.">
          <AdminTextarea value={guide.tips || ''} onChange={(e) => update({ tips: e.target.value })} rows={3} className="no-scrollbar" />
        </AdminField>
      </section>
      <ConfirmModal />
    </div>
  );
}
