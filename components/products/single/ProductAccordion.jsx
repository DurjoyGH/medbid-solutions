import ProductAccordionItem from './ProductAccordionItem';

export default function ProductAccordion({ product }) {
  return (
    <div id="size-guide" className="mt-16 border-t-2 border-black">
      <ProductAccordionItem title="Product Details" defaultOpen>
        <p>{product.description}</p>
        {product.specifications?.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {product.specifications.map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>
        )}
      </ProductAccordionItem>

      <ProductAccordionItem title="Delivery & Returns">
        <p>{product.estimatedDelivery}. {product.shippingNotice}</p>
        <p className="mt-2">
          {product.returnPolicy}
        </p>
      </ProductAccordionItem>

      <ProductAccordionItem title="Care Instructions">
        <ul className="list-disc space-y-1 pl-5">
          {(product.care ?? []).map((instruction) => (
            <li key={instruction}>{instruction}</li>
          ))}
        </ul>
      </ProductAccordionItem>

      <ProductAccordionItem title="Materials">
        <p>{product.materials}</p>
      </ProductAccordionItem>

      {product.sizeGuide && product.sizeGuide.headers && product.sizeGuide.headers.length > 0 && (
        <ProductAccordionItem title="Size / Spec Guide">
          <div className="overflow-x-auto pb-2 theme-scrollbar">
            <table className="w-full text-left min-w-[300px]">
              <thead>
                <tr className="border-b-2 border-black">
                  {product.sizeGuide.headers.map((h, i) => (
                    <th key={i} className="py-2 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/60">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {(product.sizeGuide.rows || []).map((row, ri) => (
                  <tr key={ri} className="hover:bg-black/5 transition duration-300">
                    {row.map((cell, ci) => (
                      <td key={ci} className={`py-3 px-2 font-mono text-sm ${ci === 0 ? 'text-black font-bold' : 'text-black/70'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {product.sizeGuide.tips && (
            <div className="bg-[#F5F5F5] p-3 border-l-4 border-[#FFD400] mt-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black mb-1">Spec Tip</p>
              <p className="text-sm text-black/70">{product.sizeGuide.tips}</p>
            </div>
          )}
        </ProductAccordionItem>
      )}

      {product.faq?.length > 0 && (
        <ProductAccordionItem title="FAQ">
          <div className="space-y-4">
            {product.faq.map((item) => (
              <div key={item.question}>
                <p className="text-black font-bold">{item.question}</p>
                <p className="mt-1 text-black/70">{item.answer}</p>
              </div>
            ))}
          </div>
        </ProductAccordionItem>
      )}
    </div>
  );
}