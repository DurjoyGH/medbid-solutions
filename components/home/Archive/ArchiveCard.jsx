import Image from 'next/image';
import Link from 'next/link';

export default function ArchiveCard({ label, season, image, href }) {
  return (
    <Link href={href} className="group relative block h-[260px] w-full overflow-hidden border-2 border-black md:h-[320px]">
      <Image
        src={image}
        alt={`${label} - ${season}`}
        fill
        sizes="(min-width: 1024px) 33vw, 100vw"
        className="object-cover object-top grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

      <div className="absolute bottom-5 left-5 text-white">
        <p className="font-['Archivo'] font-bold text-lg uppercase tracking-wide">{label}</p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-[#FFD400]">{season}</p>
      </div>
    </Link>
  );
}