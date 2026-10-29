export default function ProductPrice({ price, salePrice }) {
  const hasSale = Boolean(salePrice);
  const discountPercent = hasSale ? Math.round(((price - salePrice) / price) * 100) : 0;

  return (
    <div className="flex flex-wrap items-center gap-3 font-mono">
      {hasSale ? (
        <>
          <span className="text-2xl font-bold text-black">৳{salePrice.toLocaleString()}</span>
          <span className="text-base text-black/40 line-through">
            ৳{price.toLocaleString()}
          </span>
          <span className="bg-[#FFD400] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#272930] border border-[#272930]/30">
            Save {discountPercent}%
          </span>
        </>
      ) : (
        <span className="text-2xl font-bold text-black">৳{price.toLocaleString()}</span>
      )}
    </div>
  );
}