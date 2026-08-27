import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

const PERMISSIONS = {
  super_admin: [
    "/admin/analytics", "/admin/categories", "/admin/products", "/admin/bulk", "/admin/schedule",
    "/admin/orders", "/admin/customers", "/admin/discounts", "/admin/homepage", "/admin/archive",
    "/admin/policies", "/admin/size-guides", "/admin/accounts", "/admin/settings", "/admin/read-into"
  ],
  editor: [
    "/admin/analytics", "/admin/categories", "/admin/products", "/admin/homepage",
    "/admin/policies", "/admin/size-guides", "/admin/read-into"
  ],
  order_manager: [
    "/admin/analytics", "/admin/orders", "/admin/customers", "/admin/schedule"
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
        return NextResponse.redirect(new URL("/admin", req.url));
      }
    }
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        const path = req.nextUrl.pathname;
        if (path.startsWith("/admin")) return token?.role === "admin";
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
