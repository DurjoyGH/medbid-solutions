// components/admin/content/ContentFields.jsx — draws the form for any part of a
// page from its schema (lib/content/schema.js).
import { createContext, useContext, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { AdminField, AdminInput, AdminSelect, AdminTextarea } from '@/components/admin/AdminShared';
import Spinner from '@/components/ui/Spinner';
import { CONTENT_ICONS } from '@/components/content/icons';
import { ICON_NAMES, emptyValue } from '@/lib/content/schema';

/** { errors, change(path, value), openItems, toggleItem(key), openItem(key), confirmRemove(fn), options } */
export const EditorContext = createContext(null);

let counter = 0;
export const newKey = () => `item-${(counter += 1)}`;

/**
 * Gives every object in a list a stable key, for React and for what is open.
 * `previous` is the form being replaced (after a save, in the same order): its
 * keys are kept, so that open items stay open.
 */
export function withKeys(field, value, previous) {
  if (field.type === 'group') return Object.fromEntries(Object.entries(field.fields).map(([name, child]) => [name, withKeys(child, value?.[name], previous?.[name])]));
  if (field.type !== 'list') return value ?? emptyValue(field);
  return (value || []).map((item, i) => (field.item.type === 'group' ? { ...withKeys(field.item, item, previous?.[i]), _key: previous?.[i]?._key || newKey() } : item));
}

const controlId = (path) => `content-${path.join('-')}`;
const hasErrorUnder = (errors, path) => Object.keys(errors).some((key) => key === path || key.startsWith(`${path}.`));
const iconButton = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-mist hover:text-ink disabled:pointer-events-none disabled:opacity-25';

function countHint(field, value) {
  const length = String(value || '').length;
  return field.max && length > field.max * 0.8 ? `${length} of ${field.max} characters` : field.hint;
}

function ImageField({ field, value, path, error }) {
  const { change } = useContext(EditorContext);
  const [uploading, setUploading] = useState(false);
  const id = controlId(path);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const body = new FormData();
    body.append('images', file);
    body.append('folder', field.folder || 'about');
    setUploading(true);
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || data.message || 'The upload failed. Use a picture under 8 MB.');
      change(path, data.urls[0]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <p className="field-label">{field.label}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-full max-w-56 overflow-hidden rounded-lg border border-ink/10 bg-mist">
          {value ? <Image src={value} alt="" fill sizes="224px" className="object-cover" /> : null}
        </div>
        <label htmlFor={id} className={`btn btn-outline btn-sm h-10 w-fit cursor-pointer focus-within:border-ink ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
          {uploading ? <Spinner size={14} /> : <Upload size={14} aria-hidden="true" />}
          {uploading ? 'Uploading…' : value ? 'Replace Picture' : 'Upload Picture'}
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} disabled={uploading} />
        </label>
      </div>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
    </div>
  );
}

function ListItem({ field, item, index, count, path, onMove, onRemove }) {
  const { errors, openItems, toggleItem } = useContext(EditorContext);
  const broken = hasErrorUnder(errors, path.join('.'));
  const open = broken || openItems.has(item._key);
  const title = String(item[field.titleField] || item[field.fallbackField] || '').trim() || `${field.itemLabel} ${index + 1}`;

  return (
    <li className={`rounded-xl border bg-white ${broken ? 'border-danger/60' : 'border-ink/10'}`}>
      <div className="flex items-center gap-1 py-1.5 pl-3 pr-1.5">
        <button type="button" onClick={() => toggleItem(item._key)} aria-expanded={open} className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-lg text-left">
          <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-ink/50 transition-transform ${open ? '' : '-rotate-90'}`} />
          <span className="min-w-0 truncate text-sm font-semibold text-ink">{title}</span>
          {item.isActive === false ? <span className="badge shrink-0 bg-ink/10 text-ink/60">Hidden</span> : null}
        </button>
        <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Move “${title}” up`} className={iconButton}><ArrowUp size={15} aria-hidden="true" /></button>
        <button type="button" onClick={() => onMove(1)} disabled={index === count - 1} aria-label={`Move “${title}” down`} className={iconButton}><ArrowDown size={15} aria-hidden="true" /></button>
        <button type="button" onClick={onRemove} disabled={count <= field.min} aria-label={`Remove “${title}”`} className={`${iconButton} hover:text-danger`}><Trash2 size={15} aria-hidden="true" /></button>
      </div>
      {open ? (
        <div className="space-y-4 border-t border-ink/10 p-3 sm:p-4">
          <Fields fields={field.item.fields} value={item} path={path} />
        </div>
      ) : null}
    </li>
  );
}

function ListField({ field, value, path, nested }) {
  const { errors, change, openItem, confirmRemove } = useContext(EditorContext);
  const error = errors[path.join('.')];
  const simple = field.item.type !== 'group';
  const items = value || [];

  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    change(path, next);
  };
  const remove = (index) => {
    const item = items[index];
    const drop = () => change(path, items.filter((_, i) => i !== index));
    // Nothing is lost by removing an item that is still empty.
    const filled = simple ? String(item).trim() : String(item[field.titleField] || item[field.fallbackField] || '').trim();
    if (filled) confirmRemove(drop);
    else drop();
  };
  const add = () => {
    if (simple) return change(path, [...items, '']);
    const key = newKey();
    openItem(key);
    return change(path, [...items, { ...emptyValue(field.item), _key: key }]);
  };

  return (
    <div>
      {nested ? <p className="field-label">{field.label}</p> : null}
      {field.hint ? <p className="field-hint mb-2 mt-0">{field.hint}</p> : null}
      <ul className="space-y-2">
        {items.map((item, index) =>
          simple ? (
            <li key={index} className="flex items-start gap-1">
              <div className="min-w-0 flex-1">
                <Field field={{ ...field.item, label: `${field.itemLabel} ${index + 1}` }} value={item} path={[...path, index]} labelHidden />
              </div>
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${field.itemLabel} ${index + 1} up`} className={iconButton}><ArrowUp size={15} aria-hidden="true" /></button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label={`Move ${field.itemLabel} ${index + 1} down`} className={iconButton}><ArrowDown size={15} aria-hidden="true" /></button>
              <button type="button" onClick={() => remove(index)} disabled={items.length <= field.min} aria-label={`Remove ${field.itemLabel} ${index + 1}`} className={`${iconButton} hover:text-danger`}><Trash2 size={15} aria-hidden="true" /></button>
            </li>
          ) : (
            <ListItem key={item._key} field={field} item={item} index={index} count={items.length} path={[...path, index]} onMove={(step) => move(index, step)} onRemove={() => remove(index)} />
          )
        )}
      </ul>
      {items.length === 0 ? <p className="rounded-lg bg-mist px-3 py-3 text-center text-sm text-ink/60">Nothing here yet.</p> : null}
      <button type="button" onClick={add} disabled={items.length >= field.max} className="btn btn-outline btn-sm mt-3">
        <Plus size={14} aria-hidden="true" /> Add {field.itemLabel}
      </button>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
    </div>
  );
}

