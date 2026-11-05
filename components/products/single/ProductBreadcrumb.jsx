import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function ProductBreadcrumb({ items = [] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] text-black/60"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span key={item.label} className="flex items-center gap-1.5 sm:gap-2">
            {item.href && !isLast ? (
              <Link href={item.href} className="transition hover:text-black">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-black' : ''}>{item.label}</span>
            )}
            {!isLast && <ChevronRight size={10} strokeWidth={1.75} className="sm:w-[11px] sm:h-[11px]" />}
          </span>
        );
      })}
    </nav>
  );
}