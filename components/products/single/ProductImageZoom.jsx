// components/products/single/ProductImageZoom.jsx
import Image from 'next/image';
import { Expand } from 'lucide-react';

export default function ProductImageZoom({ src, alt, onClick, priority = false }) {
  return (
    <button type="button" className="group relative block h-full w-full cursor-zoom-in overflow-hidden rounded-2xl" onClick={onClick} aria-label={`Open full-screen image of ${alt}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-contain p-6 mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.04] sm:p-10"
      />
      <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink opacity-0 shadow-lift transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Expand size={17} aria-hidden="true" />
      </span>
    </button>
  );
}
