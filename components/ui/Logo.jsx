import Link from 'next/link';

export default function Logo({ light = false, className = '' }) {
  const boltColor = '#FFD400';
  const textColor = light ? '#FFFFFF' : '#272930';

  return (
    <Link
      href="/"
      aria-label="NovaMart home"
      className={`flex items-center gap-2 ${className}`}
    >

      <span
        className="font-['Archivo_Expanded'] font-extrabold uppercase tracking-[0.02em] text-xl leading-none"
        style={{ color: textColor }}
      >
        Nova<span style={{ color: boltColor, WebkitTextStroke: `1px ${textColor}` }}>Mart</span>
      </span>
    </Link>
  );
}