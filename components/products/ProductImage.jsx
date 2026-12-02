// components/products/ProductImage.jsx
import Image from 'next/image';
import { ImageOff } from 'lucide-react';

export default function ProductImage({ images = [], alt, sizes = '(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw', priority = false, tone }) {
  const [primary, secondary] = images;

  return (
    // "white" is for a section with a grey background, where a grey tile would not stand out.
    <div className={`relative aspect-[4/5] w-full overflow-hidden rounded-xl ${tone === 'white' ? 'bg-white shadow-lift ring-1 ring-ink/5' : 'bg-mist'}`}>
      {primary ? (
        <Image
          src={primary}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-contain p-4 mix-blend-multiply transition-[opacity,transform] duration-500 ease-out sm:p-5 ${
            secondary ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-ink/25">
          <ImageOff size={28} strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}
      {secondary ? (
        <Image
          src={secondary}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="object-contain p-4 opacity-0 mix-blend-multiply transition-opacity duration-500 ease-out group-hover:opacity-100 sm:p-5"
        />
      ) : null}
    </div>
  );
}
