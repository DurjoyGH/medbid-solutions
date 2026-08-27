export default function ProductBadge({ label, variant = 'sale', className = '' }) {
  const variantClasses =
    variant === 'sale'
      ? 'bg-black text-white'
      : 'border-2 border-black bg-[#FFD400] text-black';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] ${variantClasses} ${className}`}
    >
      {label}
    </span>
  );
}