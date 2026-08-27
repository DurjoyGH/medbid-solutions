import SectionTitle from '../shared/SectionTitle';
import SecondaryButton from '../shared/SecondaryButton';
import ArchiveCard from './ArchiveCard';

export default function ArchiveSection({ archives }) {
  if (!archives || archives.length === 0) return null;

  return (
    <section className="bg-white px-6 py-20 lg:px-10 border-b-2 border-black">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-[260px_1fr]">
        <div>
          <SectionTitle title="Past Catalogs" description="Previous stock lists and seasonal supply runs." />
          <div className="mt-5">
            <SecondaryButton href="/archive">View Catalogs</SecondaryButton>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {archives.map((launch, idx) => (
            <ArchiveCard
              key={launch._id || launch.id || idx}
              label={launch.label}
              season={launch.season}
              image={launch.image}
              href={launch.href}
            />
          ))}
        </div>
      </div>
    </section>
  );
}