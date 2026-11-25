// components/account/AccountLayout.jsx
import Layout from '@/components/layout/Layout';
import ProductBreadcrumb from '@/components/products/single/ProductBreadcrumb';
import AccountSidebar from './AccountSidebar';

export default function AccountLayout({ children }) {
  return (
    <Layout>
      <div className="container-page pb-20 pt-6 sm:pt-8">
        <ProductBreadcrumb items={[{ label: 'Home', href: '/' }, { label: 'My Account' }]} />
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[270px_minmax(0,1fr)]">
          <AccountSidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </Layout>
  );
}
