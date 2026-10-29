import Image from 'next/image';
import Link from 'next/link';

export default function CollectionCard({ title, image, href }) {
  const hoverImage = image ? image.replace('-1', '-2') : '';

  return (
    <Link href={href} className="group block w-[280px] flex-shrink-0 md:w-[360px]">
      <div className="relative h-[380px] w-full overflow-hidden border border-[#272930]/20 bg-black/5 md:h-[480px]">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(min-width: 768px) 360px, 280px"
          className="object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
        />
        {hoverImage && (
          <Image
            src={hoverImage}
            alt={`${title} hover`}
            fill
            sizes="(min-width: 768px) 360px, 280px"
            className="absolute inset-0 object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
          />
        )}
        <div className="absolute left-0 top-0 bg-[#FFD400] px-3 py-1">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-black">In Stock</span>
        </div>
      </div>

      <div className="mt-3 text-center">
        <p className="font-['Archivo'] font-bold text-sm uppercase tracking-[0.08em] text-black">
          {title}
        </p>
        <span className="mt-1 inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#B58900]">
          Shop Category →
        </span>
      </div>
    </Link>
  );
}