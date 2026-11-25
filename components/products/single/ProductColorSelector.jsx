// components/products/single/ProductColorSelector.jsx
import ColorSelector from '@/components/products/ProductColorSelector';

export default function ProductColorSelector({ colors = [], selectedColor, onSelect }) {
  return <ColorSelector colors={colors} selectedColor={selectedColor} onSelect={onSelect} size="lg" />;
}
