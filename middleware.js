import { NextResponse } from 'next/server';
import { withAuth } from 'next-auth/middleware';

// Maps each protected path to the exact permission label stored on Role.permissions
// (matching AdminLayout's nav item names 1:1). Single source of truth is now
// the database (set up by `npm run create-admin`) — this map only translates URL -> label.
const PATH_TO_PERMISSION = {
  '/admin/analytics': 'Analytics & Reports',
  '/admin/categories': 'Categories',
  '/admin/brands': 'Brands',
  '/admin/products': 'Products',
  '/admin/bulk': 'Bulk Import',
  '/admin/orders': 'Orders',
  '/admin/returns': 'Returns & Refunds',
  '/admin/customers': 'Customers',
  '/admin/discounts': 'Coupons & Discounts',
  '/admin/homepage': 'Homepage & Banners',
  '/admin/read-into': 'Blog',
  '/admin/policies': 'Policies & FAQs',
  '/admin/size-guides': 'Size Guide Templates',
  '/admin/accounts': 'Admin Accounts & Roles',
  '/admin/audit-logs': 'Audit Logs',
  '/admin/settings': 'Settings',
  '/admin/contact': 'Contact Inquiries',
};

export default withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;
    const token = req.nextauth.token;

    if (path.startsWith('/admin') && path !== '/admin') {
      const permissions = token?.permissions || [];
      const matched = Object.entries(PATH_TO_PERMISSION).find(([p]) => path === p || path.startsWith(p + '/'));
      const requiredPermission = matched?.[1];

      if (requiredPermission && !permissions.includes(requiredPermission)) {
        return NextResponse.redirect(new URL('/admin', req.url));
      }
    }
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        const path = req.nextUrl.pathname;
        if (path.startsWith('/admin')) return token?.accountType === 'admin';
        if (path.startsWith('/account')) return token?.accountType === 'customer';
        return true;
      },
    },
    pages: { signIn: '/auth/login' },
  }
);

export const config = {
  matcher: ['/admin/:path*', '/account/:path*'],
};
