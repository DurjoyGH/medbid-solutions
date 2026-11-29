// components/products/single/ProductReviews.jsx — the rating summary and reviews,
// which anyone can read, and the form for signed-in customers.
import { useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Star } from 'lucide-react';
import RatingStars from './RatingStars';
import ReviewCard from './ReviewCard';
import { REVIEW_TEXT_MAX } from '@/constants/reviews';
import { refreshPage } from '@/utils/refreshPage';

const EMPTY = { rating: 0, text: '' };

function FieldError({ id, message }) {
  return message ? <p id={id} className="field-error" role="alert">{message}</p> : null;
}

export default function ProductReviews({ reviews = [], summary = { average: 0, total: 0 }, productId, isAdmin }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const formRef = useRef(null);
  const asideRef = useRef(null);
  const isCustomer = session?.user?.accountType === 'customer';

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const showErrors = (found) => {
    setErrors(found);
    const first = ['rating', 'text'].find((field) => found[field]);
    if (first) formRef.current?.querySelector(`[data-field="${first}"]`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.rating) found.rating = 'Choose a rating from 1 to 5 stars.';
    if (!form.text.trim()) found.text = 'Write a few words about the product.';
    if (Object.keys(found).length) return showErrors(found);

    setIsSubmitting(true);
    try {
      const { data } = await axios.post(`/api/products/${productId}/reviews`, form);
      toast.success(data.message);
      setForm(EMPTY);
      refreshPage(router);
    } catch (err) {
      const { message, field } = err.response?.data || {};
      if (field) showErrors({ [field]: message });
      else toast.error(message || 'Your review could not be sent. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const distribution = [5, 4, 3, 2, 1].map((star) => ({ star, count: reviews.filter((r) => Math.round(r.rating) === star).length }));

  return (
    <section className="w-full" aria-labelledby="reviews-heading">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="reviews-heading" className="font-display text-2xl font-extrabold tracking-tight text-ink">Customer Reviews</h2>
            <button type="button" onClick={() => asideRef.current?.querySelector('[data-field="rating"], [data-signin]')?.focus()} className="btn btn-outline btn-sm lg:hidden">
              Write a Review
            </button>
          </div>

          {reviews.length === 0 ? (
            <p className="mt-4 rounded-xl bg-mist px-5 py-8 text-center text-ink/65">No reviews yet. Be the first to share your experience.</p>
          ) : (
            <>
              <div className="mt-5 flex flex-col gap-6 rounded-xl bg-mist p-5 sm:flex-row sm:items-center sm:gap-10">
                <div className="flex items-center gap-4">
                  <span className="price font-display text-5xl font-extrabold leading-none text-ink">{summary.average.toFixed(1)}</span>
                  <div>
                    <RatingStars rating={summary.average} size={16} />
                    <p className="mt-1.5 text-sm text-ink/60">{summary.total} {summary.total === 1 ? 'review' : 'reviews'}</p>
                  </div>
                </div>
                <ul className="min-w-0 flex-1 space-y-1.5" aria-label="Rating breakdown">
                  {distribution.map(({ star, count }) => (
                    <li key={star} className="flex items-center gap-3 text-[13px] text-ink/65">
                      <span className="tabular w-3 shrink-0">{star}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                        <span className="block h-full rounded-full bg-ink" style={{ width: `${(count / reviews.length) * 100}%` }} />
                      </span>
                      <span className="tabular w-6 shrink-0 text-right">{count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-2 divide-y divide-ink/10">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} isAdmin={isAdmin} />
                ))}
              </div>
            </>
          )}
        </div>

        <div ref={asideRef} className="min-w-0 lg:sticky lg:top-24">
          {status === 'loading' ? (
            <div className="card h-40 animate-pulse bg-mist" aria-hidden="true" />
          ) : isCustomer ? (
          <form ref={formRef} onSubmit={handleSubmit} className="card p-5 sm:p-6" noValidate>
            <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">Write a Review</h3>
            <div className="mt-4 space-y-4">
              <fieldset aria-describedby={errors.rating ? 'review-rating-error' : undefined}>
                <legend className="field-label">Your rating</legend>
                <div className="-ml-2 flex items-center" onMouseLeave={() => setHoverRating(0)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      data-field={star === 1 ? 'rating' : undefined}
                      onClick={() => set('rating', star)}
                      onMouseEnter={() => setHoverRating(star)}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      aria-pressed={form.rating === star}
                      className="flex h-10 w-10 items-center justify-center rounded-lg transition-transform hover:scale-110"
                    >
                      <Star size={24} strokeWidth={1.5} aria-hidden="true" className={star <= (hoverRating || form.rating) ? 'fill-signal text-ink' : 'text-ink/25'} />
                    </button>
                  ))}
                </div>
                <FieldError id="review-rating-error" message={errors.rating} />
              </fieldset>

              <div>
                <label htmlFor="review-text" className="field-label">Your review</label>
                <textarea id="review-text" name="review" data-field="text" maxLength={REVIEW_TEXT_MAX} value={form.text} onChange={(e) => set('text', e.target.value)} placeholder="What did you like or dislike…" rows={4} aria-invalid={Boolean(errors.text)} aria-describedby={errors.text ? 'review-text-error' : undefined} className="field" />
                <FieldError id="review-text-error" message={errors.text} />
              </div>

              <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined} className="btn btn-primary btn-block">
                {isSubmitting ? 'Submitting…' : 'Submit Review'}
              </button>
              <p className="text-xs text-ink/55">Your name and review are shown publicly on this page.</p>
            </div>
          </form>
          ) : (
            <div className="card p-5 sm:p-6">
              <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">Write a Review</h3>
              {session ? (
                <p className="mt-2 text-sm text-ink/70">Staff accounts cannot write reviews. Sign in with a customer account.</p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-ink/70">Sign in to share your experience with this product.</p>
                  <Link data-signin href={`/auth/login?returnTo=${encodeURIComponent(`${router.asPath.split(/[?#]/)[0]}#reviews`)}`} className="btn btn-primary btn-block mt-4">
                    Sign In to Write a Review
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
