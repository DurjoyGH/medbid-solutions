// components/products/single/ProductTabs.jsx
import { useState, useEffect } from 'react';
import ProductReviews from './ProductReviews';

export default function ProductTabs({ product, reviews = [], summary = { average: 0, total: 0 }, isAdmin = false }) {
  const hasDeliveryAndReturns = Boolean(product.estimatedDelivery || product.shippingNotice || product.returnPolicy);
  const hasCareInstructions = Array.isArray(product.care) && product.care.length > 0;
  const hasMaterials = Array.isArray(product.materials) ? product.materials.length > 0 : Boolean(product.materials);
  const hasSpecifications = Array.isArray(product.specifications) && product.specifications.length > 0;
  const hasSizeGuide = product.sizeGuide && (
    (product.sizeGuide.headers?.length > 0 && product.sizeGuide.rows?.some(row => row.some(cell => cell?.trim() !== ''))) ||
    Boolean(product.sizeGuide.tips?.trim())
  );
  const hasFaq = Array.isArray(product.faq) && product.faq.length > 0;

  // Tabs built strictly from product added info from the admin page
  const tabs = [
    { id: 'details', label: 'Product Details' },
    hasSpecifications && { id: 'specifications', label: 'Specifications' },
    hasDeliveryAndReturns && { id: 'delivery', label: 'Delivery & Returns' },
    hasMaterials && { id: 'materials', label: 'Materials' },
    hasCareInstructions && { id: 'care', label: 'Care Instructions' },
    hasSizeGuide && { id: 'sizeGuide', label: 'Size / Spec Guide' },
    hasFaq && { id: 'faq', label: 'FAQ' },
    { id: 'reviews', label: 'Reviews' },
  ].filter(Boolean);

  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'details');

  // Keep activeTab valid if tabs change
  useEffect(() => {
    if (!tabs.some(t => t.id === activeTab)) {
      setActiveTab(tabs[0]?.id || 'details');
    }
  }, [tabs, activeTab]);

  // Support direct hash navigation (#reviews, #size-guide)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === '#reviews') {
        setActiveTab('reviews');
      } else if (hash === '#size-guide' && hasSizeGuide) {
        setActiveTab('sizeGuide');
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [hasSizeGuide]);

  return (
    <div id="size-guide" className="mt-16 sm:mt-20">
      {/* Navbar Type Tab Header */}
      <div className="border-b border-[#272930]/15">
        <div className="flex items-center gap-8 sm:gap-10 overflow-x-auto theme-scrollbar -mb-[1px]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3.5 pt-2 text-sm sm:text-base whitespace-nowrap transition-colors ${
                  isActive
                    ? 'font-bold text-black'
                    : 'font-medium text-black/50 hover:text-black'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-black" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels — Only original data from admin/product */}
      <div className="py-8 text-sm sm:text-base leading-relaxed text-black/80">
        {/* Product Details (Description + Specifications if any) */}
        {activeTab === 'details' && (
          <div className="max-w-4xl space-y-4">
            {Array.isArray(product.description) ? (
              <div className="space-y-3">
                {product.description.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            ) : product.description ? (
              <p className="whitespace-pre-line">{product.description}</p>
            ) : (
              <p className="text-black/60">No details provided for this product.</p>
            )}
          </div>
        )}

        {/* Specifications */}
        {activeTab === 'specifications' && hasSpecifications && (
          <div className="max-w-3xl">
            <ul className="list-disc space-y-1.5 pl-5">
              {product.specifications.map((spec, i) => (
                <li key={i}>{spec}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Delivery & Returns */}
        {activeTab === 'delivery' && hasDeliveryAndReturns && (
          <div className="max-w-3xl">
            <ul className="list-disc space-y-2.5 pl-5">
              {product.estimatedDelivery && <li>{product.estimatedDelivery}</li>}
              {product.shippingNotice && <li>{product.shippingNotice}</li>}
              {product.returnPolicy && <li>{product.returnPolicy}</li>}
            </ul>
          </div>
        )}

        {/* Materials */}
        {activeTab === 'materials' && hasMaterials && (
          <div className="max-w-3xl">
            {Array.isArray(product.materials) ? (
              <ul className="list-disc space-y-1.5 pl-5">
                {product.materials.map((line, i) => <li key={i}>{line}</li>)}
              </ul>
            ) : (
              <p>{product.materials}</p>
            )}
          </div>
        )}

        {/* Care Instructions */}
        {activeTab === 'care' && hasCareInstructions && (
          <div className="max-w-3xl">
            <ul className="list-disc space-y-1.5 pl-5">
              {product.care.map((instruction, i) => (
                <li key={i}>{instruction}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Size / Spec Guide */}
        {activeTab === 'sizeGuide' && hasSizeGuide && (
          <div className="max-w-4xl">
            <div className="overflow-x-auto pb-2 theme-scrollbar">
              <table className="w-full text-left min-w-[300px]">
                <thead>
                  <tr className="border-b-2 border-black">
                    {product.sizeGuide.headers.map((h, i) => (
                      <th key={i} className="py-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-black/60">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {(product.sizeGuide.rows || []).map((row, ri) => (
                    <tr key={ri} className="hover:bg-black/5 transition duration-200">
                      {row.map((cell, ci) => (
                        <td key={ci} className={`py-3 px-3 font-mono text-sm ${ci === 0 ? 'text-black font-bold' : 'text-black/70'}`}>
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
          </div>
        )}

        {/* FAQ */}
        {activeTab === 'faq' && hasFaq && (
          <div className="max-w-3xl space-y-4">
            {product.faq.map((item, i) => (
              <div key={i} className="border-b border-[#272930]/10 pb-4 last:border-b-0">
                <p className="font-bold text-black">{item.question}</p>
                <p className="mt-1 text-black/70">{item.answer}</p>
              </div>
            ))}
          </div>
        )}

        {/* Reviews */}
        {activeTab === 'reviews' && (
          <div className="w-full">
            <ProductReviews
              reviews={reviews}
              summary={summary}
              productId={product.id || product._id}
              isAdmin={isAdmin}
              embedded
            />
          </div>
        )}
      </div>
    </div>
  );
}
