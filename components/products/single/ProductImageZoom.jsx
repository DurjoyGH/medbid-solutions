// components/products/single/ProductImageZoom.jsx — the large photo. The photos lie on top of
// each other and cross-fade. The one on screen stays until the next one has loaded, so changing
// photos never shows an empty (white) frame.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Expand } from 'lucide-react';

export default function ProductImageZoom({ images, index, alt, onClick }) {
  const count = images.length;
  const [shown, setShown] = useState(index); // the photo visible now
  const [ready, setReady] = useState(() => new Set()); // photos that have loaded
  const [wanted, setWanted] = useState(() => new Set([index])); // photos to put on the page

  // Fetch the chosen photo and its neighbours, so the arrows answer at once. Once fetched they stay.
  useEffect(() => {
    setWanted((previous) => {
      const next = new Set(previous);
      [index, (index + 1) % count, (index - 1 + count) % count].forEach((i) => next.add(i));
      return next.size === previous.size ? previous : next;
    });
  }, [index, count]);

  // Swap only when the chosen photo is ready.
  useEffect(() => {
    if (ready.has(index)) setShown(index);
  }, [index, ready]);

  const done = (i) => setReady((previous) => (previous.has(i) ? previous : new Set(previous).add(i)));

  return (
    <button type="button" className="group relative block h-full w-full cursor-zoom-in overflow-hidden rounded-2xl" onClick={onClick} aria-label={`Open full-screen image of ${alt}`}>
      {images.map((src, i) =>
        wanted.has(i) || i === shown ? (
          <Image
            key={`${src}-${i}`}
            src={src}
            alt={i === shown ? alt : ''}
            aria-hidden={i === shown ? undefined : 'true'}
            fill
            // Only the first photo is needed for the first paint.
            priority={i === 0}
            loading={i === 0 ? undefined : 'eager'}
            sizes="(min-width: 1024px) 50vw, 100vw"
            onLoad={() => done(i)}
            onError={() => done(i)}
            className={`object-contain p-4 mix-blend-multiply transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none sm:p-6 ${i === shown ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : null
      )}
      <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink opacity-0 shadow-lift transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Expand size={17} aria-hidden="true" />
      </span>
    </button>
  );
}
