import Image from 'next/image';

export default function ProductImageZoom({ src, alt, onClick }) {
  return (
    <button 
      type="button"
      className="relative h-full w-full overflow-hidden cursor-zoom-in group block"
      onClick={onClick}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-contain transition-transform duration-500 group-hover:scale-105"
      />
    </button>
  );
}