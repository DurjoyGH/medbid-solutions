// components/account/InvoiceDocument.jsx
// Printable invoice body shared by the account InvoiceModal and the
// /invoice/[id] page that the browser prints or saves as a PDF.
import Logo from '@/components/ui/Logo';
import { brand } from '@/constants/brand';
import { formatDateTime, formatPrice, formatStatus } from '@/utils/format';
import { formatAddress, variantLabel } from '@/utils/variant';

export default function InvoiceDocument({ order, generatedAt }) {
  const shipping = order.shippingAddressSnapshot || {};
  const billing = order.billingAddressSnapshot;
  // Billing usually repeats the delivery address; only print it when it differs.
  // Only the parts billing has are compared: older orders stored fewer of them.
  const billingDiffers = Boolean(billing?.address) && ['fullName', 'address', 'area', 'zone', 'city'].some((part) => billing[part] && billing[part] !== shipping[part]);

  const details = [
    ['Order placed', formatDateTime(order.placedAt || order.createdAt)],
    ['Invoice generated', formatDateTime(generatedAt)],
    ['Payment method', order.paymentMethod || 'Cash on Delivery'],
    ['Status', formatStatus(order.status)],
  ];

  return (
    <div className="text-ink">
      <div className="flex flex-col items-start justify-between gap-6 border-b-2 border-ink pb-7 sm:flex-row">
        <div>
          {/* Loaded at once: a lazy image can be missing from a printout. */}
          <Logo priority />
          <p className="mt-3 max-w-[260px] text-xs leading-relaxed text-ink/55">{brand.tagline}</p>
        </div>
        <div className="sm:text-right">
          <p className="heading-display text-4xl">Invoice</p>
          <p className="mt-2 font-mono text-sm font-bold">#{order.orderId}</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div className="space-y-5">
          <div>
            <h3 className="mb-2 text-xs font-semibold text-ink/50">{billingDiffers ? 'Delivered To' : 'Billed & Delivered To'}</h3>
            <p className="text-base font-bold">{shipping.fullName || order.guestName}</p>
            <p className="mt-1 text-sm text-ink/70">{formatAddress(shipping)}</p>
            <p className="mt-2 text-sm text-ink/70">Phone: {shipping.phone || order.guestPhone}</p>
            {shipping.altPhone ? <p className="text-sm text-ink/70">Alt. phone: {shipping.altPhone}</p> : null}
            {shipping.email ? <p className="break-all text-sm text-ink/70">Email: {shipping.email}</p> : null}
          </div>
          {billingDiffers ? (
            <div>
              <h3 className="mb-2 text-xs font-semibold text-ink/50">Billed To</h3>
              <p className="text-sm font-bold">{billing.fullName}</p>
              <p className="mt-1 text-sm text-ink/70">{formatAddress(billing)}</p>
              {billing.phone ? <p className="text-sm text-ink/70">Phone: {billing.phone}</p> : null}
            </div>
          ) : null}
        </div>

        <table className="h-fit w-full border border-ink/15 text-[13px]">
          <caption className="sr-only">Order details</caption>
          <tbody>
            {details.map(([label, value]) => (
              <tr key={label} className="border-b border-ink/10 last:border-0">
                <th scope="row" className="bg-mist px-3 py-2 text-left font-semibold text-ink/60">{label}</th>
                <td className="px-3 py-2 font-semibold">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <table className="mt-10 w-full text-sm">
        <thead>
          <tr className="border-b border-ink/15 text-left text-xs font-semibold text-ink/55">
            <th scope="col" className="pb-2.5 pr-3 font-semibold">Product</th>
            <th scope="col" className="hidden pb-2.5 pr-3 font-semibold sm:table-cell">Type</th>
            <th scope="col" className="hidden pb-2.5 pr-3 font-semibold sm:table-cell">Category</th>
            <th scope="col" className="pb-2.5 text-center font-semibold">Qty</th>
            <th scope="col" className="pb-2.5 pl-3 text-right font-semibold">Price</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, i) => {
            const variant = variantLabel(item);
            const unit = item.salePrice ?? item.price;
            return (
              <tr key={item._id || item.id || i} className="border-b border-ink/10 align-top">
                <td className="py-3.5 pr-3">
                  <p className="font-semibold">{item.name}</p>
                  {variant ? <p className="text-xs text-ink/55">{variant}</p> : null}
                  {item.quantity > 1 ? <p className="price text-xs text-ink/55">{formatPrice(unit)} each</p> : null}
                  <p className="text-xs text-ink/55 sm:hidden">{[item.productType, item.categoryName].filter(Boolean).join(' · ')}</p>
                </td>
                <td className="hidden py-3.5 pr-3 text-[13px] text-ink/70 sm:table-cell">{item.productType || '—'}</td>
                <td className="hidden py-3.5 pr-3 text-[13px] text-ink/70 sm:table-cell">{item.categoryName || '—'}</td>
                <td className="tabular py-3.5 text-center">{item.quantity}</td>
                <td className="price py-3.5 pl-3 text-right font-medium">{formatPrice(unit * item.quantity)}</td>
              </tr>
            );
          })}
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
