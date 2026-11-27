// Step 8: product photos. The first image is the cover shown across the shop;
// "Set as cover" moves any other image to the front.
import { Star, Trash2, Upload } from 'lucide-react';

export const MAX_IMAGES = 10;

export default function MediaStep({ images, uploading, progress, onUpload, onRemove, onMakeCover }) {
  return (
    <section aria-labelledby="media-heading">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h4 id="media-heading" className="font-display text-base font-extrabold tracking-tight text-ink">Photos</h4>
          <p className="mt-0.5 text-[13px] text-ink/55">The cover is shown in the shop. Up to {MAX_IMAGES} images, 8MB each.</p>
        </div>
        <span className="tabular text-xs font-semibold text-ink/50">{images.length} / {MAX_IMAGES}</span>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((url, index) => {
          const isCover = index === 0;
          return (
            <li key={url} className={`overflow-hidden rounded-xl border bg-white ${isCover ? 'border-ink ring-2 ring-signal' : 'border-ink/15'}`}>
              <div className="relative aspect-[3/4] bg-mist">
                <img src={url} alt={`Product photo ${index + 1}`} className="h-full w-full object-cover" />
                {isCover && <span className="badge absolute left-2 top-2 bg-signal text-ink">Cover</span>}
              </div>
              <div className="flex items-center gap-1 border-t border-ink/10 p-1.5">
                {isCover ? (
                  <span className="flex h-9 flex-1 items-center justify-center gap-1.5 text-xs font-semibold text-ink">
                    <Star size={13} fill="currentColor" aria-hidden="true" /> Cover image
                  </span>
                ) : (
                  <button type="button" onClick={() => onMakeCover(index)} className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-ink/65 transition-colors hover:bg-signal/25 hover:text-ink">
                    <Star size={13} aria-hidden="true" /> Set as cover
                  </button>
                )}
                <button type="button" onClick={() => onRemove(index)} aria-label={`Remove photo ${index + 1}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-danger/10 hover:text-danger">
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}

        {images.length < MAX_IMAGES && (
          <li>
            <label className={`relative flex aspect-[3/4] h-full w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/25 text-ink/55 transition-colors hover:border-ink hover:text-ink focus-within:border-ink ${uploading ? 'pointer-events-none opacity-70' : ''}`}>
              {uploading ? (
                <>
                  <span className="tabular text-xs font-semibold" aria-live="polite">Uploading {progress}%</span>
                  <span className="h-1.5 w-3/4 overflow-hidden rounded-full bg-ink/10">
                    <span className="block h-full bg-ink transition-[width] duration-150" style={{ width: `${progress}%` }} />
                  </span>
                </>
              ) : (
                <>
                  <Upload size={22} strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-xs font-semibold">Upload images</span>
                </>
              )}
              <input type="file" multiple accept="image/*" className="sr-only" onChange={onUpload} disabled={uploading} />
            </label>
          </li>
        )}
      </ul>
    </section>
  );
}
