// components/account/InvoiceDocument.jsx
// Printable invoice body shared by the account InvoiceModal and the
// server-rendered /invoice/[id] page (used for PDF generation).
import Logo from '@/components/ui/Logo';
import { brand } from '@/constants/brand';
import { formatPrice } from '@/utils/format';

const longDate = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export default function InvoiceDocument({ order }) {
  const address = order.shippingAddressSnapshot || {};
  return (
    <div className="text-ink">
      <div className="flex flex-col items-start justify-between gap-6 border-b-2 border-ink pb-7 sm:flex-row">
        <div>
          <Logo />
          <p className="mt-3 max-w-[260px] text-xs leading-relaxed text-ink/55">{brand.tagline}</p>
        </div>
        <div className="sm:text-right">
          <p className="heading-display text-4xl">Invoice</p>
          <p className="mt-2 font-mono text-sm font-bold">#{order.orderId}</p>
          <p className="text-[13px] text-ink/55">{longDate.format(new Date(order.createdAt))}</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-xs font-semibold text-ink/50">Billed To</h3>
          <p className="text-base font-bold">{address.fullName || order.guestName}</p>
          <p className="mt-1 text-sm text-ink/70">{address.address}</p>
          <p className="text-sm text-ink/70">{address.city}</p>
          <p className="mt-2 text-sm text-ink/70">Phone: {address.phone || order.guestPhone}</p>
        </div>
        <div className="sm:text-right">
          <h3 className="mb-2 text-xs font-semibold text-ink/50">Payment Method</h3>
          <p className="text-sm font-bold">{order.paymentMethod || 'Cash on Delivery'}</p>
          <h3 className="mb-2 mt-4 text-xs font-semibold text-ink/50">Status</h3>
          <p className="text-sm font-bold">{order.status}</p>
        </div>
      </div>

      <table className="mt-10 w-full text-sm">
        <thead>
          <tr className="border-b border-ink/15 text-left text-xs font-semibold text-ink/55">
            <th scope="col" className="pb-2.5 font-semibold">Product</th>
            <th scope="col" className="pb-2.5 text-center font-semibold">Qty</th>
            <th scope="col" className="pb-2.5 text-right font-semibold">Price</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, i) => (
            <tr key={item._id || item.id || i} className="border-b border-ink/10">
              <td className="py-3.5 pr-3">
                <p className="font-semibold">{item.name}</p>
                <p className="text-xs text-ink/55">{item.colorLabel ? `${item.colorLabel} · ${item.sizeLabel}` : item.sizeLabel}</p>
              </td>
              <td className="tabular py-3.5 text-center">{item.quantity}</td>
              <td className="price py-3.5 text-right font-medium">{formatPrice((item.salePrice ?? item.price) * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-7 flex justify-end">
        <dl className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">Subtotal</dt>
            <dd className="price">{formatPrice(order.subtotal || order.total)}</dd>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-success">
              <dt>Discount {order.couponCode ? `(${order.couponCode})` : ''}</dt>
              <dd className="price">−{formatPrice(order.discountTotal)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink/60">Shipping</dt>
            <dd className="price">{formatPrice(order.shippingCost || 0)}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t-2 border-ink pt-3">
            <dt className="font-display text-lg font-extrabold">Total</dt>
            <dd className="price font-display text-xl font-extrabold">{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>

      <p className="mt-14 text-center text-xs text-ink/45">Thank you for shopping with MedBid Solutions</p>
    </div>
  );
}
