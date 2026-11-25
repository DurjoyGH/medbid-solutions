// components/home/TrustBadges/TrustBadgesSection.jsx
import { Truck, CreditCard, RotateCcw, ShieldCheck } from 'lucide-react';

const ICONS = { Truck, CreditCard, RotateCcw, ShieldCheck };

export default function TrustBadgesSection({ data = [] }) {
  const trustBadges = data || [];
  if (!trustBadges.length) return null;

  return (
    <section aria-label="Why shop with us" className="bg-ink text-white">
      <ul className="container-page grid grid-cols-1 gap-px py-2 sm:grid-cols-2 lg:grid-cols-4">
        {trustBadges.map((badge, i) => {
          const Icon = ICONS[badge.icon] || ShieldCheck;
          return (
            <li key={badge.id || badge._id || `${badge.title}-${i}`} className="flex items-start gap-4 py-8 sm:px-4 lg:px-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-signal text-ink">
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-base font-bold tracking-tight">{badge.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-white/60">{badge.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
