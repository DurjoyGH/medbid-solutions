import { useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/router';
import { Star, MessageSquareOff } from 'lucide-react';
import RatingStars from './RatingStars';
import ReviewCard from './ReviewCard';

export default function ProductReviews({ reviews = [], summary = { average: 0, total: 0 }, productId, isAdmin, embedded = false }) {
  const { data: session } = useSession();
  const router = useRouter();

  const [form, setForm] = useState({ rating: 0, text: '' });
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.rating === 0) {
      toast.error('Please select a star rating');
      return;
    }
    if (!form.text) {
      toast.error('Please write a review');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await axios.post(`/api/products/${productId}/reviews`, form);
      toast.success(res.data.message || 'Review submitted successfully');
      setForm({ rating: 0, text: '' });
      router.replace(router.asPath);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Math.round(r.rating) === star).length,
  }));

  return (
    <section className={embedded ? 'w-full' : 'border-t border-ink/10 py-16'} aria-labelledby="reviews-heading">
      <div className={`grid gap-10 ${session ? 'lg:grid-cols-[minmax(0,1fr)_380px]' : ''}`}>
        <div className="min-w-0">
          {reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-mist/60 px-6 py-14 text-center">
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink/50 shadow-lift">
                <MessageSquareOff size={22} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h2 id="reviews-heading" className="text-base font-semibold text-ink">No reviews yet.</h2>
              <p className="mt-1 text-sm text-ink/55">Be the first to share your experience with this product.</p>
              {!session ? (
                <a href="/auth/login" className="btn btn-outline btn-sm mt-5">
                  Sign in to write a review
                </a>
              ) : null}
            </div>
          ) : (
            <>
              <h2 id="reviews-heading" className="font-display text-2xl font-extrabold tracking-tight text-ink">Customer Reviews</h2>
              <div className="mt-5 flex flex-col gap-6 rounded-xl bg-mist p-5 sm:flex-row sm:items-center sm:gap-10">
                <div className="flex items-center gap-4">
                  <span className="price font-display text-5xl font-extrabold leading-none text-ink">{summary.average.toFixed(1)}</span>
                  <div>
                    <RatingStars rating={summary.average} size={16} />
                    <p className="mt-1.5 text-sm text-ink/60">{summary.total} Reviews</p>
                  </div>
                </div>
                <ul className="min-w-0 flex-1 space-y-1.5" aria-label="Rating breakdown">
                  {distribution.map(({ star, count }) => (
                    <li key={star} className="flex items-center gap-3 text-[13px] text-ink/65">
                      <span className="tabular w-3 shrink-0">{star}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                        <span className="block h-full rounded-full bg-ink" style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }} />
                      </span>
                      <span className="tabular w-6 shrink-0 text-right">{count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 divide-y divide-ink/10">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} isAdmin={isAdmin} />
                ))}
              </div>
            </>
          )}
        </div>

        {session && (
          <form onSubmit={handleSubmit} className="card h-fit p-5 sm:p-6 lg:sticky lg:top-24" noValidate>
            <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">Write a Review</h3>
            <div className="mt-5 space-y-5">
              <fieldset>
                <legend className="field-label">Rating</legend>
                <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      onMouseEnter={() => setHoverRating(star)}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      aria-pressed={form.rating === star}
                      className="flex h-10 w-10 items-center justify-center rounded-lg transition-transform hover:scale-110"
                    >
                      <Star size={24} strokeWidth={1.5} aria-hidden="true" className={star <= (hoverRating || form.rating) ? 'fill-signal text-ink' : 'text-ink/25'} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <div>
                <label htmlFor="review-text" className="field-label">
                  Review
                </label>
                <textarea
                  id="review-text"
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  placeholder="What did you like or dislike?"
                  rows={5}
                  className="field"
                />
              </div>
              <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined} className="btn btn-primary btn-block">
                {isSubmitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
