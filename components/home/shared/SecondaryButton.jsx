import Link from 'next/link';

export default function SecondaryButton({ href, children, light = false, className = '' }) {
  const color = light ? 'text-white' : 'text-black';

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 border-b-2 border-current pb-1 text-[11px] font-bold uppercase tracking-[0.2em] ${color} transition hover:text-[#B58900] ${className}`}
    >
      {children}
      <span aria-hidden="true">→</span>
    </Link>
  );
}