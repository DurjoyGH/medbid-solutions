// components/admin/AdminShared.jsx
// Admin design-system primitives. Signatures are unchanged from the previous
// version so every admin page keeps working; extra props pass through.
import { createContext, useContext, useId, useState } from 'react';
import { Eye, EyeOff, Inbox, Search } from 'lucide-react';
import Select from '@/components/ui/Select';
import Spinner from '@/components/ui/Spinner';
import StatusPill from '@/components/ui/StatusPill';
import { AdminPageSkeleton, SkeletonRegion, TableSkeleton } from '@/components/ui/Skeleton';

const FieldContext = createContext(null);

/** Page header with optional action slot */
export function AdminPageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink/55">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

const BTN_VARIANTS = {
  primary: 'btn-primary',
  ghost: 'btn-outline',
  danger: 'btn-danger',
  signal: 'btn-signal',
  subtle: 'btn-ghost',
};

/** Button. `loading` shows a spinner and switches the button off while its action runs. */
export function AdminBtn({ children, onClick, type = 'button', variant = 'primary', disabled = false, loading = false, className = '', ...rest }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} aria-busy={loading || undefined} className={`btn btn-sm h-10 ${BTN_VARIANTS[variant] || BTN_VARIANTS.primary} ${className}`} {...rest}>
      {loading && <Spinner size={14} />}
      {children}
    </button>
  );
}

/** Card wrapper */
export function AdminCard({ children, className = '' }) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}

/** KPI card */
export function StatCard({ label, value, icon: Icon, delta, deltaLabel = 'vs last month', note }) {
  // "+12%" is good news, "-5%" is not, "0%" is neither.
  const tone = typeof delta === 'string' && delta.startsWith('+') ? 'bg-success/10 text-success' : typeof delta === 'string' && delta.startsWith('-') ? 'bg-danger/10 text-danger' : 'bg-mist text-ink/60';
  return (
    <div className="card relative flex items-start justify-between gap-4 overflow-hidden p-5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink/55" title={label}>
          {label}
        </p>
        <p className="tabular mt-2 truncate font-display text-[28px] font-extrabold leading-none tracking-tight text-ink" title={String(value)}>
          {value}
        </p>
        {delta && (
          <p className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>
            {delta} <span className="font-normal text-ink/55">{deltaLabel}</span>
          </p>
        )}
        {note && <p className="mt-2 text-xs text-ink/50">{note}</p>}
      </div>
      {Icon && (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mist text-ink">
          <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}
    </div>
  );
}

/** Status badge (shared vocabulary with the storefront) */
export function StatusBadge({ status, children }) {
  return <StatusPill status={status}>{children}</StatusPill>;
}

/** Responsive table: scrolls horizontally on small screens, sticky header row. */
export function AdminTable({ headers, children }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 bg-mist">
            <tr>
              {headers.map((h, i) => (
                <th key={`${h}-${i}`} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-ink/60">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/[0.07] [&>tr]:transition-colors [&>tr:hover]:bg-mist/60">{children}</tbody>
        </table>
      </div>
    </div>
  );
}

export function Td({ children, className = '', ...rest }) {
  return (
    <td className={`px-4 py-3 align-middle text-ink/80 ${className}`} {...rest}>
      {children}
    </td>
  );
}

const controlBase = 'field h-10 text-[13.5px]';

/** Search input */
export function AdminSearch({ value, onChange, placeholder = 'Search…', ...rest }) {
  return (
    <div className="relative w-full">
      <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
      <input type="search" value={value} onChange={onChange} placeholder={placeholder} aria-label={rest['aria-label'] || placeholder} autoComplete="off" className={`${controlBase} pl-9`} {...rest} />
    </div>
  );
}

/** Select: takes an `options` array or <option> children. */
export function AdminSelect({ id, className = '', ...rest }) {
  const fieldId = useContext(FieldContext);
  return <Select id={id || fieldId || undefined} className={`h-10 text-[13.5px] ${className}`} {...rest} />;
}

/** Field wrapper: label is associated with the control inside it. */
export function AdminField({ label, required, children, hint, error }) {
  const id = useId();
  return (
    <FieldContext.Provider value={id}>
      <div>
        <label htmlFor={id} className="field-label">
          {label}
          {required && (
            <span className="ml-0.5 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {children}
        {error ? (
          <p className="field-error" role="alert">{error}</p>
        ) : hint ? (
          <p className="field-hint">{hint}</p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

/** Text input (password type gets a reveal toggle) */
export function AdminInput({ value, onChange, placeholder, type = 'text', className = '', id, ...rest }) {
  const fieldId = useContext(FieldContext);
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const currentType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="relative w-full">
      <input
        id={id || fieldId || undefined}
        type={currentType}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${controlBase} ${isPassword ? 'pr-11' : ''} ${className}`}
        {...rest}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-ink/50 hover:text-ink"
        >
          {showPassword ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}

/** Textarea */
export function AdminTextarea({ value, onChange, placeholder, rows = 4, className = '', id, ...rest }) {
  const fieldId = useContext(FieldContext);
  return <textarea id={id || fieldId || undefined} value={value} onChange={onChange} placeholder={placeholder} rows={rows} className={`field text-[13.5px] ${className}`} {...rest} />;
}

/** Empty state */
export function EmptyState({ message = 'No data found.' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-white px-6 py-14 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-mist text-ink/45">
        <Inbox size={20} aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-ink/60">{message}</p>
    </div>
  );
}

/** Section title inside a page */
export function SectionTitle({ children }) {
  return <h3 className="mb-3 font-display text-base font-extrabold tracking-tight text-ink">{children}</h3>;
}

/**
 * Loading state. `variant` matches the page layout so content doesn't jump:
 * dashboard | analytics | table | form | cards — or `rows` for an inline
 * table placeholder inside an already-rendered page.
 */
export function AdminLoading({ text = 'Loading…', variant = 'table' }) {
  if (variant === 'rows') {
    return (
      <SkeletonRegion label={text}>
        <TableSkeleton rows={6} />
      </SkeletonRegion>
    );
  }
  return <AdminPageSkeleton variant={variant} label={text} />;
}
