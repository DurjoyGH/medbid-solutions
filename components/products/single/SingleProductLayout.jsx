// components/products/single/SingleProductLayout.jsx
import Layout from '@/components/layout/Layout';
import ProductBreadcrumb from './ProductBreadcrumb';

export default function SingleProductLayout({ breadcrumbItems = [], children, relatedProducts }) {
  return (
    <Layout phoneBar="buy">
      <div className={`container-page pt-4 ${relatedProducts ? 'pb-0' : 'pb-14'}`}>
        <ProductBreadcrumb items={breadcrumbItems} />
        <div className="mt-4">{children}</div>
      </div>
      {relatedProducts}
    </Layout>
  );
}
