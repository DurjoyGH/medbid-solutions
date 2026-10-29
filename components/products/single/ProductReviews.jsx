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
  return (
    <section className={embedded ? "w-full" : "border-t border-[#272930]/20 py-16"}>
      <div className={embedded ? "w-full" : "mx-auto max-w-3xl"}>
        {reviews.length === 0 ? (
          <div className="flex w-full flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-black/5 text-black/40">
              <MessageSquareOff size={22} strokeWidth={1.5} />
            </div>
            <p className="text-base font-semibold text-black">No reviews yet.</p>
            <p className="mt-1 text-sm text-black/50">Be the first to share your experience with this product.</p>
          </div>
        ) : (
          <div className="max-w-4xl">
            <h2 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black">Customer Reviews</h2>

            <div className="mt-4 flex items-center gap-4">
              <span className="font-mono text-3xl font-bold text-black">
                {summary.average.toFixed(1)}
              </span>
              <div>
                <RatingStars rating={summary.average} />
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.15em] text-black/60">
                  {summary.total} Reviews
                </p>
              </div>
            </div>

            <div className="mt-8">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} isAdmin={isAdmin} />
              ))}
            </div>
          </div>
        )}

        {session && (
          <form onSubmit={handleSubmit} className="mt-10 border border-[#272930]/25 p-6 max-w-2xl mx-auto">
            <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-black">Write a Review</h3>
            
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        size={20}
                        strokeWidth={1.5}
                        className={
                          star <= (hoverRating || form.rating)
                            ? "fill-[#FFD400] text-black"
                            : "text-black/30"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">Review</label>
                <textarea
                  value={form.text}
                  onChange={(e) => setForm({ ...form, text: e.target.value })}
                  placeholder="What did you like or dislike?"
                  rows="4"
                  className="w-full resize-none border border-[#272930]/30 focus:border-[#272930]/70 bg-transparent px-4 py-3 text-sm text-[#272930] focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#272930] px-8 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930] disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}