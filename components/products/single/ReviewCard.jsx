import { BadgeCheck, Eye, EyeOff } from 'lucide-react';
import RatingStars from './RatingStars';
import axios from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';

export default function ReviewCard({ review, isAdmin }) {
  const router = useRouter();
  const [isToggling, setIsToggling] = useState(false);
  const [isHidden, setIsHidden] = useState(review.status !== 'Approved');

  useEffect(() => {
    setIsHidden(review.status !== 'Approved');
  }, [review.status]);

  const handleToggleVisibility = async () => {
    const newStatus = !isHidden;
    setIsHidden(newStatus);
    setIsToggling(true);
    try {
      await axios.put(`/api/admin/reviews/${review.id}/toggle`, {
        isHidden: newStatus
      });
      toast.success(`Review ${newStatus ? 'hidden' : 'shown'} successfully`);
      router.replace(router.asPath, undefined, { scroll: false });
    } catch (error) {
      setIsHidden(!newStatus);
      toast.error('Failed to toggle review visibility');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <article className={`py-6 ${isHidden ? 'my-3 rounded-xl bg-mist px-4 opacity-75' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold uppercase text-signal" aria-hidden="true">
            {review.initials}
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-ink">
              {review.name}
              {review.verified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <BadgeCheck size={14} strokeWidth={1.75} aria-hidden="true" /> Verified purchase
                </span>
              )}
            </p>
            <p className="text-xs text-ink/55">
              {review.city ? `${review.city}, ` : ''}
              {review.country || 'Bangladesh'}
            </p>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleToggleVisibility}
            disabled={isToggling}
            className="btn btn-outline btn-sm shrink-0"
            title={isHidden ? 'Show this review to customers' : 'Hide this review from customers'}
          >
            {isHidden ? (
              <>
                <Eye size={14} aria-hidden="true" /> Show
              </>
            ) : (
              <>
                <EyeOff size={14} aria-hidden="true" /> Hide
              </>
            )}
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <RatingStars rating={review.rating} />
        <span className="text-xs text-ink/50">{review.date}</span>
        {review.status && review.status !== 'Approved' && <span className="badge bg-signal/30 text-ink">{review.status}</span>}
      </div>

      <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-ink/75">{review.text}</p>
    </article>
  );
}
