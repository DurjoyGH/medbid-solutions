// components/products/single/SingleProductLayout.jsx
import Layout from '@/components/layout/Layout';
import ProductBreadcrumb from './ProductBreadcrumb';

export default function SingleProductLayout({ breadcrumbItems = [], children, relatedProducts }) {
  return (
    <Layout>
      <div className="container-page pb-14 pt-5 sm:pt-7">
        <ProductBreadcrumb items={breadcrumbItems} />
        <div className="mt-5 sm:mt-7">{children}</div>
      </div>
      {relatedProducts}
    </Layout>
  );
}
