// components/products/single/ProductThumbnail.jsx
import Image from 'next/image';

export default function ProductThumbnail({ src, alt, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={alt}
      aria-current={isActive ? 'true' : undefined}
      className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-mist transition-shadow sm:h-20 sm:w-20 ${
        isActive ? 'ring-2 ring-ink ring-offset-2' : 'opacity-75 hover:opacity-100'
      }`}
    >
      <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
    </button>
  );
}
