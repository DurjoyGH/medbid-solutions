// Unfinished "Add Product" forms, waiting to be resumed.
import { FileClock } from 'lucide-react';
import { formatDateTime } from '@/utils/format';

export default function DraftList({ drafts, totalSteps, onResume, onDiscard }) {
  if (drafts.length === 0) return null;

  return (
    <section aria-labelledby="drafts-heading" className="card mt-6 overflow-hidden">
      <h3 id="drafts-heading" className="border-b border-ink/10 bg-signal/15 px-4 py-3 text-sm font-semibold text-ink">
        Unfinished drafts ({drafts.length})
      </h3>
      <ul className="divide-y divide-ink/10">
        {drafts.map((draft) => {
          const name = (typeof draft.data.name === 'string' && draft.data.name.trim()) || 'Untitled product';
          return (
            <li key={draft.key} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <FileClock size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-ochre" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{name}</p>
                <p className="text-xs text-ink/55">
                  Step {draft.step} of {totalSteps} · saved {formatDateTime(draft.updatedAt)}
                </p>
              </div>
              <button type="button" onClick={() => onResume(draft)} className="btn btn-primary btn-sm">Resume</button>
              <button type="button" onClick={() => onDiscard(draft)} aria-label={`Discard draft ${name}`} className="btn btn-outline btn-sm">Discard</button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
