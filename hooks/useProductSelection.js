import { useState } from 'react';

const MIN_QUANTITY = 1;

export default function useProductSelection(product) {
  const validColors = product?.colors?.filter(c => c && c.trim() !== '') || [];
  const hasColors = validColors.length > 0;
  
  const validSizes = product?.sizes?.filter(s => {
    const sizeName = typeof s === 'string' ? s : s.size;
    return sizeName && sizeName !== 'No Size';
  }) || [];
  const hasSizes = validSizes.length > 0;

  const [selectedColor, setSelectedColor] = useState(() => {
    if (validColors.length === 1) return validColors[0];
    return null;
  });
  const [selectedSize, setSelectedSize] = useState(() => {
    if (hasSizes && validSizes.length === 1) {
      const first = validSizes[0];
      return typeof first === 'string' ? first : first.size;
    }
    return null;
  });
  const [quantity, setQuantity] = useState(MIN_QUANTITY);

  const maxQuantity = product?.sizes?.find(s => (s.size === selectedSize || (!hasSizes && s.size === 'No Size')))?.quantity || 10;

  const increment = () => setQuantity((prev) => Math.min(prev + 1, maxQuantity));
  const decrement = () => setQuantity((prev) => Math.max(prev - 1, MIN_QUANTITY));

  const handleSizeSelect = (size) => {
    setSelectedSize(size);
    setQuantity(MIN_QUANTITY);
  };

  return {
    selectedColor,
    setSelectedColor,
    selectedSize,
    setSelectedSize: handleSizeSelect,
    quantity,
    setQuantity,
    increment,
    decrement,
    hasColors,
    hasSizes,
    validColors,
    validSizes,
  };
}
