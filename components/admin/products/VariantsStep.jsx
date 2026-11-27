// Step 3: colours, and stock either per size/option or as a single number.
import { useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import { colornames as colorNameList } from 'color-name-list';
import { Minus, Plus, X } from 'lucide-react';
import { computeStockStatus } from '@/data/admin/catalogTaxonomy';
import { variantSkuFor } from '@/lib/products/validation';
import { slugify } from '@/lib/utils/slugify';
import { getHex } from '@/utils/getHex';
import usePublicSettings from '@/hooks/usePublicSettings';

const fuse = new Fuse(colorNameList, { keys: ['name'], threshold: 0.3 });
const hexByName = new Map(colorNameList.map((c) => [c.name, c.hex]));
const PRESET_SIZES = ['Standard', 'Small', 'Medium', 'Large', 'XL'];

const STOCK_LABELS = {
  'in-stock': ['In stock', 'bg-success/10 text-success'],
  'low-stock': ['Low stock', 'bg-signal/25 text-ochre'],
  'out-of-stock': ['Out of stock', 'bg-danger/10 text-danger'],
};

const toQuantity = (value) => Math.max(0, parseInt(value, 10) || 0);

function QuantityInput({ value, onChange, label }) {
  const step = (delta) => onChange(toQuantity(value + delta));
  const buttonClass = 'flex h-10 w-9 shrink-0 items-center justify-center text-ink/60 transition-colors hover:bg-mist hover:text-ink disabled:opacity-30';

  return (
    <div className="inline-flex h-10 items-center overflow-hidden rounded-lg border border-ink/20 bg-white">
      <button type="button" onClick={() => step(-1)} disabled={value <= 0} aria-label={`Decrease ${label}`} className={buttonClass}>
        <Minus size={14} aria-hidden="true" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(toQuantity(e.target.value.replace(/\D/g, '')))}
        onFocus={(e) => e.target.select()}
        aria-label={label}
        className="tabular w-14 text-center text-sm font-semibold text-ink"
      />
      <button type="button" onClick={() => step(1)} aria-label={`Increase ${label}`} className={buttonClass}>
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

function StockSummary({ sizes }) {
  const total = sizes.reduce((sum, s) => sum + (Number(s.quantity) || 0), 0);
  const threshold = usePublicSettings()?.lowStockThreshold;
  const [label, tone] = STOCK_LABELS[computeStockStatus(sizes, threshold)];

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-mist px-4 py-3">
      <p className="text-sm text-ink/60">
        Total stock <span className="tabular ml-1 font-display text-lg font-extrabold text-ink">{total}</span>
      </p>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{label}</span>
    </div>
  );
}

function ColorPicker({ colors, onChange }) {
  const [query, setQuery] = useState('');
  const suggestions = useMemo(
    () => (query.trim().length > 1 ? fuse.search(query).slice(0, 5).map((r) => r.item) : []),
    [query]
  );

  const add = (name) => {
    if (!colors.includes(name)) onChange([...colors, name]);
    setQuery('');
  };

  return (
    <section aria-labelledby="colors-heading" className="card p-4 sm:p-5">
      <h4 id="colors-heading" className="font-display text-base font-extrabold tracking-tight text-ink">Colours</h4>
      <p className="mt-0.5 text-[13px] text-ink/55">Optional. Shoppers can pick one of these on the product page.</p>

      <div className="relative mt-4 max-w-sm">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && suggestions[0]) {
              e.preventDefault();
              add(suggestions[0].name);
            }
          }}
          placeholder="Search a colour, e.g. Teal"
          aria-label="Search colours"
          autoComplete="off"
          className="field"
        />
        {suggestions.length > 0 && (
          <div className="menu-panel absolute left-0 top-full z-50 mt-1 w-full">
            {suggestions.map((item) => (
              <button type="button" key={item.hex + item.name} onClick={() => add(item.name)} className="menu-item">
                <span className="h-4 w-4 rounded-full border border-ink/20" style={{ backgroundColor: item.hex }} aria-hidden="true" />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {colors.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {colors.map((name) => (
            <li key={name} className="flex h-9 items-center gap-2 rounded-full border border-ink/15 bg-white pl-2.5 pr-1">
              <span className="h-4 w-4 rounded-full border border-ink/20" style={{ backgroundColor: hexByName.get(name) || getHex(name) }} aria-hidden="true" />
              <span className="text-[13px] font-medium text-ink">{name}</span>
              <button type="button" onClick={() => onChange(colors.filter((c) => c !== name))} aria-label={`Remove ${name}`} className="flex h-7 w-7 items-center justify-center rounded-full text-ink/45 hover:bg-danger/10 hover:text-danger">
                <X size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SizeList({ sizes, sku, onChange }) {
  const [custom, setCustom] = useState('');
  const has = (name) => sizes.some((s) => slugify(s.size) === slugify(name));
  const remove = (name) => onChange(sizes.filter((s) => s.size !== name));

  const addCustom = () => {
    const name = custom.trim();
    if (name && !has(name)) onChange([...sizes, { size: name, quantity: 0 }]);
    setCustom('');
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {PRESET_SIZES.map((name) => {
          const selected = sizes.some((s) => s.size === name);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              onClick={() => (selected ? remove(name) : onChange([...sizes, { size: name, quantity: 0 }]))}
              className={`h-9 rounded-full border px-4 text-[13px] font-semibold transition-colors ${selected ? 'border-ink bg-ink text-white' : 'border-ink/20 bg-white text-ink/70 hover:border-ink'}`}
            >
              {name}
            </button>
          );
        })}
      </div>

      <div className="flex max-w-sm gap-2">
        <input
          type="text"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Custom option, e.g. 500ml"
          aria-label="Custom size or option"
          className="field"
        />
        <button type="button" onClick={addCustom} disabled={!custom.trim()} className="btn btn-outline">Add</button>
      </div>

      {sizes.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink/20 px-4 py-6 text-center text-sm text-ink/55">
          No sizes yet. Pick one above or add your own.
        </p>
      ) : (
        <ul className="divide-y divide-ink/10 rounded-lg border border-ink/10">
          {sizes.map(({ size, quantity }) => (
            <li key={size} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="w-full min-w-0 sm:w-auto sm:flex-1">
                <p className="break-words text-sm font-semibold text-ink">{size}</p>
                {sku && <p className="break-all font-mono text-[11px] text-ink/45">{variantSkuFor(sku, size)}</p>}
              </div>
              <QuantityInput
                value={quantity}
                label={`quantity for ${size}`}
                onChange={(next) => onChange(sizes.map((s) => (s.size === size ? { ...s, quantity: next } : s)))}
              />
              <button type="button" onClick={() => remove(size)} aria-label={`Remove ${size}`} className="flex h-9 w-9 items-center justify-center rounded-full text-ink/40 hover:bg-danger/10 hover:text-danger">
                <X size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function VariantsStep({ form, onChange, error }) {
  const modes = [
    { value: true, label: 'By size or option' },
    { value: false, label: 'Single quantity' },
  ];

  return (
    <div className="space-y-4">
      <ColorPicker colors={form.colors} onChange={(colors) => onChange({ colors })} />

      <section aria-labelledby="stock-heading" className={`card p-4 sm:p-5 ${error ? '!border-danger' : ''}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 id="stock-heading" className="font-display text-base font-extrabold tracking-tight text-ink">Stock</h4>
            <p className="mt-0.5 text-[13px] text-ink/55">Track stock per size, or as one number.</p>
          </div>
          <div role="group" aria-label="Stock tracking" className="grid grid-cols-2 rounded-lg bg-mist p-1">
            {modes.map((mode) => (
              <button
                key={mode.label}
                type="button"
                aria-pressed={form.hasSizes === mode.value}
                onClick={() => onChange({ hasSizes: mode.value })}
                className={`h-9 rounded-md px-3 text-[13px] font-semibold transition-colors ${form.hasSizes === mode.value ? 'bg-white text-ink shadow-lift' : 'text-ink/55 hover:text-ink'}`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="field-error mt-3" role="alert">{error}</p>}

        <div className="mt-4 space-y-4">
          {form.hasSizes ? (
            <SizeList sizes={form.sizes} sku={form.sku.trim()} onChange={(sizes) => onChange({ sizes })} />
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-ink/10 px-4 py-3">
              <p className="text-sm font-semibold text-ink">Quantity in stock</p>
              <QuantityInput value={form.baseQuantity} label="quantity in stock" onChange={(baseQuantity) => onChange({ baseQuantity })} />
            </div>
          )}
          <StockSummary sizes={form.hasSizes ? form.sizes : [{ quantity: form.baseQuantity }]} />
        </div>
      </section>
    </div>
  );
}
