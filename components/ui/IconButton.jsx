// components/ui/IconButton.jsx
import Link from 'next/link';

function Badge({ value }) {
  if (!value || value <= 0) return null;
  return (
    <span className="tabular absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-signal px-1 text-[10px] font-bold leading-none text-ink ring-2 ring-white">
      {value > 99 ? '99+' : value}
    </span>
  );
}

export default function IconButton({ icon: Icon, label, href, onClick, onMouseDown, size = 20, className = '', target, rel, badge }) {
  const cls = `relative inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/[0.06] ${className}`;
  const srLabel = badge > 0 ? `${label} (${badge})` : label;

  if (href) {
    return (
      <Link href={href} aria-label={srLabel} className={cls} target={target} rel={rel}>
        <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
        <Badge value={badge} />
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} onMouseDown={onMouseDown} aria-label={srLabel} className={cls}>
      <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
      <Badge value={badge} />
    </button>
  );
}
