import Link from 'next/link';

export default function IconButton({
  icon: Icon,
  label,
  href,
  onClick,
  size = 18,
  variant = 'ghost',
  className = '',
  target,
  rel,
  badge,
}) {
  const baseClasses = `relative inline-flex h-9 w-9 items-center justify-center transition ${
    variant === 'solid'
      ? 'bg-black text-white hover:bg-[#FFD400] hover:text-black'
      : variant === 'outline'
        ? 'border border-current hover:opacity-70'
        : 'text-current hover:opacity-60'
  } ${className}`;

  if (href) {
    return (
      <Link href={href} aria-label={label} className={baseClasses} target={target} rel={rel}>
        <Icon size={size} strokeWidth={1.75} />
        {badge > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFD400] text-[9px] font-bold text-black">
            {badge}
          </span>
        )}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={label} className={baseClasses}>
      <Icon size={size} strokeWidth={1.75} />
      {badge > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFD400] text-[9px] font-bold text-black">
          {badge}
        </span>
      )}
    </button>
  );
}