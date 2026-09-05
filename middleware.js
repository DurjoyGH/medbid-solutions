import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

const PERMISSIONS = {
  super_admin: [
    "/admin/analytics", "/admin/categories", "/admin/brands", "/admin/products", "/admin/bulk",
    "/admin/orders", "/admin/returns", "/admin/customers", "/admin/discounts", "/admin/homepage",
    "/admin/policies", "/admin/size-guides", "/admin/accounts", "/admin/audit-logs", "/admin/settings",
    "/admin/read-into", "/admin/contact"
  ],
  editor: [
    "/admin/analytics", "/admin/categories", "/admin/brands", "/admin/products", "/admin/homepage",
    "/admin/policies", "/admin/size-guides", "/admin/read-into", "/admin/contact"
  ],
  order_manager: [
    "/admin/analytics", "/admin/orders", "/admin/returns", "/admin/customers"
  ],
  viewer: [
    "/admin/analytics"
  ],
};

export default withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;
    const token = req.nextauth.token;

    if (path.startsWith("/admin") && path !== "/admin") {
      const subRole = token?.subRole || "viewer";
      const allowedPaths = PERMISSIONS[subRole] || [];

      const isAllowed = allowedPaths.some(allowed =>
        path === allowed || path.startsWith(allowed + "/")
      );

      if (!isAllowed) {
        // TEMPORARY BYPASS FOR UI DEV
        // return NextResponse.redirect(new URL("/admin", req.url));
      }
    }
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        const path = req.nextUrl.pathname;
        if (path.startsWith("/admin")) return true; // TEMPORARY BYPASS FOR UI DEV: token?.role === "admin";
        if (path.startsWith("/account")) return !!token;
        return true;
      },
    },
    pages: {
      signIn: "/auth/login",
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
