// components/products/single/ProductInfo.jsx — everything needed to decide and
// buy, kept short enough to sit beside the photo.
import { Share2, Star } from 'lucide-react';
import { toast } from 'sonner';
import ProductPrice from './ProductPrice';
import ProductColorSelector from './ProductColorSelector';
import ProductSizeSelector from './ProductSizeSelector';
import QuantitySelector from './QuantitySelector';
import AddToCartSection from './AddToCartSection';
import RatingStars from './RatingStars';
import ShortDescription from './ShortDescription';
import DeliveryPanel from './DeliveryPanel';
import useProductSelection from '@/hooks/useProductSelection';
import { colors as colorOptions } from '@/data/products/colorsData';
import ProductBadge from '@/components/products/ProductBadge';
import usePublicSettings from '@/hooks/usePublicSettings';

function StockStatus({ isOutOfStock, totalQuantity }) {
  const threshold = usePublicSettings()?.lowStockThreshold ?? 15;
  const low = !isOutOfStock && totalQuantity <= threshold;
  const label = isOutOfStock ? 'Out of stock' : low ? 'Low stock, order soon' : 'In stock';
  return (
    <p className={`inline-flex items-center gap-2 text-sm font-semibold ${isOutOfStock ? 'text-ink/50' : low ? 'text-ochre' : 'text-success'}`}>
      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${isOutOfStock ? 'bg-ink/30' : low ? 'bg-signal ring-1 ring-ink/30' : 'bg-success'}`} />
      {label}
    </p>
  );
}

const textLink = 'rounded-sm underline underline-offset-4 hover:text-ink';

export default function ProductInfo({ product }) {
  const selection = useProductSelection(product);
  const colorLabel = colorOptions.find((option) => option.id === selection.selectedColor)?.label || selection.selectedColor;

  const totalQuantity = product.sizes?.reduce((acc, s) => acc + (s.quantity || 0), 0) || 0;
  const isOutOfStock = totalQuantity === 0;
  const isSoldOut = isOutOfStock || product.status === 'Sold Out';

  const brandName = product.brand?.name ?? product.brand ?? '';
  const reviewCount = product.reviewCount || 0;
  const facts = [
    ['SKU', product.sku],
    ['Category', product.rootCategory?.name],
    ['Type', product.category?.name ?? product.type],
  ].filter(([, value]) => value);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Product link copied.');
    } catch {
      toast.error('Could not copy the link. Copy it from the address bar.');
    }
  };

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
          {brandName ? <p className="text-sm font-semibold text-ink/60" translate="no">{brandName}</p> : null}
          {isSoldOut && <ProductBadge label="Sold Out" variant="muted" />}
          {product.isNew && !isSoldOut && <ProductBadge label="New Arrival" variant="new" />}
          {product.isBestSeller && !isSoldOut && <ProductBadge label="Best Seller" variant="sale" />}
        </div>
        <button type="button" onClick={handleShare} aria-label="Copy product link" title="Copy product link" className="-my-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-mist hover:text-ink">
          <Share2 size={17} aria-hidden="true" />
        </button>
      </div>

      <h1 className="mt-1 break-words font-display text-[26px] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-[30px] xl:text-[34px]">{product.name}</h1>

      <div className="mt-2 text-sm text-ink/60">
        {reviewCount > 0 ? (
          <a href="#reviews" className="inline-flex items-center gap-2 rounded-md hover:text-ink">
            <RatingStars rating={product.averageRating || 0} />
            <span className="tabular font-semibold text-ink">{Number(product.averageRating || 0).toFixed(1)}</span>
            <span className="underline underline-offset-4">{reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <Star size={15} strokeWidth={1.75} aria-hidden="true" className="text-ink/35" />
            No reviews yet <span aria-hidden="true">–</span>{' '}
            <a href="#reviews" className={`font-semibold text-ink ${textLink}`}>Be first!</a>
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-y border-ink/10 py-3.5">
        <ProductPrice price={product.price} salePrice={product.salePrice} />
        <StockStatus isOutOfStock={isOutOfStock} totalQuantity={totalQuantity} />
      </div>

      <div className="mt-4 empty:hidden">
        <ShortDescription value={product.shortDescription} />
      </div>

      {selection.hasColors && (
        <div className="mt-4" data-option="color">
          <p className="mb-2 text-sm font-semibold text-ink">
            Color{colorLabel ? <span className="ml-1.5 font-normal text-ink/60">{colorLabel}</span> : null}
          </p>
          <ProductColorSelector colors={selection.validColors} selectedColor={selection.selectedColor} onSelect={selection.setSelectedColor} />
        </div>
      )}

      {selection.hasSizes && (
        <div className="mt-4" data-option="size">
          <ProductSizeSelector sizes={selection.validSizes} selectedSize={selection.selectedSize} onSelect={selection.setSelectedSize} />
        </div>
      )}

      {/* Quantity and buttons share a row where there is room, and stack where not. */}
      <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 sm:flex sm:flex-wrap">
        <QuantitySelector quantity={selection.quantity} onIncrement={selection.increment} onDecrement={selection.decrement} />
        <div className="contents sm:flex sm:min-w-[17rem] sm:flex-1">
          <AddToCartSection product={product} selection={selection} />
        </div>
      </div>

      <div className="mt-5">
        <DeliveryPanel product={product} />
      </div>

      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1 text-[13px]">
        {facts.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-ink/55">{term}</dt>
            <dd className={`break-words font-medium text-ink ${term === 'SKU' ? 'font-mono text-xs leading-5' : ''}`} translate={term === 'SKU' ? 'no' : undefined}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
