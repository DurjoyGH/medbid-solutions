// components/products/single/SingleProductLayout.jsx
import Layout from '@/components/layout/Layout';
import ProductBreadcrumb from './ProductBreadcrumb';

export default function SingleProductLayout({ breadcrumbItems = [], children, relatedProducts }) {
  return (
    <Layout>
      <div className="container-page pb-14 pt-4">
        <ProductBreadcrumb items={breadcrumbItems} />
        <div className="mt-4">{children}</div>
      </div>
      {relatedProducts}
    </Layout>
  );
}
