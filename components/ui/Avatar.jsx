// components/ui/Avatar.jsx — a person's picture, or their first letter when there
// is none or it cannot be loaded. Pictures from Google or Facebook are hosted by
// them: some expire, and some are refused when a page names itself as the
// source, so the page does not.
import { useEffect, useState } from 'react';

export default function Avatar({ src, name, size = 36, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const initial = String(name || '').trim().charAt(0).toUpperCase() || '?';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink font-display font-extrabold text-signal ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={size} height={size} referrerPolicy="no-referrer" loading="lazy" decoding="async" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        initial
      )}
    </span>
  );
}
