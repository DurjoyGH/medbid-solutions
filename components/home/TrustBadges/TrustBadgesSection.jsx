// components/home/TrustBadges/TrustBadgesSection.jsx
import { Truck, CreditCard, RotateCcw, ShieldCheck } from 'lucide-react';
import { trustBadges } from '@/data/home/trustBadgesData';

const ICONS = { Truck, CreditCard, RotateCcw, ShieldCheck };

export default function TrustBadgesSection() {
  return (
    <section className="bg-black px-6 py-14 lg:px-10 border-b-2 border-black">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {trustBadges.map((badge) => {
          const Icon = ICONS[badge.icon] || ShieldCheck;
          return (
            <div key={badge.id} className="flex flex-col items-start gap-3 border-l-2 border-[#FFD400] pl-4">
              <Icon size={24} strokeWidth={1.5} className="text-[#FFD400]" />
              <p className="font-['Archivo'] font-bold text-sm uppercase tracking-[0.05em] text-white">
                {badge.title}
              </p>
              <p className="text-xs leading-relaxed text-white/60">{badge.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
