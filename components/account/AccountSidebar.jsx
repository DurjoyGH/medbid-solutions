// components/account/AccountSidebar.jsx
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useSession, signOut } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import { LayoutDashboard, MapPin, Package, Navigation, Heart, Settings, LogOut } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/account', icon: LayoutDashboard },
  { label: 'Manage Address', href: '/account/address', icon: MapPin },
  { label: 'My Orders', href: '/account/orders', icon: Package },
  { label: 'Track Order', href: '/account/track', icon: Navigation },
  { label: 'Wishlist', href: '/account/wishlist', icon: Heart },
  { label: 'Settings', href: '/account/settings', icon: Settings },
];

const isActiveItem = (pathname, href) => (href === '/account' ? pathname === '/account' : pathname.startsWith(href));

export default function AccountSidebar() {
  const router = useRouter();
  const { data: session } = useSession();
  const [profile, setProfile] = useState({ image: session?.user?.image || null, name: session?.user?.name || 'User' });

  useEffect(() => {
    if (!session) return;
    axios
      .get('/api/users/profile')
      .then((res) => setProfile((p) => ({ image: res.data.image || p.image, name: res.data.name || p.name })))
      .catch(() => {});
  }, [session]);

  const handleSignOut = async () => {
    toast.success('Signed out successfully');
    await signOut({ callbackUrl: '/' });
  };

  return (
    <aside aria-label="Account" className="min-w-0">
      <div className="flex items-center gap-3.5 rounded-xl bg-ink p-4 text-white">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-signal font-display text-lg font-extrabold text-ink">
          {profile.image ? <Image src={profile.image} alt="" fill unoptimized className="object-cover" sizes="48px" /> : profile.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-base font-extrabold tracking-tight">{profile.name}</p>
          <p className="truncate text-xs text-white/55">{session?.user?.email || ''}</p>
        </div>
      </div>

      {/* Mobile / tablet: horizontal tabs */}
      <nav aria-label="Account sections" className="no-scrollbar -mx-4 mt-4 overflow-x-auto px-4 lg:hidden">
        <ul className="flex gap-2">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = isActiveItem(router.pathname, href);
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                    active ? 'border-ink bg-ink text-white' : 'border-ink/15 text-ink/75 hover:border-ink'
                  }`}
                >
                  <Icon size={15} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Desktop: vertical list */}
      <nav aria-label="Account sections" className="card mt-4 hidden p-2 lg:block">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = isActiveItem(router.pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                    active ? 'bg-mist text-ink' : 'text-ink/65 hover:bg-mist hover:text-ink'
                  }`}
                >
                  {active ? <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-signal" aria-hidden="true" /> : null}
                  <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 border-t border-ink/10 pt-2">
          <button type="button" onClick={handleSignOut} className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink/65 transition-colors hover:bg-danger/10 hover:text-danger">
            <LogOut size={17} strokeWidth={1.75} aria-hidden="true" />
            Logout
          </button>
        </div>
      </nav>
    </aside>
  );
}
