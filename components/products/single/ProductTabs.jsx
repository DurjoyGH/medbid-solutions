// components/products/single/ProductTabs.jsx
import { useState, useEffect } from 'react';
import ProductReviews from './ProductReviews';
import MarkedList from './MarkedList';
import usePublicSettings from '@/hooks/usePublicSettings';
import { productDeliveryText } from '@/lib/orders/delivery';

export default function ProductTabs({ product, reviews = [], summary = { average: 0, total: 0 }, isAdmin = false }) {
  const deliveryText = productDeliveryText(product, usePublicSettings());
  const hasDeliveryAndReturns = Boolean(deliveryText || product.shippingNotice || product.returnPolicy);
  const hasCareInstructions = Array.isArray(product.care) && product.care.length > 0;
  const hasMaterials = Array.isArray(product.materials) ? product.materials.length > 0 : Boolean(product.materials);
  const hasSpecifications = Array.isArray(product.specifications) && product.specifications.length > 0;
  const hasSizeGuide = product.sizeGuide && (
    (product.sizeGuide.headers?.length > 0 && product.sizeGuide.rows?.some(row => row.some(cell => cell?.trim() !== ''))) ||
    Boolean(product.sizeGuide.tips?.trim())
  );
  const hasBenefits = Array.isArray(product.benefits) && product.benefits.length > 0;
  const hasUseCases = Array.isArray(product.useCases) && product.useCases.length > 0;
  const hasFaq = Array.isArray(product.faq) && product.faq.length > 0;

  // Tabs built strictly from product added info from the admin page
  const tabs = [
    { id: 'details', label: 'Product Details' },
    hasBenefits && { id: 'benefits', label: 'Benefits' },
    hasUseCases && { id: 'useCases', label: 'Use Cases' },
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
    <section id="size-guide" aria-label="Product information" className="mt-10 sm:mt-14">
      <span id="reviews" className="block" aria-hidden="true" />
      <div className="border-b border-ink/10">
        <div
          role="tablist"
          aria-label="Product information"
          className="no-scrollbar -mb-px flex items-center gap-1 overflow-x-auto"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            const i = tabs.findIndex((t) => t.id === activeTab);
            const nextIndex = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
            setActiveTab(tabs[nextIndex].id);
            document.getElementById(`tab-${tabs[nextIndex].id}`)?.focus();
          }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="product-tabpanel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                className={`relative h-12 whitespace-nowrap rounded-t-md px-3 text-[15px] transition-colors sm:px-4 ${
                  isActive ? 'font-semibold text-ink' : 'font-medium text-ink/55 hover:text-ink'
                }`}
              >
                {tab.label}
                <span aria-hidden="true" className={`absolute inset-x-3 bottom-0 h-[3px] rounded-t bg-signal transition-transform sm:inset-x-4 ${isActive ? 'scale-x-100' : 'scale-x-0'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels — Only original data from admin/product */}
      <div id="product-tabpanel" role="tabpanel" aria-labelledby={`tab-${activeTab}`} tabIndex={0} className="rounded-sm py-7 text-[15px] leading-relaxed text-ink/80 sm:py-9">
        {activeTab === 'details' && (
          Array.isArray(product.description) && product.description.length > 0 ? (
            <MarkedList lines={product.description} prose />
          ) : typeof product.description === 'string' && product.description ? (
            <p className="max-w-3xl whitespace-pre-line break-words">{product.description}</p>
          ) : (
            <p className="text-ink/60">No details provided for this product.</p>
          )
        )}

        {activeTab === 'benefits' && hasBenefits && <MarkedList lines={product.benefits} />}
        {activeTab === 'useCases' && hasUseCases && <MarkedList lines={product.useCases} />}
        {activeTab === 'specifications' && hasSpecifications && <MarkedList lines={product.specifications} />}
        {activeTab === 'delivery' && hasDeliveryAndReturns && <MarkedList lines={[deliveryText, product.shippingNotice, product.returnPolicy].filter(Boolean)} />}
        {activeTab === 'materials' && hasMaterials && <MarkedList lines={Array.isArray(product.materials) ? product.materials : [product.materials]} />}
        {activeTab === 'care' && hasCareInstructions && <MarkedList lines={product.care} />}

        {/* Size / Spec Guide */}
        {activeTab === 'sizeGuide' && hasSizeGuide && (
          <div className="max-w-4xl">
            <div className="overflow-x-auto rounded-xl border border-ink/10">
              <table className="w-full min-w-[500px] text-left">
                <thead>
                  <tr className="bg-mist">
                    {product.sizeGuide.headers.map((h, i) => (
                      <th key={i} scope="col" className="px-4 py-3 text-[13px] font-semibold text-ink/70">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {(product.sizeGuide.rows || []).map((row, ri) => (
                    <tr key={ri} className="transition-colors hover:bg-mist/70">
                      {row.map((cell, ci) => (
                        <td key={ci} className={`tabular px-4 py-3 text-sm ${ci === 0 ? 'font-semibold text-ink' : 'text-ink/70'}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {product.sizeGuide.tips && (
              <div className="mt-4 rounded-xl border-l-4 border-signal bg-mist p-4">
                <p className="mb-1 text-sm font-semibold text-ink">Spec Tip</p>
                <p className="text-sm text-ink/70">{product.sizeGuide.tips}</p>
              </div>
            )}
          </div>
        )}

        {/* FAQ */}
        {activeTab === 'faq' && hasFaq && (
          <div className="max-w-3xl divide-y divide-ink/10">
            {product.faq.map((item, i) => (
              <div key={i} className="py-4 first:pt-0">
                <p className="font-semibold text-ink">{item.question}</p>
                <p className="mt-1.5 text-ink/70">{item.answer}</p>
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
            />
          </div>
        )}
      </div>
    </section>
  );
}
