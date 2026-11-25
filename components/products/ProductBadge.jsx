// components/products/ProductBadge.jsx
const VARIANTS = {
  new: 'bg-signal text-ink',
  sale: 'bg-ink text-white',
  muted: 'bg-white text-ink/70 ring-1 ring-inset ring-ink/15',
  deal: 'bg-danger text-white',
};

export default function ProductBadge({ label, variant = 'sale', className = '' }) {
  return <span className={`badge ${VARIANTS[variant] || VARIANTS.sale} ${className}`}>{label}</span>;
}
