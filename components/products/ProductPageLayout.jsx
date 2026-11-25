// components/products/ProductPageLayout.jsx
import Layout from '@/components/layout/Layout';

export default function ProductPageLayout({ children }) {
  return (
    <Layout>
      <div className="container-page pb-16 pt-6 sm:pt-8 lg:pb-24">{children}</div>
    </Layout>
  );
}
