import Image from 'next/image';
import Link from 'next/link';
import { format, parseISO } from 'date-fns';

export default function StoryCard({ title, date, image, href }) {
  let formattedDate = '';
  try {
    if (date) formattedDate = format(parseISO(date), 'MMM d, yyyy').toUpperCase();
  } catch (e) {}

  return (
    <Link href={href || "#"} className="group block w-full">
      <div className="relative h-[240px] sm:h-[260px] w-full overflow-hidden border border-[#272930]/20 bg-white">
        {image ? (
          <Image
            src={image}
            alt={title || "Story"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-black/5 flex items-center justify-center">
            <span className="text-[9px] tracking-wider text-black/30 uppercase font-mono">No Image</span>
          </div>
        )}
      </div>

      <p className="mt-3 text-[11px] font-mono uppercase tracking-[0.18em] text-[#B58900]">
        {formattedDate}
      </p>
      <p className="mt-1 font-['Archivo'] font-bold text-sm leading-snug text-black group-hover:text-[#B58900] transition-colors line-clamp-2">
        {title || "Coming Soon"}
      </p>
    </Link>
  );
}