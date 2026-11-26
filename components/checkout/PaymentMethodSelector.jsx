import OptionCard from './OptionCard';
// components/checkout/PaymentMethodSelector.jsx
import { Banknote } from 'lucide-react'; // Smartphone, CreditCard, ShieldCheck

// NOTE (FR-013): Only COD is shown for now. Any method listed is saved on the order
// (Order.paymentMethod is a free-text field, so this works against the real
// backend for authenticated checkout today). Actual gateway redirect and
// webhook verification (SSLCommerz/bKash/Nagad/Rocket signatures) are Step 3
// (Backend) work — selecting a non-COD method here doesn't yet redirect
// anywhere, it's flagged to the user below.
const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay when you receive your order.', icon: Banknote, badge: 'Popular' },
  // Hidden for now — restore these (and the icon imports) when the gateways are wired up.
  // { id: 'bkash', label: 'bKash', description: 'Pay via bKash mobile wallet.', icon: Smartphone },
  // { id: 'nagad', label: 'Nagad', description: 'Pay via Nagad mobile wallet.', icon: Smartphone },
  // { id: 'rocket', label: 'Rocket', description: 'Pay via Rocket mobile wallet.', icon: Smartphone },
  // { id: 'card', label: 'Credit / Debit Card', description: 'Visa, Mastercard or American Express.', icon: CreditCard },
  // { id: 'sslcommerz', label: 'SSLCommerz', description: 'Secure gateway — cards, wallets & more.', icon: ShieldCheck },
];

export default function PaymentMethodSelector({ value, onChange }) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="sr-only">Payment Method</legend>
      {PAYMENT_METHODS.map((method) => (
        <OptionCard
          key={method.id}
          name="paymentMethod"
          value={method.id}
          checked={value === method.id}
          onChange={() => onChange(method.id)}
          icon={method.icon}
          label={method.label}
          description={method.description}
          badge={method.badge ? <span className="badge bg-signal text-ink">{method.badge}</span> : null}
        />
      ))}
      {value !== 'cod' && (
        <p className="rounded-lg bg-mist p-3 text-[13px] leading-relaxed text-ink/65" role="status">
          You&apos;ll be redirected to complete payment securely after confirming your order.
        </p>
      )}
    </fieldset>
  );
}
