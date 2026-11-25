// components/content/HighlightStrip.jsx — key facts as a row of cards.
export default function HighlightStrip({ items }) {
  return (
    <div className="container-page -mt-6 sm:-mt-8">
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body, value, label }) => (
          <li key={title || label} className="card flex items-start gap-4 p-5 shadow-lift">
            {Icon ? (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-signal text-ink">
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
            ) : null}
            <div className="min-w-0">
              {value ? <p className="tabular font-display text-2xl font-extrabold leading-none tracking-tight">{value}</p> : null}
              <p className={`font-semibold text-ink ${value ? 'mt-1.5 text-[13px] text-ink/65' : 'text-[15px]'}`}>{title || label}</p>
              {body ? <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{body}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
