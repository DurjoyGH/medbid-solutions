// components/admin/AdminLayout.jsx
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { signOut, useSession } from "next-auth/react";
import axios from "axios";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  FileText,
  Menu,
  X,
  LogOut,
  Layers,
  Tag,
  Image as ImageIcon,
  Percent,
  BarChart3,
  Shield,
  BookOpen,
  Package,
  ChevronDown,
  ChevronRight,
  Mail,
  RotateCcw,
  ScrollText,
  Ruler,
  Upload,
  Bell,
} from "lucide-react";
import Logo from "@/components/ui/Logo";

const menuGroups = [
  {
    group: "Overview",
    items: [
      { name: "Dashboard", icon: LayoutDashboard, path: "/admin" },
      { name: "Analytics & Reports", icon: BarChart3, path: "/admin/analytics" },
    ],
  },
  {
    group: "Catalog",
    items: [
      { name: "Products", icon: Package, path: "/admin/products" },
      { name: "Bulk Import", icon: Upload, path: "/admin/bulk" },
      { name: "Categories", icon: Layers, path: "/admin/categories" },
      { name: "Brands", icon: Tag, path: "/admin/brands" },
      { name: "Size Guide Templates", icon: Ruler, path: "/admin/size-guides" },
    ],
  },
  {
    group: "Commerce",
    items: [
      { name: "Orders", icon: ShoppingCart, path: "/admin/orders" },
      { name: "Returns & Refunds", icon: RotateCcw, path: "/admin/returns" },
      { name: "Customers", icon: Users, path: "/admin/customers" },
      { name: "Coupons & Discounts", icon: Percent, path: "/admin/discounts" },
    ],
  },
  {
    group: "Content & Marketing",
    items: [
      { name: "Homepage & Banners", icon: ImageIcon, path: "/admin/homepage" },
      { name: "Blog", icon: BookOpen, path: "/admin/read-into" },
      { name: "Policies & FAQs", icon: FileText, path: "/admin/policies" },
      { name: "Contact Inquiries", icon: Mail, path: "/admin/contact" },
    ],
  },
  {
    group: "System",
    items: [
      { name: "Admin Accounts & Roles", icon: Shield, path: "/admin/accounts" },
      { name: "Audit Logs", icon: ScrollText, path: "/admin/audit-logs" },
      { name: "Settings", icon: Tag, path: "/admin/settings" },
    ],
  },
];

const PERMISSIONS = {
  super_admin: [
    "Dashboard", "Analytics & Reports", "Products", "Bulk Import", "Categories", "Brands", "Size Guide Templates",
    "Orders", "Returns & Refunds", "Customers", "Coupons & Discounts", "Homepage & Banners", "Blog",
    "Policies & FAQs", "Contact Inquiries", "Admin Accounts & Roles", "Audit Logs", "Settings"
  ],
  editor: [
    "Dashboard", "Analytics & Reports", "Products", "Categories", "Brands", "Size Guide Templates",
    "Homepage & Banners", "Blog", "Policies & FAQs", "Contact Inquiries"
  ],
  order_manager: [
    "Dashboard", "Analytics & Reports", "Orders", "Returns & Refunds", "Customers"
  ],
  viewer: [
    "Dashboard", "Analytics & Reports"
  ],
};

