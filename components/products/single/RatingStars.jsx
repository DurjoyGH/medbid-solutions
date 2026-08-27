import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, size = 14 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          strokeWidth={1.75}
          className={`rating-star ${value <= Math.round(rating) ? 'text-black' : 'text-black/20'}`}
          fill={value <= Math.round(rating) ? '#FFD400' : 'none'}
        />
      ))}
    </div>
  );
}