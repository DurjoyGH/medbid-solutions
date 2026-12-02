// components/products/ProductQuickView.jsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';
import useCart from '@/hooks/useCart';
import { actionError } from '@/utils/actionError';
import { allowCheckout } from '@/lib/client/checkoutAccess';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import ProductColorSelector from './ProductColorSelector';
import { discountPercent, formatPrice } from '@/utils/format';
import { toParagraph } from '@/utils/lines';

function summaryText(product) {
  let text = toParagraph(product.shortDescription);
  if (!text.trim() && product.description) {
    const desc = product.description;
    text = Array.isArray(desc) ? desc.filter(Boolean).join(' ') : desc || '';
  }
  return text.trim();
}

export default function ProductQuickView({ product, onClose }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  const validColors = product?.colors?.filter((c) => c && c.trim() !== '') || [];
  const hasColors = validColors.length > 0;
  const validSizes =
    product?.sizes?.filter((s) => {
      const sizeName = typeof s === 'string' ? s : s.size;
      return sizeName && sizeName !== 'No Size';
    }) || [];
  const hasSizes = validSizes.length > 0;

  useEffect(() => {
    if (!product) return;
    setSelectedColor(validColors.length === 1 ? validColors[0] : null);
    if (hasSizes) {
      const first = validSizes[0];
      setSelectedSize(typeof first === 'string' ? first : first.size);
    } else {
      setSelectedSize(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  if (!product) return null;

  const isDisabled = isAdding || isBuying;
  const text = summaryText(product);
  const off = discountPercent(product.price, product.salePrice);

  const validate = () => {
    if (hasSizes && !selectedSize) {
      toast.error('Please select a size.');
      return false;
    }
    if (hasColors && !selectedColor) {
      toast.error('Please select a color.');
      return false;
    }
    return true;
  };

  const add = () =>
    addItem({
      productId: product._id || product.id,
      product,
      quantity: 1,
      size: selectedSize || 'No Size',
      color: selectedColor || '',
    });

  const handleAddToCart = async () => {
    if (!validate()) return;
    setIsAdding(true);
    try {
      await add();
      toast.success(`${product.name} added to your bag.`);
      onClose();
    } catch (err) {
      toast.error(actionError(err, 'Failed to add to bag. Please try again.'));
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!validate()) return;
    setIsBuying(true);
    try {
      await add();
      onClose();
      allowCheckout();
      router.push('/checkout');
    } catch (err) {
      toast.error(actionError(err, 'Something went wrong. Please try again.'));
      setIsBuying(false);
    }
  };

  return (
    <Modal open={Boolean(product)} onClose={onClose} size="lg" padded={false} labelledBy="quick-view-title">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="relative aspect-square bg-mist md:aspect-auto md:min-h-[440px]">
          {product.images?.[0] ? (
            <Image src={product.images[0]} alt={product.name} fill sizes="(min-width: 768px) 384px, 100vw" className="object-contain p-8 mix-blend-multiply" />
          ) : null}
        </div>

        <div className="flex flex-col gap-5 p-6 sm:p-8">
          {/* Room on the right for the dialog's close button. */}
          <div className="md:pr-8">
            {product.brand ? <p className="text-sm font-medium text-ink/55">{product.brand?.name ?? product.brand}</p> : null}
            <h2 id="quick-view-title" className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">
              {product.name}
            </h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="price font-display text-2xl font-bold text-ink">{formatPrice(product.salePrice || product.price)}</span>
              {product.salePrice ? (
                <>
                  <span className="price text-sm text-ink/45 line-through">{formatPrice(product.price)}</span>
                  {off ? <span className="badge bg-signal text-ink">Save {off}%</span> : null}
                </>
              ) : null}
            </div>
          </div>

          {text ? <p className="line-clamp-4 text-sm leading-relaxed text-ink/70">{text}</p> : null}

          {hasColors && (
            <div>
              <p className="field-label">Color</p>
              <ProductColorSelector colors={validColors} selectedColor={selectedColor} onSelect={setSelectedColor} size="lg" />
            </div>
          )}

          {hasSizes && (
            <fieldset>
              <legend className="field-label">Size</legend>
              <div className="flex flex-wrap gap-2">
                {validSizes.map((item) => {
                  const sizeName = typeof item === 'string' ? item : item.size;
                  const isOut = typeof item === 'object' && item.quantity === 0;
                  if (!sizeName) return null;
                  const isActive = selectedSize != null && selectedSize.toLowerCase() === sizeName.toLowerCase();
                  return (
                    <button
                      key={sizeName}
                      type="button"
                      disabled={isOut}
                      aria-pressed={isActive}
                      onClick={() => !isOut && setSelectedSize(sizeName)}
                      className={`min-h-10 rounded-lg border px-3.5 text-sm font-medium transition-colors ${
                        isOut
                          ? 'cursor-not-allowed border-ink/10 text-ink/35 line-through'
                          : isActive
                            ? 'border-ink bg-ink text-white'
                            : 'border-ink/20 text-ink hover:border-ink'
                      }`}
                    >
                      {sizeName}
                      {isOut ? <span className="sr-only"> (Out of stock)</span> : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="mt-auto space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="signal" size="lg" onClick={handleBuyNow} disabled={isDisabled} loading={isBuying}>
                {isBuying ? 'Please wait…' : 'Buy Now'}
              </Button>
              <Button variant="primary" size="lg" onClick={handleAddToCart} disabled={isDisabled} loading={isAdding}>
                {isAdding ? 'Adding…' : 'Add to Bag'}
              </Button>
            </div>
            <Link
              href={`/products/${product.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-ochre"
            >
              View full details <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