function SidebarContent({ onClose, session, unreadOrdersCount }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState({});
  const navRef = useRef(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("adminSidebarScroll");
    if (saved && navRef.current) {
      navRef.current.scrollTop = parseInt(saved, 10);
    }
  }, []);

  const handleScroll = (e) => {
    sessionStorage.setItem("adminSidebarScroll", e.target.scrollTop.toString());
  };

  const toggleGroup = (group) => {
    setCollapsed((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  return (
    <>
      <div className="flex items-center justify-between border-b-2 border-[#FFD400] px-5 h-[72px]">
        <div className="transition hover:opacity-80">
          <Logo light />
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-1 text-white/60 transition hover:text-white"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav ref={navRef} onScroll={handleScroll} className="flex flex-1 flex-col overflow-y-auto py-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {menuGroups.map((group) => {
          const subRole = session?.user?.subRole || "super_admin";
          const allowedItems = group.items.filter(item =>
            PERMISSIONS[subRole]?.includes(item.name)
          );
          if (allowedItems.length === 0) return null;

          const isGroupCollapsed = collapsed[group.group];
          const hasActive = allowedItems.some((item) => router.pathname === item.path);

          return (
            <div key={group.group} className="mb-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.group)}
                className="flex w-full items-center justify-between px-5 py-2 text-left"
              >
                <span className={`text-[9px] font-bold uppercase tracking-[0.22em] ${hasActive ? "text-[#FFD400]" : "text-white/40"}`}>
                  {group.group}
                </span>
                {isGroupCollapsed ? (
                  <ChevronRight size={11} className="text-white/30" />
                ) : (
                  <ChevronDown size={11} className="text-white/30" />
                )}
              </button>

              {!isGroupCollapsed && (
                <div className="mt-0.5">
                  {allowedItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = router.pathname === item.path;
                    return (
                      <Link
                        key={item.name}
                        href={item.path}
                        onClick={onClose}
                        className={`flex w-full items-center gap-3 px-5 py-2.5 text-[11px] font-bold tracking-[0.05em] transition ${
                          isActive
                            ? "bg-[#FFD400] text-black"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon size={15} strokeWidth={1.75} className="shrink-0" />
                        <span className="flex-1">{item.name}</span>
                        {item.name === "Orders" && unreadOrdersCount > 0 && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#B3261E] text-[9px] font-bold text-white">
                            {unreadOrdersCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t-2 border-white/15 p-4">
        <div className="mb-3 flex items-center gap-3 px-1">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center border-2 border-[#FFD400] text-[11px] font-bold text-[#FFD400]">
            {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "A"}
          </div>
          <div>
            <p className="text-[11px] font-bold text-white">{session?.user?.name || "Admin User"}</p>
            <p className="text-[9px] uppercase tracking-[0.1em] text-white/50">{session?.user?.subRole?.replace('_', ' ') || "Admin"}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2.5 px-2 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-white/60 transition hover:bg-[#B3261E]/20 hover:text-[#B3261E]"
        >
          <LogOut size={13} strokeWidth={1.75} />
          Sign Out
        </button>
      </div>
    </>
  );
}

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadOrdersCount, setUnreadOrdersCount] = useState(0);
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user?.role === 'admin' || session?.user?.subRole) {
      axios.get('/api/admin/orders/unread-count')
        .then(res => setUnreadOrdersCount(res.data.count))
        .catch(err => console.error(err));
    }
  }, [session, router.pathname]);

  const getPageTitle = () => {
    const path = router.pathname;
    const flat = menuGroups.flatMap((g) => g.items);
    const match = flat.find((item) => item.path === path);
    return match?.name || "Admin";
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F5F5]">
      <aside className="hidden md:flex w-72 shrink-0 flex-col bg-black h-full sticky top-0">
        <SidebarContent session={session} unreadOrdersCount={unreadOrdersCount} />
      </aside>

      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-black shadow-2xl">
            <SidebarContent onClose={() => setSidebarOpen(false)} session={session} unreadOrdersCount={unreadOrdersCount} />
          </aside>
        </>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-2 bg-white border-b-2 border-black px-4 sm:px-5 h-[72px]">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              className="rounded p-1.5 text-black/60 transition hover:bg-black/5 hover:text-black md:hidden shrink-0"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-['Archivo'] font-extrabold uppercase text-sm tracking-[0.05em] text-black">{getPageTitle()}</h1>
              <p className="hidden text-[10px] uppercase tracking-[0.15em] text-black/40 sm:block">NovaMart Admin</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <Link href="/admin/orders" className="relative text-black/70 hover:text-black transition mr-1 mt-1" aria-label="Notifications">
              <Bell size={20} strokeWidth={1.75} />
              {unreadOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex min-w-[14px] h-[14px] items-center justify-center rounded-full bg-[#B3261E] px-1 text-[8px] font-bold text-white ring-2 ring-white">
                  {unreadOrdersCount}
                </span>
              )}
            </Link>

            <Link
              href="/"
              className="flex items-center justify-center border-2 border-black px-2 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-black transition hover:bg-black hover:text-white sm:px-3"
            >
              <span className="sm:hidden">Site</span>
              <span className="hidden sm:inline">← Back to Site</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-5 md:p-7">{children}</main>
      </div>
    </div>
  );
}