export function Field({ field, value, path, nested = true, labelHidden = false }) {
  const { errors, change } = useContext(EditorContext);
  const error = errors[path.join('.')];
  const id = controlId(path);
  const invalid = { 'aria-invalid': Boolean(error), name: path.join('.') };
  const { options } = useContext(EditorContext);

  if (field.type === 'group') {
    if (!nested) return <div className="space-y-4"><Fields fields={field.fields} value={value} path={path} /></div>;
    return (
      <fieldset className="space-y-4 rounded-xl border border-ink/10 p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold text-ink">{field.label}</legend>
        <Fields fields={field.fields} value={value} path={path} />
      </fieldset>
    );
  }
  if (field.type === 'list') return <ListField field={field} value={value} path={path} nested={nested} />;
  if (field.type === 'image') return <ImageField field={field} value={value} path={path} error={error} />;

  if (field.type === 'switch') {
    return (
      <label htmlFor={id} className="flex min-h-10 w-fit cursor-pointer items-center gap-3 text-sm text-ink">
        <input id={id} type="checkbox" name={path.join('.')} checked={value !== false} onChange={(e) => change(path, e.target.checked)} className="h-4 w-4" />
        {field.label}
      </label>
    );
  }

  if (field.type === 'icon') {
    const Icon = CONTENT_ICONS[value];
    return (
      <div className="flex items-end gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-signal text-ink" aria-hidden="true">
          {Icon ? <Icon size={18} strokeWidth={1.75} /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <AdminField label={field.label} error={error}>
            <AdminSelect value={value} onChange={(e) => change(path, e.target.value)} className="w-full">
              {ICON_NAMES.map((name) => <option key={name} value={name}>{name[0].toUpperCase() + name.slice(1)}</option>)}
            </AdminSelect>
          </AdminField>
        </div>
      </div>
    );
  }

  if (field.type === 'category') {
    return (
      <AdminField label={field.label} error={error}>
        <AdminSelect value={value || ''} onChange={(e) => change(path, e.target.value)} className="w-full">
          <option value="">The first main category</option>
          {(options?.[field.options] || []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </AdminSelect>
      </AdminField>
    );
  }

  const props = { value: value || '', onChange: (e) => change(path, e.target.value), maxLength: field.max, autoComplete: 'off', ...invalid, ...(field.type === 'link' ? { placeholder: '/shop?category=…', spellCheck: false } : {}) };
  const control = field.type === 'textarea'
    ? <AdminTextarea rows={Math.min(10, Math.max(3, Math.ceil(String(value || '').length / 70) + 1))} {...props} />
    : <AdminInput {...props} />;

  if (labelHidden) {
    const Control = field.type === 'textarea' ? AdminTextarea : AdminInput;
    return (
      <>
        <Control {...props} aria-label={field.label} {...(field.type === 'textarea' ? { rows: 3 } : {})} />
        {error ? <p className="field-error" role="alert">{error}</p> : null}
      </>
    );
  }

  return (
    <AdminField label={field.label} required={field.required} error={error} hint={field.type === 'link' ? 'A page of this site, starting with "/".' : countHint(field, value)}>
      {control}
    </AdminField>
  );
}

export function Fields({ fields, value, path }) {
  return Object.entries(fields).map(([name, child]) => <Field key={name} field={child} value={value?.[name]} path={[...path, name]} />);
}
