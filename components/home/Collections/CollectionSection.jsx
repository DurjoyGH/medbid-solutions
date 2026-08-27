import SectionTitle from '../shared/SectionTitle';
import SecondaryButton from '../shared/SecondaryButton';
import CollectionCarousel from './CollectionCarousel';

export default function CollectionSection({ collections }) {
  if (!collections || collections.length === 0) return null;

  return (
    <section className="bg-white py-20 border-b-2 border-black">
      <div className="mx-auto flex max-w-[1440px] items-baseline justify-between px-6 lg:px-10">
        <SectionTitle eyebrow="Shop By Category" />
        <SecondaryButton href="/shop">View All</SecondaryButton>
      </div>

      <div className="mt-10">
        <CollectionCarousel items={collections} />
      </div>
    </section>
  );
}