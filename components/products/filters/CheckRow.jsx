// components/products/filters/CheckRow.jsx — one checkbox row with a full-width hit target.
export default function CheckRow({ checked, onChange, children, muted = false }) {
  return (
    <label className={`flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-1 text-sm transition-colors hover:bg-mist ${muted ? 'text-ink/70' : 'text-ink'}`}>
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 shrink-0 rounded" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </label>
  );
}
