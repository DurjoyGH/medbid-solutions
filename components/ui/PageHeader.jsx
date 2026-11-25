// components/ui/PageHeader.jsx — storefront page title block.
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';

export default function PageHeader({ title, description, breadcrumb, meta, actions, className = '' }) {
  return (
    <header className={`mb-8 sm:mb-10 ${className}`}>
      {breadcrumb ? <ProductBreadcrumb items={breadcrumb} /> : null}
      <div className={`flex flex-wrap items-end justify-between gap-x-6 gap-y-3 ${breadcrumb ? 'mt-3' : ''}`}>
        <div className="min-w-0">
          <h1 className="heading-display text-3xl text-ink sm:text-[40px]">{title}</h1>
          {description ? <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink/65">{description}</p> : null}
        </div>
        {meta ? <div className="tabular pb-1 text-sm text-ink/55">{meta}</div> : null}
        {actions ? <div className="flex flex-wrap gap-2.5">{actions}</div> : null}
      </div>
    </header>
  );
}
