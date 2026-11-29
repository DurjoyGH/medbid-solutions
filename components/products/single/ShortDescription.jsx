// components/products/single/ShortDescription.jsx — one paragraph beside the
// photo. A long one is cut to four lines until the shopper asks for the rest.
import { useState } from 'react';
import { toParagraph } from '@/utils/lines';

const LONG = 260; // roughly four lines in this column

export default function ShortDescription({ value }) {
  const [open, setOpen] = useState(false);
  const text = toParagraph(value);
  if (!text) return null;
  const long = text.length > LONG;

  return (
    <div className="text-[15px] leading-relaxed text-ink/75">
      <p id="short-description" className={`break-words ${long && !open ? 'line-clamp-4' : ''}`}>{text}</p>
      {long ? (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="short-description" className="mt-1 rounded-sm text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-ochre">
          {open ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </div>
  );
}
