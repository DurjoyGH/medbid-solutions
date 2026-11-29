// components/products/single/DeliveryPanel.jsx — what delivery costs and takes in
// each area, from admin Settings, then the store's short promises.
import { Truck, ShieldCheck, Info } from 'lucide-react';
import usePublicSettings from '@/hooks/usePublicSettings';
import { DELIVERY_AREAS, deliveryOption, ownDeliveryText } from '@/lib/orders/delivery';
import { formatPrice } from '@/utils/format';

// The icon sits in a box exactly one text line high, so it lines up with the
// first line however long the text is.
function Note({ icon: Icon, children }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
        <Icon size={17} strokeWidth={1.75} />
      </span>
      <span className="min-w-0 break-words leading-5">{children}</span>
    </li>
  );
}

export default function DeliveryPanel({ product }) {
  const settings = usePublicSettings();
  const own = ownDeliveryText(product);

  return (
    <section aria-label="Delivery" className="overflow-hidden rounded-xl border border-ink/10 text-[13px] text-ink/75">
      {own ? null : (
        <table className="w-full text-left">
          <caption className="sr-only">Delivery charge and time by area</caption>
          <thead className="border-b border-ink/10 text-ink">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                <span className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true"><Truck size={17} strokeWidth={1.75} /></span>
                  Delivery
                </span>
              </th>
              <th scope="col" className="px-2 py-2.5 text-right font-medium text-ink/55">Charge</th>
              <th scope="col" className="whitespace-nowrap py-2.5 pl-2 pr-4 text-right font-medium text-ink/55">Business days</th>
            </tr>
          </thead>
          <tbody className="align-baseline [&_tr:first-child>*]:pt-2.5 [&_tr:last-child>*]:pb-2.5">
            {DELIVERY_AREAS.map((area) => {
              const option = deliveryOption(area.key, settings);
              return (
                <tr key={area.key}>
                  <th scope="row" className="py-1 pl-4 pr-2 font-normal sm:pl-12">{area.shortLabel}</th>
                  <td className="price px-2 py-1 text-right font-semibold text-ink">{option ? formatPrice(option.fee) : '…'}</td>
                  <td className="tabular py-1 pl-2 pr-4 text-right">{option ? option.days : '…'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {!own && settings?.freeShippingThreshold > 0 ? (
        <p className="px-4 pb-2.5 font-semibold text-success sm:pl-12">Free delivery on orders of {formatPrice(settings.freeShippingThreshold)} or more</p>
      ) : null}

      <ul className={`space-y-2.5 bg-mist px-4 py-3 ${own ? '' : 'border-t border-ink/10'}`}>
        {own ? <Note icon={Truck}>{own}</Note> : null}
        <Note icon={ShieldCheck}>Secure checkout. Your information is protected.</Note>
        {product.shippingNotice ? <Note icon={Info}>{product.shippingNotice}</Note> : null}
      </ul>
    </section>
  );
}
