// components/products/single/MarkedList.jsx — lines of product text. A line that
// starts with an emoji or symbol uses it as its bullet, so there is never a
// second one beside it.
import { splitMarker } from '@/utils/lines';

/** With `prose`, lines without a bullet of their own read as paragraphs. */
export default function MarkedList({ lines = [], prose = false }) {
  return (
    <ul className="max-w-3xl space-y-3">
      {lines.map((line, i) => {
        const { marker, text, typed } = splitMarker(line);
        if (!text && !marker) return null;
        const dot = !marker && (typed || !prose);
        return (
          <li key={i} className={marker || dot ? 'grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2.5' : ''}>
            {marker ? (
              <span aria-hidden="true" className="flex h-[1.625em] items-center justify-center">{marker}</span>
            ) : dot ? (
              <span aria-hidden="true" className="flex h-[1.625em] items-center justify-center">
                <span className="h-1.5 w-1.5 rounded-full bg-ink/40" />
              </span>
            ) : null}
            <span className="break-words leading-[1.625]">{text}</span>
          </li>
        );
      })}
    </ul>
  );
}
