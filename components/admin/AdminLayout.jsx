// components/admin/AdminLayout.jsx
import { useState, useEffect, useLayoutEffect, useRef } from "react";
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
  Mail,
  RotateCcw,
  ScrollText,
  Ruler,
  Upload,
  Bell,
  ExternalLink,
} from "lucide-react";
import Logo from "@/components/ui/Logo";

// Runs before the browser paints (and quietly does nothing while the server builds the page).
const useBeforePaint = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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



function SidebarContent({ onClose, session, unreadOrdersCount }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState({});
  const navRef = useRef(null);
  const permissions = session?.user?.permissions || [];

  useBeforePaint(() => {
    const saved = sessionStorage.getItem('adminSidebarScroll');
    if (saved && navRef.current) navRef.current.scrollTop = parseInt(saved, 10);
  }, []);

  const handleScroll = (e) => sessionStorage.setItem('adminSidebarScroll', e.target.scrollTop.toString());
  const toggleGroup = (group) => setCollapsed((prev) => ({ ...prev, [group]: !prev[group] }));
  const initial = session?.user?.name ? session.user.name.charAt(0).toUpperCase() : 'A';

  return (
    <>
      <div className="flex h-20 shrink-0 items-center justify-between gap-2 px-5">
        <Logo imgClassName="!h-11" />
        {onClose && (
          <button onClick={onClose} className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white" aria-label="Close sidebar">
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <nav ref={navRef} onScroll={handleScroll} aria-label="Admin" className="scrollbar-on-dark flex flex-1 flex-col overflow-y-auto overscroll-contain px-3 py-4" data-lenis-prevent="true">
        {menuGroups.map((group) => {
          const allowedItems = group.items.filter((item) => permissions.includes(item.name));
          if (allowedItems.length === 0) return null;
          const isGroupCollapsed = collapsed[group.group];
          const hasActive = allowedItems.some((item) => router.pathname === item.path);

          return (
            <div key={group.group} className="mb-3">
              <button
                type="button"
                onClick={() => toggleGroup(group.group)}
                aria-expanded={!isGroupCollapsed}
                className="flex h-8 w-full items-center justify-between rounded-md px-2 text-left"
              >
                <span className={`text-xs font-semibold ${hasActive ? 'text-signal' : 'text-white/45'}`}>{group.group}</span>
                <ChevronDown size={14} aria-hidden="true" className={`text-white/35 transition-transform duration-200 ${isGroupCollapsed ? '-rotate-90' : ''}`} />
              </button>

              {!isGroupCollapsed && (
                <ul className="mt-0.5 space-y-0.5">
                  {allowedItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = router.pathname === item.path;
                    return (
                      <li key={item.name}>
                        <Link
                          href={item.path}
                          onClick={onClose}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium transition-colors ${
                            isActive ? 'bg-signal text-ink' : 'text-white/70 hover:bg-white/[0.08] hover:text-white'
                          }`}
                        >
                          <Icon size={17} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                          <span className="flex-1 truncate">{item.name}</span>
                          {item.name === 'Orders' && unreadOrdersCount > 0 && (
                            <span className={`tabular flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${isActive ? 'bg-ink text-signal' : 'bg-danger text-white'}`}>
                              {unreadOrdersCount}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal font-display text-sm font-extrabold text-ink" aria-hidden="true">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">{session?.user?.name || 'Admin User'}</p>
            <p className="truncate text-xs capitalize text-white/50">{session?.user?.subRole?.replace('_', ' ') || 'Admin'}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="mt-1 flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13px] font-medium text-white/60 transition-colors hover:bg-danger/20 hover:text-white"
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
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
    const fetchCount = () => {
      // Only people who may see orders can ask how many are new.
      if (session?.user?.permissions?.includes('Orders')) {
        axios
          .get('/api/admin/orders/unread-count')
          .then((res) => setUnreadOrdersCount(res.data.count))
          .catch(() => {});
      }
    };
    fetchCount();
    window.addEventListener('adminUnreadCountChanged', fetchCount);
    return () => window.removeEventListener('adminUnreadCountChanged', fetchCount);
  }, [session, router.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setSidebarOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  const flat = menuGroups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.group })));
  const current = flat.find((item) => item.path === router.pathname);

  return (
    <div className="flex h-dvh overflow-hidden bg-mist text-ink">
      <a href="#admin-main" className="sr-only z-[100] rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      <aside className="hidden h-full w-[264px] shrink-0 flex-col bg-ink md:flex">
        <SidebarContent session={session} unreadOrdersCount={unreadOrdersCount} />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col bg-ink shadow-pop">
            <SidebarContent onClose={() => setSidebarOpen(false)} session={session} unreadOrdersCount={unreadOrdersCount} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-ink/10 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              className="-ml-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-mist hover:text-ink md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={21} aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="hidden text-xs text-ink/50 sm:block">{current?.group ? `MedBid Solutions Admin · ${current.group}` : 'MedBid Solutions Admin'}</p>
              <h1 className="truncate font-display text-base font-extrabold tracking-tight text-ink sm:text-lg">{current?.name || 'Admin'}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link href="/admin/orders" className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-mist hover:text-ink" aria-label={unreadOrdersCount > 0 ? `${unreadOrdersCount} new orders` : 'Notifications'}>
              <Bell size={19} strokeWidth={1.75} aria-hidden="true" />
              {unreadOrdersCount > 0 && (
                <span className="tabular absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadOrdersCount}
                </span>
              )}
            </Link>
            <Link href="/" className="btn btn-outline btn-sm h-9">
              <ExternalLink size={14} aria-hidden="true" />
              <span className="sm:hidden">Site</span>
              <span className="hidden sm:inline">Back to Site</span>
            </Link>
          </div>
        </header>

        <main id="admin-main" tabIndex={-1} className="relative flex-1 overflow-auto overscroll-contain p-4 outline-none sm:p-6 lg:p-8" data-lenis-prevent="true">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
