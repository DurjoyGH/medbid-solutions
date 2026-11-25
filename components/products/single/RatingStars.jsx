// components/products/single/RatingStars.jsx
import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, size = 14, label }) {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={label || `Rated ${Number(rating).toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          strokeWidth={1.75}
          aria-hidden="true"
          className={value <= rounded ? 'fill-signal text-ink' : 'text-ink/20'}
        />
      ))}
    </div>
  );
}
