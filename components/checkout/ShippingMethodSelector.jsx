import OptionCard from './OptionCard';
// components/checkout/ShippingMethodSelector.jsx
import { Truck } from 'lucide-react'; // PackageCheck, Bike

// NOTE (FR-017): Pathao is the only courier with a working rate/cascade API
// today (see /api/delivery/*). Steadfast and Own-Fleet are commented out
// below until they work (wiring a second courier or own-fleet coverage-area
// logic is Step 3 work).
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
  // Hidden for now — restore these (and the PackageCheck, Bike icon imports) when ready.
  // {
  //   id: 'steadfast',
  //   label: 'Courier Delivery (Steadfast)',
  //   description: 'Alternate courier partner — coming soon.',
  //   icon: PackageCheck,
  //   available: false,
  // },
  // {
  //   id: 'own-fleet',
  //   label: 'Own-Fleet Delivery',
  //   description: 'Same-day delivery inside Dhaka — coming soon.',
  //   icon: Bike,
  //   available: false,
  // },
];

export default function ShippingMethodSelector({ value, onChange }) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="sr-only">Shipping Method</legend>
      {SHIPPING_METHODS.map((method) => (
        <OptionCard
          key={method.id}
          name="shippingMethod"
          value={method.id}
          checked={value === method.id}
          disabled={!method.available}
          onChange={() => method.available && onChange(method.id)}
          icon={method.icon}
          label={method.label}
          description={method.description}
          badge={!method.available ? <span className="badge bg-ink/10 text-ink/70">Coming Soon</span> : null}
        />
      ))}
    </fieldset>
  );
}
