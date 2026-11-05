// components/products/single/ProductInfo.jsx

import { Truck, ShieldCheck, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import ProductPrice from './ProductPrice';
import ProductColorSelector from './ProductColorSelector';
import ProductSizeSelector from './ProductSizeSelector';
import QuantitySelector from './QuantitySelector';
import AddToCartSection from './AddToCartSection';
import useProductSelection from '@/hooks/useProductSelection';
import { colors as colorOptions } from '@/data/products/colorsData';
import ProductBadge from '@/components/products/ProductBadge';

export default function ProductInfo({ product }) {
  const selection = useProductSelection(product);
  const colorLabel = colorOptions.find((option) => option.id === selection.selectedColor)?.label;

  const totalQuantity = product.sizes?.reduce((acc, s) => acc + (s.quantity || 0), 0) || 0;
  const isOutOfStock = totalQuantity === 0;

  const stockLabel = isOutOfStock
    ? 'Out of stock'
    : totalQuantity <= 15
      ? 'Low Stock — Order Soon'
      : 'In Stock';

  const rootCategoryName = product.rootCategory?.name ?? '';
  const typeName = product.category?.name ?? product.type ?? '';
  const brandName = product.brand?.name ?? product.brand ?? '';

  const tags = [brandName, rootCategoryName, typeName].filter(Boolean);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Product link copied to clipboard!');
    }
  };

  return (
    <div className="flex flex-col">
      <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] text-black/50">{brandName}</p>
      <h1 className="mt-1.5 sm:mt-2 font-['Archivo'] font-extrabold text-2xl sm:text-3xl md:text-4xl text-black leading-tight">
        {product.name}
      </h1>

      {(product.isNew || product.isBestSeller || isOutOfStock || product.status === 'Sold Out') && (
        <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center gap-2">
          {(isOutOfStock || product.status === 'Sold Out') && <ProductBadge label="Sold Out" variant="sale" />}
          {product.isNew && !(isOutOfStock || product.status === 'Sold Out') && <ProductBadge label="New Arrival" variant="new" />}
          {product.isBestSeller && !(isOutOfStock || product.status === 'Sold Out') && <ProductBadge label="Best Seller" variant="sale" />}
        </div>
      )}

      <div className="mt-3 sm:mt-4">
        <ProductPrice price={product.price} salePrice={product.salePrice} />
      </div>

      <p
        className={`mt-2 flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-[0.05em] ${
          isOutOfStock ? 'text-black/50' : 'text-[#8A6B00]'
        }`}
      >
        <span className={`inline-block h-2 w-2 rounded-full ${isOutOfStock ? 'bg-black/30' : 'bg-[#FFD400] border border-[#272930]/30'}`} />
        {stockLabel}
      </p>

      <div className="mt-4 sm:mt-5 text-xs sm:text-sm leading-relaxed text-black/70">
        {Array.isArray(product.shortDescription) ? (
          <div className="space-y-1.5">
            {product.shortDescription.map((line, i) => <p key={i}>{line}</p>)}
          </div>
        ) : (
          <p className="whitespace-pre-line">{product.shortDescription}</p>
        )}
      </div>

      {selection.hasColors && (
        <div className="mt-5 sm:mt-6">
          <p className="mb-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">
            Color {colorLabel && <span className="text-black">— {colorLabel}</span>}
          </p>
          <ProductColorSelector
            colors={selection.validColors}
            selectedColor={selection.selectedColor}
            onSelect={selection.setSelectedColor}
          />
        </div>
      )}

      {selection.hasSizes && (
        <div className="mt-5 sm:mt-6">
          <ProductSizeSelector
            sizes={selection.validSizes}
            selectedSize={selection.selectedSize}
            onSelect={selection.setSelectedSize}
          />
        </div>
      )}

      <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
        <QuantitySelector
          quantity={selection.quantity}
          onIncrement={selection.increment}
          onDecrement={selection.decrement}
        />
        <AddToCartSection product={product} selection={selection} />
      </div>

      <dl className="mt-6 sm:mt-8 space-y-2 border-t border-[#272930]/20 pt-5 sm:pt-6 font-mono text-xs sm:text-sm text-black/80">
        <div className="flex justify-between gap-4">
          <dt>SKU</dt>
          <dd className="text-right break-all">{product.sku}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Category</dt>
          <dd className="text-right">{rootCategoryName || '—'}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Product Type</dt>
          <dd className="text-right">{typeName || '—'}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Tags</dt>
          <dd className="text-right break-words">{tags.join(', ') || '—'}</dd>
        </div>
      </dl>

      <div className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3 border-t border-[#272930]/20 pt-5 sm:pt-6 text-xs sm:text-sm text-black/80">
        <p className="flex items-start gap-2">
          <Truck size={16} strokeWidth={1.75} className="shrink-0 mt-0.5" /> 
          <span>{product.estimatedDelivery}</span>
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck size={16} strokeWidth={1.75} className="shrink-0 mt-0.5" /> 
          <span>Secure checkout. Your information is protected.</span>
        </p>
        <p className="text-black/60">{product.shippingNotice}</p>
      </div>

      <div className="mt-5 sm:mt-6 flex flex-col gap-2 border-t border-[#272930]/20 pt-5 sm:pt-6">
        <p className="text-[10px] sm:text-[11px] text-black/50 font-mono uppercase tracking-[0.1em]">Love this product? Share it with friends.</p>
        <button
          onClick={handleShare}
          className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-black/70 transition hover:text-black w-fit"
        >
          <Share2 size={14} strokeWidth={1.75} /> Share this product
        </button>
      </div>
    </div>
  );
}