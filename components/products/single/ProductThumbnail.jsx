// components/products/single/ProductThumbnail.jsx
import Image from 'next/image';

export default function ProductThumbnail({ src, alt, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={alt}
      aria-current={isActive ? 'true' : undefined}
      className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-mist transition-[border-color,opacity] sm:h-[72px] sm:w-[72px] ${
        isActive ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'
      }`}
    >
      <Image src={src} alt="" fill sizes="72px" className="object-contain p-1 mix-blend-multiply" />
    </button>
  );
}
