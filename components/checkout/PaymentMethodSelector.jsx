// components/checkout/PaymentMethodSelector.jsx
import { Banknote, Smartphone, CreditCard, ShieldCheck } from 'lucide-react';

// NOTE (FR-013): All six methods are selectable and saved on the order
// (Order.paymentMethod is a free-text field, so this works against the real
// backend for authenticated checkout today). Actual gateway redirect and
// webhook verification (SSLCommerz/bKash/Nagad/Rocket signatures) are Step 3
// (Backend) work — selecting a non-COD method here doesn't yet redirect
// anywhere, it's flagged to the user below.
const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay when you receive your order.', icon: Banknote, badge: 'Popular' },
  { id: 'bkash', label: 'bKash', description: 'Pay via bKash mobile wallet.', icon: Smartphone },
  { id: 'nagad', label: 'Nagad', description: 'Pay via Nagad mobile wallet.', icon: Smartphone },
  { id: 'rocket', label: 'Rocket', description: 'Pay via Rocket mobile wallet.', icon: Smartphone },
  { id: 'card', label: 'Credit / Debit Card', description: 'Visa, Mastercard or American Express.', icon: CreditCard },
  { id: 'sslcommerz', label: 'SSLCommerz', description: 'Secure gateway — cards, wallets & more.', icon: ShieldCheck },
];

export default function PaymentMethodSelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      {PAYMENT_METHODS.map((method) => {
        const Icon = method.icon;
        const isSelected = value === method.id;
        return (
          <label
            key={method.id}
            className={`flex cursor-pointer items-center justify-between border p-4 transition ${
              isSelected ? 'border-[#272930] bg-[#F5F5F5]' : 'border-[#272930]/20 hover:border-[#272930]/40'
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
                  {method.badge && (
                    <span className="bg-[#FFD400] px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-[#272930] border border-[#272930]/30">
                      {method.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-black/60">{method.description}</p>
              </div>
            </div>
            <input
              type="radio"
              name="paymentMethod"
              value={method.id}
              checked={isSelected}
              onChange={() => onChange(method.id)}
              className="sr-only"
            />
          </label>
        );
      })}

      {value !== 'cod' && (
        <p className="border border-[#272930]/15 bg-[#F5F5F5] p-3 text-[11px] leading-relaxed text-black/60">
          You&apos;ll be redirected to complete payment securely after confirming your order.
        </p>
      )}
    </div>
  );
}
