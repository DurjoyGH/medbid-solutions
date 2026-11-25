// components/home/Brands/BrandsSection.jsx
// CSS marquee (no JS animation library); pauses on hover/focus and is static
// under prefers-reduced-motion.
import Link from 'next/link';
import SectionHeader from '@/components/ui/SectionHeader';

function BrandTile({ brand, hidden }) {
  return (
    <li aria-hidden={hidden || undefined}>
      <Link
        href={`/shop?brand=${brand.slug}`}
        tabIndex={hidden ? -1 : undefined}
        className="group flex h-20 w-44 items-center justify-center rounded-xl border border-ink/10 bg-white px-5 transition-colors hover:border-ink/40"
      >
        {brand.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brand.logo} alt={brand.name} width={136} height={48} loading="lazy" className="h-full max-h-12 w-full object-contain opacity-60 grayscale transition-[filter,opacity] group-hover:opacity-100 group-hover:grayscale-0" />
        ) : (
          <span className="text-center font-display text-[15px] font-extrabold tracking-tight text-ink/55 transition-colors group-hover:text-ink">{brand.name}</span>
        )}
      </Link>
    </li>
  );
}

export default function BrandsSection({ brands = [] }) {
  if (!brands.length) return null;
  const multiplier = Math.max(1, Math.ceil(10 / brands.length));
  const base = Array(multiplier).fill(brands).flat();

  return (
    <section aria-labelledby="brands-heading" className="overflow-hidden bg-mist py-16 sm:py-20">
      <div className="container-page">
        <SectionHeader title={<span id="brands-heading">Shop by Brand</span>} description="Trusted brands, verified sellers." href="/shop" linkLabel="All products" />
      </div>
      <div className="marquee group relative mt-10 flex [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <ul className="marquee-track flex shrink-0 gap-4 pr-4">
          {base.map((brand, i) => (
            <BrandTile key={`a-${brand.id}-${i}`} brand={brand} hidden={i >= brands.length} />
          ))}
        </ul>
        <ul className="marquee-track flex shrink-0 gap-4 pr-4" aria-hidden="true">
          {base.map((brand, i) => (
            <BrandTile key={`b-${brand.id}-${i}`} brand={brand} hidden />
          ))}
        </ul>
      </div>
      <style jsx>{`
        .marquee-track {
          animation: marquee 40s linear infinite;
        }
        .marquee:hover .marquee-track,
        .marquee:focus-within .marquee-track {
          animation-play-state: paused;
        }
        @keyframes marquee {
          to {
            transform: translateX(-100%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track {
            animation: none;
          }
          .marquee {
            overflow-x: auto;
          }
        }
      `}</style>
    </section>
  );
}
