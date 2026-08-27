import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { signOut, useSession } from "next-auth/react";
import axios from "axios";
import {
  FiHome,
  FiUsers,
  FiShoppingCart,
  FiFileText,
  FiMenu,
  FiX,
  FiLogOut,
  FiGrid,
  FiLayers,
  FiTag,
  FiImage,
  FiPercent,
  FiBarChart2,
  FiShield,
  FiCalendar,
  FiBookOpen,
  FiPackage,
  FiChevronDown,
  FiChevronRight,
  FiArchive,
  FiBell,
} from "react-icons/fi";

const menuGroups = [
  {
    group: "Overview",
    items: [
      { name: "Dashboard", icon: FiHome, path: "/admin" },
      { name: "Analytics", icon: FiBarChart2, path: "/admin/analytics" },
    ],
  },
  {
    group: "Catalog",
    items: [
      { name: "Categories", icon: FiLayers, path: "/admin/categories" },
      { name: "Products", icon: FiPackage, path: "/admin/products" },
      { name: "Bulk Upload", icon: FiGrid, path: "/admin/bulk" },
      { name: "Schedule & Status", icon: FiCalendar, path: "/admin/schedule" },
    ],
  },
  {
    group: "Commerce",
    items: [
      { name: "Orders", icon: FiShoppingCart, path: "/admin/orders" },
      { name: "Customers", icon: FiUsers, path: "/admin/customers" },
      { name: "Discounts & Coupons", icon: FiPercent, path: "/admin/discounts" },
    ],
  },
  {
    group: "Content",
    items: [
      { name: "Homepage & Banners", icon: FiImage, path: "/admin/homepage" },
      { name: "Manage Archives", icon: FiArchive, path: "/admin/archive" },
      { name: "Read Into 64/4", icon: FiBookOpen, path: "/admin/read-into" },
      { name: "Policies & FAQs", icon: FiBookOpen, path: "/admin/policies" },
      { name: "Size Guides", icon: FiFileText, path: "/admin/size-guides" },
    ],
  },
  {
    group: "System",
    items: [
      { name: "Admin Accounts", icon: FiShield, path: "/admin/accounts" },
      { name: "Settings", icon: FiTag, path: "/admin/settings" },
    ],
  },
];

const PERMISSIONS = {
  super_admin: [
    "Dashboard", "Analytics", "Categories", "Products", "Bulk Upload", "Schedule & Status",
    "Orders", "Customers", "Discounts & Coupons", "Homepage & Banners", "Manage Archives",
    "Read Into 64/4", "Policies & FAQs", "Size Guides", "Admin Accounts", "Settings"
  ],
  editor: [
    "Dashboard", "Analytics", "Categories", "Products", "Homepage & Banners",
    "Read Into 64/4", "Policies & FAQs", "Size Guides"
  ],
  order_manager: [
    "Dashboard", "Analytics", "Orders", "Customers", "Schedule & Status"
  ],
  viewer: [
    "Dashboard", "Analytics"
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
      {/* Logo / Brand Header */}
      <div className="flex items-center justify-between border-b border-[#4A1D11]/20 px-5 h-[72px]">
        <Link href="/" className="flex items-center gap-3 transition hover:opacity-80">
          <img src="/logo.png" alt="64/4 Ateliers" className="h-12 w-auto object-contain" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/50">Admin Panel</p>
          </div>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-1 text-[#4A1D11]/60 transition hover:text-[#4A1D11]"
            aria-label="Close sidebar"
          >
            <FiX size={18} />
          </button>
        )}
      </div>

      <nav ref={navRef} onScroll={handleScroll} className="flex flex-1 flex-col overflow-y-auto py-3 theme-scrollbar">
        {menuGroups.map((group) => {
          const subRole = session?.user?.subRole || "viewer";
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
                <span className={`text-[9px] uppercase tracking-[0.22em] font-medium ${hasActive ? "text-[#4A1D11]" : "text-[#4A1D11]/40"}`}>
                  {group.group}
                </span>
                {isGroupCollapsed ? (
                  <FiChevronRight size={11} className="text-[#4A1D11]/30" />
                ) : (
                  <FiChevronDown size={11} className="text-[#4A1D11]/30" />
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
                        className={`flex items-center gap-3 px-5 py-2.5 text-[11px] tracking-[0.08em] transition-all duration-150 ${
                          isActive
                            ? "border-r-2 border-[#4A1D11] bg-[#4A1D11]/8 text-[#4A1D11] font-semibold"
                            : "text-[#4A1D11]/65 hover:bg-[#4A1D11]/5 hover:text-[#4A1D11]"
                        }`}
                      >
                        <Icon size={14} className="shrink-0" />
                        <span className="flex-1">{item.name}</span>
                        {item.name === "Orders" && unreadOrdersCount > 0 && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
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

      <div className="border-t border-[#4A1D11]/15 p-4">
        <div className="mb-3 flex items-center gap-3 px-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A1D11] text-[11px] font-medium text-[#ECE5DB]">
            {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "A"}
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#4A1D11]">{session?.user?.name || "Admin User"}</p>
            <p className="text-[9px] uppercase tracking-[0.1em] text-[#4A1D11]/50">{session?.user?.subRole?.replace('_', ' ') || "Admin"}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2.5 rounded px-2 py-2 text-[11px] tracking-[0.05em] text-[#4A1D11]/60 transition hover:bg-red-50 hover:text-red-600"
        >
          <FiLogOut size={13} />
          Sign out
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

  // Determine page title from route
  const getPageTitle = () => {
    const path = router.pathname;
    const flat = menuGroups.flatMap((g) => g.items);
    const match = flat.find((item) => item.path === path);
    return match?.name || "Admin";
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: "#F5F0E8" }}>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-72 shrink-0 flex-col bg-[#FAF7F2] border-r border-[#4A1D11]/15 h-full sticky top-0">
        <SidebarContent session={session} unreadOrdersCount={unreadOrdersCount} />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-[#4A1D11]/30 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#FAF7F2] shadow-2xl">
            <SidebarContent onClose={() => setSidebarOpen(false)} session={session} unreadOrdersCount={unreadOrdersCount} />
          </aside>
        </>
      )}

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header */}
        <header className="sticky top-0 z-40 flex items-center justify-between bg-[#FAF7F2] border-b border-[#4A1D11]/12 px-5 h-[72px]">
          <div className="flex items-center gap-3">
            <button
              className="rounded p-1.5 text-[#4A1D11]/60 transition hover:bg-[#4A1D11]/8 hover:text-[#4A1D11] md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu size={20} />
            </button>
            <div>
              <h1 className="text-sm font-semibold tracking-[0.05em] text-[#4A1D11]">{getPageTitle()}</h1>
              <p className="text-[10px] uppercase tracking-[0.15em] text-[#4A1D11]/40">64/4 Ateliers</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/admin/orders" className="relative text-[#4A1D11]/70 hover:text-[#4A1D11] transition mr-1 mt-1" aria-label="Notifications">
              <FiBell size={20} />
              {unreadOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex min-w-[14px] h-[14px] items-center justify-center rounded-full bg-red-500 px-1 text-[8px] font-bold text-white shadow-sm ring-2 ring-[#FAF7F2]">
                  {unreadOrdersCount}
                </span>
              )}
            </Link>

            <Link
              href="/"
              className="flex items-center gap-1.5 border border-[#4A1D11]/25 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/70 transition hover:border-[#4A1D11] hover:text-[#4A1D11]"
            >
              ← Back to Site
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-5 md:p-7">{children}</main>
      </div>
    </div>
  );
}