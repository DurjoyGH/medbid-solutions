// components/checkout/OptionCard.jsx — radio card used for shipping + payment choices.
export default function OptionCard({ name, value, checked, onChange, disabled, icon: Icon, label, description, badge }) {
  return (
    <label
      className={`relative flex items-center gap-3.5 rounded-xl border p-4 transition-colors ${
        disabled ? 'cursor-not-allowed border-ink/10 opacity-55' : checked ? 'cursor-pointer border-ink bg-mist ring-1 ring-ink' : 'cursor-pointer border-ink/15 hover:border-ink/40'
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} className="h-4 w-4 shrink-0" />
      {Icon ? (
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${checked ? 'bg-ink text-signal' : 'bg-mist text-ink'}`}>
          <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-ink">{label}</span>
          {badge}
        </span>
        <span className="mt-0.5 block text-[13px] text-ink/60">{description}</span>
      </span>
    </label>
  );
}
