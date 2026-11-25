// components/products/single/ProductBreadcrumb.jsx
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function ProductBreadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-ink/55">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="rounded-sm transition-colors hover:text-ink">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'max-w-[16rem] truncate font-medium text-ink sm:max-w-md' : ''}>
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRight size={13} aria-hidden="true" className="shrink-0 text-ink/35" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
