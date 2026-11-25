// components/content/ContentHero.jsx — title band for informational pages.
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';

export default function ContentHero({ label, title, updated, intro, children }) {
  return (
    <section className="border-b border-ink/10 bg-mist">
      <div className="container-page pb-10 pt-6 sm:pb-14 sm:pt-8">
        <ProductBreadcrumb items={[{ label: 'Home', href: '/' }, { label: label || title }]} />
        <div className="mt-8 max-w-3xl">
          <h1 className="heading-display text-4xl text-ink sm:text-5xl lg:text-[56px]">{title}</h1>
          {intro ? <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink/70 sm:text-[17px]">{intro}</p> : null}
          {updated ? <p className="mt-4 text-[13px] text-ink/50">Last Updated: {updated}</p> : null}
          {children}
        </div>
      </div>
    </section>
  );
}
