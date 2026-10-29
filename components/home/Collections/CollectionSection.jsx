import SectionTitle from '../shared/SectionTitle';
import SecondaryButton from '../shared/SecondaryButton';
import CollectionCarousel from './CollectionCarousel';

export default function CollectionSection({ collections }) {
  if (!collections || collections.length === 0) return null;

  return (
    <section className="bg-white px-6 py-20 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <SectionTitle eyebrow="Shop By Category" />
          <SecondaryButton href="/shop">View All</SecondaryButton>
        </div>

        <div className="mt-10">
          <CollectionCarousel items={collections} />
        </div>
      </div>
    </section>
  );
}