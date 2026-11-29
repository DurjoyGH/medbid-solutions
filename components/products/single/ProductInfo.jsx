// components/products/single/ProductInfo.jsx
import { Truck, ShieldCheck, Share2, Info } from 'lucide-react';
import { toast } from 'sonner';
import ProductPrice from './ProductPrice';
import ProductColorSelector from './ProductColorSelector';
import ProductSizeSelector from './ProductSizeSelector';
import QuantitySelector from './QuantitySelector';
import AddToCartSection from './AddToCartSection';
import RatingStars from './RatingStars';
import useProductSelection from '@/hooks/useProductSelection';
import { colors as colorOptions } from '@/data/products/colorsData';
import ProductBadge from '@/components/products/ProductBadge';
import usePublicSettings from '@/hooks/usePublicSettings';
import { productDeliveryText } from '@/lib/orders/delivery';

function StockStatus({ isOutOfStock, totalQuantity }) {
  const threshold = usePublicSettings()?.lowStockThreshold ?? 15;
  const low = !isOutOfStock && totalQuantity <= threshold;
  const label = isOutOfStock ? 'Out of stock' : low ? 'Low Stock — Order Soon' : 'In Stock';
  return (
    <p className={`inline-flex items-center gap-2 text-sm font-semibold ${isOutOfStock ? 'text-ink/50' : low ? 'text-ochre' : 'text-success'}`}>
      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
        {!isOutOfStock ? <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-40 ${low ? 'bg-signal' : 'bg-success'}`} /> : null}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${isOutOfStock ? 'bg-ink/30' : low ? 'bg-signal ring-1 ring-ink/30' : 'bg-success'}`} />
      </span>
      {label}
    </p>
  );
}

export default function ProductInfo({ product }) {
  const deliveryText = productDeliveryText(product, usePublicSettings());
  const selection = useProductSelection(product);
  const colorLabel = colorOptions.find((option) => option.id === selection.selectedColor)?.label || selection.selectedColor;

  const totalQuantity = product.sizes?.reduce((acc, s) => acc + (s.quantity || 0), 0) || 0;
  const isOutOfStock = totalQuantity === 0;
  const isSoldOut = isOutOfStock || product.status === 'Sold Out';

  const rootCategoryName = product.rootCategory?.name ?? '';
  const typeName = product.category?.name ?? product.type ?? '';
  const brandName = product.brand?.name ?? product.brand ?? '';
  const tags = [brandName, rootCategoryName, typeName].filter(Boolean);
  const reviewCount = product.reviewCount || 0;

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success('Product link copied to clipboard!');
  };

  const specs = [
    ['SKU', product.sku],
    ['Category', rootCategoryName || '—'],
    ['Product Type', typeName || '—'],
    ['Tags', tags.join(', ') || '—'],
  ];

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {brandName ? <p className="text-sm font-semibold text-ink/60">{brandName}</p> : null}
        {(product.isNew || product.isBestSeller || isSoldOut) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {isSoldOut && <ProductBadge label="Sold Out" variant="muted" />}
            {product.isNew && !isSoldOut && <ProductBadge label="New Arrival" variant="new" />}
            {product.isBestSeller && !isSoldOut && <ProductBadge label="Best Seller" variant="sale" />}
          </div>
        )}
      </div>

      <h1 className="mt-2 font-display text-[28px] font-extrabold leading-[1.08] tracking-tight text-ink sm:text-[34px] xl:text-[40px]">{product.name}</h1>

      {reviewCount > 0 ? (
        <a href="#reviews" className="mt-3 inline-flex w-fit items-center gap-2 rounded-md text-sm text-ink/70 hover:text-ink">
          <RatingStars rating={product.averageRating || 0} />
          <span className="tabular font-semibold text-ink">{Number(product.averageRating || 0).toFixed(1)}</span>
          <span className="underline underline-offset-4">
            {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
          </span>
        </a>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 border-y border-ink/10 py-5">
        <ProductPrice price={product.price} salePrice={product.salePrice} />
        <StockStatus isOutOfStock={isOutOfStock} totalQuantity={totalQuantity} />
      </div>

      {product.shortDescription && (Array.isArray(product.shortDescription) ? product.shortDescription.length > 0 : true) ? (
        <div className="mt-5 text-[15px] leading-relaxed text-ink/75">
          {Array.isArray(product.shortDescription) ? (
            <ul className="space-y-1.5">
              {product.shortDescription.map((line, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-signal ring-1 ring-ink/40" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="whitespace-pre-line">{product.shortDescription}</p>
          )}
        </div>
      ) : null}

      {selection.hasColors && (
        <div className="mt-6">
          <p className="mb-2.5 text-sm font-semibold text-ink">
            Color{colorLabel ? <span className="ml-1.5 font-normal text-ink/60">— {colorLabel}</span> : null}
          </p>
          <ProductColorSelector colors={selection.validColors} selectedColor={selection.selectedColor} onSelect={selection.setSelectedColor} />
        </div>
      )}

      {selection.hasSizes && (
        <div className="mt-6">
          <ProductSizeSelector sizes={selection.validSizes} selectedSize={selection.selectedSize} onSelect={selection.setSelectedSize} />
        </div>
      )}

      <div className="mt-7 flex flex-col gap-2.5 xl:flex-row xl:items-center">
        <QuantitySelector quantity={selection.quantity} onIncrement={selection.increment} onDecrement={selection.decrement} />
        <AddToCartSection product={product} selection={selection} />
      </div>

      <ul className="mt-6 space-y-3 rounded-xl bg-mist p-4 text-sm text-ink/80 sm:p-5">
        {deliveryText ? (
          <li className="flex items-start gap-3">
            <Truck size={18} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-ink" />
            <span>{deliveryText}</span>
          </li>
        ) : null}
        <li className="flex items-start gap-3">
          <ShieldCheck size={18} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-ink" />
          <span>Secure checkout. Your information is protected.</span>
        </li>
        {product.shippingNotice ? (
          <li className="flex items-start gap-3 text-ink/60">
            <Info size={18} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>{product.shippingNotice}</span>
          </li>
        ) : null}
      </ul>

      <dl className="mt-6 divide-y divide-ink/10 text-sm">
        {specs.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-6 py-2.5">
            <dt className="shrink-0 text-ink/55">{term}</dt>
            <dd className={`min-w-0 break-words text-right font-medium text-ink ${term === 'SKU' ? 'font-mono text-[13px]' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
        <p className="text-sm text-ink/55">Love this product? Share it with friends.</p>
        <button type="button" onClick={handleShare} className="btn btn-outline btn-sm">
          <Share2 size={15} aria-hidden="true" /> Share this product
        </button>
      </div>
    </div>
  );
}
