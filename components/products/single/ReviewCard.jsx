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
    <div className={`review-card border-b border-[#272930]/15 last:border-b-0 ${isHidden ? 'my-4 bg-black/5 p-4 opacity-70' : 'py-6 first:pt-0'}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#272930] text-xs font-bold uppercase text-white">
            {review.initials}
          </span>
          <div>
            <p className="flex items-center gap-1.5 text-sm text-black font-bold">
              {review.name}
              {review.verified && (
                <BadgeCheck size={14} strokeWidth={1.75} className="text-[#B58900]" />
              )}
            </p>
            <p className="text-xs text-black/60">
              {review.city ? `${review.city}, ` : ''}{review.country || 'Bangladesh'}
            </p>
          </div>
        </div>
        
        {isAdmin && (
          <button
            onClick={handleToggleVisibility}
            disabled={isToggling}
            className="flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-wider text-black/60 transition-colors hover:text-black disabled:opacity-50"
            title={isHidden ? "Show this review to customers" : "Hide this review from customers"}
          >
            {isHidden ? (
              <><Eye size={14} /> Show</>
            ) : (
              <><EyeOff size={14} /> Hide</>
            )}
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <RatingStars rating={review.rating} />
        <span className="mt-[1.5px] font-mono text-[11px] leading-none tracking-wide text-black/50">{review.date}</span>
        {review.status && review.status !== 'Approved' && (
          <span className="ml-2 border border-black/20 bg-[#FFD400]/20 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-black">
            {review.status}
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-black/70">{review.text}</p>
    </div>
  );
}