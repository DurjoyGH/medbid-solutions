import Image from 'next/image';

export default function ProductThumbnail({ src, alt, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={alt}
      className={`product-gallery-thumb relative h-20 w-16 flex-shrink-0 overflow-hidden border-2 transition ${
        isActive ? 'border-black' : 'border-black/15 hover:border-black/50'
      }`}
    >
      <Image src={src} alt={alt} fill sizes="64px" className="object-contain" />
    </button>
  );
}