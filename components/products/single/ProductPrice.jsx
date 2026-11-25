// components/products/single/ProductPrice.jsx
import { discountPercent, formatPrice } from '@/utils/format';

export default function ProductPrice({ price, salePrice }) {
  const hasSale = Boolean(salePrice);
  const off = hasSale ? discountPercent(price, salePrice) : 0;

  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="price font-display text-[32px] font-extrabold leading-none tracking-tight text-ink sm:text-4xl">{formatPrice(hasSale ? salePrice : price)}</span>
      {hasSale ? (
        <>
          <span className="price text-base text-ink/45 line-through">{formatPrice(price)}</span>
          {off ? <span className="badge bg-signal text-ink">Save {off}%</span> : null}
        </>
      ) : null}
    </div>
  );
}
