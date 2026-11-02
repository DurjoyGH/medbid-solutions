// components/products/ProductQuickView.jsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import useCart from '@/hooks/useCart';
import ProductColorSelector from './ProductColorSelector';

export default function ProductQuickView({ product, onClose }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

  const validColors = product?.colors?.filter(c => c && c.trim() !== '') || [];
  const hasColors = validColors.length > 0;
  
  const validSizes = product?.sizes?.filter(s => {
    const sizeName = typeof s === 'string' ? s : s.size;
    return sizeName && sizeName !== 'No Size';
  }) || [];
  const hasSizes = validSizes.length > 0;

  useEffect(() => {
    if (product) {
      setSelectedColor(validColors.length === 1 ? validColors[0] : null);
      if (hasSizes) {
        const first = validSizes[0];
        setSelectedSize(typeof first === 'string' ? first : first.size);
      } else {
        setSelectedSize(null);
      }
    }
  }, [product]);
  const [isAdding, setIsAdding] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const isDisabled = isAdding || isBuying;

  /* Shared validation */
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

  /* Add to Bag */
  const handleAddToCart = async () => {
    if (!validate()) return;
    setIsAdding(true);
    try {
      await addItem({
        productId: product._id || product.id,
        product,
        quantity: 1,
        size: selectedSize || 'No Size',
        color: selectedColor || '',
      });
      toast.success(`${product.name} added to your bag.`);
      onClose();
    } catch (error) {
      toast.error('Failed to add to bag. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  /* Buy Now — add to cart, close modal, and redirect to checkout */
  const handleBuyNow = async () => {
    if (!validate()) return;
    setIsBuying(true);
    try {
      await addItem({
        productId: product._id || product.id,
        product,
        quantity: 1,
        size: selectedSize || 'No Size',
        color: selectedColor || '',
      });
      onClose();
      router.push('/checkout');
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
      setIsBuying(false);
    }
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-4 py-10"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={(event) => event.stopPropagation()}
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden border border-[#272930]/30 shadow-2xl bg-white md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-10 text-black hover:text-[#B58900]"
            >
              <X size={20} strokeWidth={1.75} />
            </button>

            <div className="relative h-72 w-full md:h-full bg-white">
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                sizes="50vw"
                className="object-contain"
              />
            </div>

            <div className="flex flex-col gap-4 p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-black/50">
                {product.brand?.name ?? product.brand ?? ''}
              </p>
              <h3 className="font-['Archivo'] font-extrabold text-2xl text-black">{product.name}</h3>

              <div className="flex items-center gap-2 text-sm font-mono">
                {product.salePrice ? (
                  <>
                    <span className="text-black/40 line-through">
                      ৳{product.price.toLocaleString()}
                    </span>
                    <span className="font-bold text-black">৳{product.salePrice.toLocaleString()}</span>
                  </>
                ) : (
                  <span className="font-bold text-black">৳{product.price.toLocaleString()}</span>
                )}
              </div>

              <div className="text-sm leading-relaxed text-black/70">
                {(() => {
                  const sd = product.shortDescription;
                  let text = Array.isArray(sd) ? sd.filter(Boolean).join(' ') : (sd || '');
                  if (!text.trim() && product.description) {
                    const desc = product.description;
                    text = Array.isArray(desc) ? desc.filter(Boolean).join(' ') : (desc || '');
                  }
                  if (!text.trim()) return null;
                  return <p>{text}</p>;
                })()}
              </div>

              {hasColors && (
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-black/60">Color</p>
                  <ProductColorSelector
                    colors={validColors}
                    selectedColor={selectedColor}
                    onSelect={setSelectedColor}
                    size="lg"
                  />
                </div>
              )}

              {hasSizes && (
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-black/60">Size</p>
                  <div className="flex flex-wrap gap-2">
                    {validSizes.map((item) => {
                      const sizeName = typeof item === 'string' ? item : item.size;
                      const isOut = typeof item === 'object' && item.quantity === 0;

                      if (!sizeName) return null;

                      const isActive =
                        selectedSize != null &&
                        selectedSize.toLowerCase() === sizeName.toLowerCase();

                      return (
                        <button
                          key={sizeName}
                          type="button"
                          disabled={isOut}
                          onClick={() => !isOut && setSelectedSize(sizeName)}
                          className={`border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition ${
                            isOut ? 'border-[#272930]/10 text-[#272930]/30 cursor-not-allowed bg-transparent' :
                            isActive
                              ? 'border-[#272930] bg-[#272930] text-[#FFD400]'
                              : 'border-[#272930]/30 text-[#272930] hover:border-[#272930]'
                          }`}
                        >
                          <span className="uppercase">{sizeName}</span> {isOut && <span className="normal-case tracking-normal">(Out of stock)</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Buy Now + Add to Bag side by side */}
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isDisabled}
                  className="flex-1 bg-[#FFD400] py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930] transition hover:bg-[#e6be00] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isBuying ? 'Please wait…' : 'Buy Now'}
                </button>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isDisabled}
                  className="flex-1 border border-[#272930] bg-[#272930] py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-transparent hover:text-[#272930] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isAdding ? 'Adding…' : 'Add to Bag'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}