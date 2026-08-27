// components/home/Brands/BrandsSection.jsx
import SectionTitle from '../shared/SectionTitle';
import { brands } from '@/data/home/brandsData';

export default function BrandsSection() {
  return (
    <section className="bg-white px-6 py-16 lg:px-10 border-b-2 border-black">
      <div className="mx-auto max-w-[1440px]">
        <div className="mx-auto max-w-xl">
          <SectionTitle eyebrow="Trusted Brands" title="Shop by Brand" align="center" />
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="flex h-20 items-center justify-center border-2 border-black/10 px-4 text-center transition hover:border-black"
            >
              <span className="font-['Archivo'] font-extrabold text-sm tracking-[0.05em] text-black/70">
                {brand.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
