// components/ui/SectionHeader.jsx
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/**
 * Storefront section heading: display title, optional
 * supporting line, and an optional trailing link or control slot.
 */
export default function SectionHeader({ title, description, href, linkLabel = 'View all', children, align = 'left', as: Heading = 'h2', className = '' }) {
  const centered = align === 'center';
  return (
    <div
      className={`flex flex-col gap-4 ${centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'} ${className}`}
    >
      <div className={centered ? 'flex flex-col items-center' : ''}>
        <Heading className="heading-section mt-3">{title}</Heading>
        {description ? <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/60 sm:text-[15px]">{description}</p> : null}
      </div>
      {children || href ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {children}
          {href ? (
            <Link
              href={href}
              className="group inline-flex h-10 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-[6px] transition-colors hover:text-ochre"
            >
              {linkLabel}
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
