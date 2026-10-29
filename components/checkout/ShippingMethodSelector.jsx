// components/checkout/ShippingMethodSelector.jsx
import { Truck, PackageCheck, Bike } from 'lucide-react';

// NOTE (FR-017): Pathao is the only courier with a working rate/cascade API
// today (see /api/delivery/*). Steadfast and Own-Fleet are shown to reflect
// the required delivery-method choice, but are intentionally disabled —
// wiring a second courier or own-fleet coverage-area logic is Step 3 work.
// The architecture already supports adding a new provider through
// configuration alone once its API is wired up.
const SHIPPING_METHODS = [
  {
    id: 'pathao',
    label: 'Courier Delivery (Pathao)',
    description: 'Nationwide delivery, cost calculated by weight and distance.',
    icon: Truck,
    available: true,
  },
  {
    id: 'steadfast',
    label: 'Courier Delivery (Steadfast)',
    description: 'Alternate courier partner — coming soon.',
    icon: PackageCheck,
    available: false,
  },
  {
    id: 'own-fleet',
    label: 'Own-Fleet Delivery',
    description: 'Same-day delivery inside Dhaka — coming soon.',
    icon: Bike,
    available: false,
  },
];

export default function ShippingMethodSelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      {SHIPPING_METHODS.map((method) => {
        const Icon = method.icon;
        const isSelected = value === method.id;
        return (
          <label
            key={method.id}
            className={`flex items-center justify-between border p-4 transition ${
              !method.available
                ? 'cursor-not-allowed border-[#272930]/10 opacity-50'
                : isSelected
                  ? 'cursor-pointer border-[#272930] bg-[#F5F5F5]'
                  : 'cursor-pointer border-[#272930]/20 hover:border-[#272930]/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border ${isSelected ? 'border-[#272930]' : 'border-[#272930]/30'}`}>
                {isSelected && <div className="h-2 w-2 rounded-full bg-[#272930]" />}
              </div>
              <Icon size={20} strokeWidth={1.75} className="flex-shrink-0 text-black" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-black">{method.label}</span>
                  {!method.available && (
                    <span className="bg-[#272930] px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-white">
                      Coming Soon
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-black/60">{method.description}</p>
              </div>
            </div>
            <input
              type="radio"
              name="shippingMethod"
              value={method.id}
              checked={isSelected}
              disabled={!method.available}
              onChange={() => method.available && onChange(method.id)}
              className="sr-only"
            />
          </label>
        );
      })}
    </div>
  );
}
