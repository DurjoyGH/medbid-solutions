// components/ui/IconButton.jsx
import Link from 'next/link';

function Badge({ value, round }) {
  if (!value || value <= 0) return null;
  return (
    <span className={`tabular absolute ${round ? '-right-1 -top-1' : 'right-0.5 top-0.5'} flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-signal px-1 text-[10px] font-bold leading-none text-ink ring-2 ring-white`}>
      {value > 99 ? '99+' : value}
    </span>
  );
}

// variant="round": white circle with a hairline ring, as used in the header.
export default function IconButton({ icon: Icon, label, href, onClick, onMouseDown, size = 20, className = '', target, rel, badge, variant = 'ghost' }) {
  const round = variant === 'round';
  const look = round
    ? 'h-10 w-10 bg-white shadow-lift ring-1 ring-ink/10 hover:bg-ink hover:text-white max-[399px]:h-9 max-[399px]:w-9 sm:h-11 sm:w-11'
    : 'h-11 w-11 hover:bg-ink/[0.06]';
  const cls = `relative inline-flex shrink-0 items-center justify-center rounded-full text-ink transition-colors ${look} ${className}`;
  const srLabel = badge > 0 ? `${label} (${badge})` : label;

  if (href) {
    return (
      <Link href={href} aria-label={srLabel} className={cls} target={target} rel={rel}>
        <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
        <Badge value={badge} round={round} />
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} onMouseDown={onMouseDown} aria-label={srLabel} className={cls}>
      <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
      <Badge value={badge} round={round} />
    </button>
  );
}
