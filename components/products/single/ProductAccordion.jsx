import ProductAccordionItem from './ProductAccordionItem';

export default function ProductAccordion({ product }) {
  const hasDeliveryAndReturns = Boolean(product.estimatedDelivery || product.shippingNotice || product.returnPolicy);
  const hasCareInstructions = Array.isArray(product.care) && product.care.length > 0;
  const hasMaterials = Array.isArray(product.materials) ? product.materials.length > 0 : Boolean(product.materials);
  const hasSizeGuide = product.sizeGuide && (
    (product.sizeGuide.headers?.length > 0 && product.sizeGuide.rows?.some(row => row.some(cell => cell?.trim() !== ''))) ||
    Boolean(product.sizeGuide.tips?.trim())
  );

  return (
    <div id="size-guide" className="mt-16 border-t border-[#272930]/20">
      <ProductAccordionItem title="Product Details" defaultOpen>
        {Array.isArray(product.description) ? (
          <ul className="list-disc space-y-1 pl-5">
            {product.description.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        ) : (
          <p>{product.description}</p>
        )}
        {product.specifications?.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {product.specifications.map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>
        )}
      </ProductAccordionItem>

      {product.benefits?.length > 0 && (
        <ProductAccordionItem title="Benefits">
          <ul className="list-disc space-y-1 pl-5">
            {product.benefits.map((b, i) => <li key={i}>{b}</li>)}
          </ul>
        </ProductAccordionItem>
      )}

      {product.useCases?.length > 0 && (
        <ProductAccordionItem title="Use Cases">
          <ul className="list-disc space-y-1 pl-5">
            {product.useCases.map((u, i) => <li key={i}>{u}</li>)}
          </ul>
        </ProductAccordionItem>
      )}

      {hasDeliveryAndReturns && (
        <ProductAccordionItem title="Delivery & Returns">
          <ul className="list-disc space-y-2 pl-5">
            {product.estimatedDelivery && <li>{product.estimatedDelivery}</li>}
            {product.shippingNotice && <li>{product.shippingNotice}</li>}
            {product.returnPolicy && <li>{product.returnPolicy}</li>}
          </ul>
        </ProductAccordionItem>
      )}

      {hasCareInstructions && (
        <ProductAccordionItem title="Care Instructions">
          <ul className="list-disc space-y-1 pl-5">
            {product.care.map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ul>
        </ProductAccordionItem>
      )}

      {hasMaterials && (
        <ProductAccordionItem title="Materials">
          {Array.isArray(product.materials) ? (
            <ul className="list-disc space-y-1 pl-5">
              {product.materials.map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          ) : (
            <p>{product.materials}</p>
          )}
        </ProductAccordionItem>
      )}

      {hasSizeGuide && (
        <ProductAccordionItem title="Size / Spec Guide">
          <div className="overflow-x-auto pb-2 theme-scrollbar">
            <table className="w-full text-left min-w-[300px]">
              <thead>
                <tr className="border-b border-[#272930]/20">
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