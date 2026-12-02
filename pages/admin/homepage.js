// pages/admin/homepage.js — the home page's words and pictures, section by section
// in the order visitors see them, with a look at what the automatic sections show.
import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import ContentEditor from '@/components/admin/content/ContentEditor';
import { HOME_PAGE } from '@/lib/content/schema';

const SHORT_NAMES = {
  announcement: 'Announcement',
  hero: 'Opening screen',
  newArrivals: 'New arrivals',
  bestSellers: 'Best sellers',
  categories: 'Categories',
  brands: 'Brands',
  trustBadges: 'Dark strip',
  deals: 'Deals banner',
  articles: 'Guides',
};

function Manage({ href, children }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 rounded-md text-[13px] font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-ochre">
      {children} <ArrowRight size={13} aria-hidden="true" />
    </Link>
  );
}

function Showing({ title, count, how, manage, children }) {
  return (
    <div className="mt-4 rounded-xl bg-mist p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-ink">{title} <span className="font-normal text-ink/55">({count})</span></p>
        {manage}
      </div>
      <p className="mt-0.5 text-xs text-ink/55">{how}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Products({ items }) {
  if (!items.length) return <p className="text-sm text-ink/60">Nothing to show, so this part of the page is empty.</p>;
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {items.map((p) => (
        <li key={p.id} className="min-w-0 rounded-lg bg-white p-1.5">
          <div className="relative aspect-square">
            {p.image ? <Image src={p.image} alt="" fill sizes="120px" className="object-contain" /> : null}
          </div>
          <p className="mt-1 truncate text-[11px] font-medium text-ink" title={p.name}>{p.name}</p>
        </li>
      ))}
    </ul>
  );
}

const Names = ({ items, empty }) => (items.length
  ? <ul className="flex flex-wrap gap-1.5">{items.map((name, i) => <li key={i} className="rounded-md bg-white px-2.5 py-1 text-xs text-ink/75">{name}</li>)}</ul>
  : <p className="text-sm text-ink/60">{empty}</p>);

/** What sits under a section's fields: the content that fills itself. */
function automaticContent(section, { preview }) {
  if (section === 'hero') {
    return (
      <Showing title="Products in the carousel" count={preview.slides.length} how="Your top sellers, picked automatically from orders." manage={<Manage href="/admin/products">Products</Manage>}>
        <Products items={preview.slides} />
      </Showing>
    );
  }
  if (section === 'newArrivals') {
    return (
      <Showing title="Showing now" count={preview.newArrivals.length} how="Six products: those marked “New Arrival”, newest upload first. If fewer are marked, the newest others fill the row." manage={<Manage href="/admin/products">Products</Manage>}>
        <Products items={preview.newArrivals} />
      </Showing>
    );
  }
  if (section === 'bestSellers') {
    return (
      <Showing title="Showing now" count={preview.bestSellers.length} how="Six products, picked automatically: the most sold first, then those marked “Best Seller”, then the most viewed." manage={<Manage href="/admin/products">Products</Manage>}>
        <Products items={preview.bestSellers} />
      </Showing>
    );
  }
  if (section === 'categories') {
    const { name, total, subcategories } = preview.categories;
    return (
      <Showing title={name || 'No category'} count={`${total} products`} how="One tab for each subcategory that has products. The list updates after you save." manage={<Manage href="/admin/categories">Categories</Manage>}>
        <Names items={subcategories.map((s) => `${s.name} (${s.count})`)} empty="No subcategory has products yet." />
      </Showing>
    );
  }
  if (section === 'brands') {
    return (
      <Showing title="Showing now" count={preview.brands.length} how="Every active brand, with its logo if it has one." manage={<Manage href="/admin/brands">Brands</Manage>}>
        <Names items={preview.brands} empty="No active brands, so the section is hidden." />
      </Showing>
    );
  }
  if (section === 'articles') {
    return (
      <Showing title="Showing now" count={preview.articles.length} how="These are the articles built into the website. Posts written in the Blog screen do not appear on the website yet.">
        <Names items={preview.articles} empty="No articles." />
      </Showing>
    );
  }
  return null;
}

const SECTIONS = Object.keys(HOME_PAGE.fields);
const sectionElement = (name) => document.getElementById(`section-${name}`);

/** The section being read, followed as the page scrolls, and a way to jump to one. */
function useSections() {
  const [active, setActive] = useState(SECTIONS[0]);
  // A chosen section stays highlighted while the page is still scrolling to it.
  const chosenUntil = useRef(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const main = document.getElementById('admin-main');
      if (!main || Date.now() < chosenUntil.current) return;
      const line = main.getBoundingClientRect().top + main.clientHeight * 0.3;
      const atEnd = main.scrollTop > 0 && main.scrollTop + main.clientHeight >= main.scrollHeight - 4;
      const passed = SECTIONS.filter((name) => sectionElement(name)?.getBoundingClientRect().top <= line);
      setActive(atEnd ? SECTIONS.at(-1) : passed.at(-1) || SECTIONS[0]);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Captured, because the admin area scrolls inside itself, not the window.
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      cancelAnimationFrame(frame);
    };
  }, []);

  const jumpTo = (name) => {
    const section = sectionElement(name);
    if (!section) return;
    chosenUntil.current = Date.now() + 900;
    setActive(name);
    section.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return { active, jumpTo };
}

export default function HomepageAdminPage() {
  const { active, jumpTo } = useSections();
  const chips = useRef(null);

  // On a narrow screen, keep the highlighted chip in view.
  useEffect(() => {
    const row = chips.current;
    const chip = row?.querySelector('[aria-current]');
    if (chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-6xl">
        <AdminPageHeader title="Homepage & Banners" subtitle="Everything on your home page, from top to bottom. A change shows on the website as soon as you save." />

        <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-6">
          {/* Wide screens: a list beside the form, which stays while it scrolls. */}
          <nav aria-label="Sections of the home page" className="sticky top-0 hidden space-y-1 lg:block">
            {SECTIONS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => jumpTo(name)}
                aria-current={name === active ? 'true' : undefined}
                className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors ${name === active ? 'bg-ink text-white' : 'text-ink hover:bg-white'}`}
              >
                {SHORT_NAMES[name]}
              </button>
            ))}
          </nav>

          {/* Narrow screens: the same list as a row that stays at the top. */}
          <nav ref={chips} aria-label="Sections of the home page" className="no-scrollbar sticky -top-4 z-10 -mx-4 mb-2 flex gap-1.5 overflow-x-auto bg-mist px-4 py-2 sm:-top-6 sm:-mx-6 sm:px-6 lg:hidden">
            {SECTIONS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => jumpTo(name)}
                aria-current={name === active ? 'true' : undefined}
                className={`h-9 shrink-0 rounded-full border px-3 text-[13px] font-medium transition-colors ${name === active ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white text-ink'}`}
              >
                {SHORT_NAMES[name]}
              </button>
            ))}
          </nav>

          <div className="min-w-0">
            <ContentEditor page={HOME_PAGE} endpoint="/api/admin/homepage" after={automaticContent} />
          </div>
        </div>
      </div>
    </>
  );
}

HomepageAdminPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
