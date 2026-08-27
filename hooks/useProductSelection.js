import { useState } from 'react';

const MIN_QUANTITY = 1;

export default function useProductSelection(product) {
  const [selectedColor, setSelectedColor] = useState(() => {
    if (product?.colors?.length === 1) return product.colors[0];
    return null;
  });
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(MIN_QUANTITY);

  const maxQuantity = product?.sizes?.find(s => s.size === selectedSize)?.quantity || 10;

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
  };
}
