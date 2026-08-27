// components/layout/AnnouncementBar.jsx
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/router';

// NOTE: AccountDropdown now lives in the sticky Navbar (see
// components/layout/Navbar.jsx) instead of here, so Account/Login stays
// reachable even after the user scrolls past this bar. This bar now only
// carries the announcement message and a mobile-only Wishlist shortcut.

export default function AnnouncementBar() {
  const router = useRouter();
  const isActive = router.pathname.startsWith('/auth');
  const [announcement, setAnnouncement] = useState("");
  const [isMaintenance, setIsMaintenance] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/homepage').then(r => r.json()),
      fetch('/api/settings').then(r => r.json())
    ])
    .then(([homeData, settingsData]) => {
      if (settingsData?.maintenanceMode) {
        setIsMaintenance(true);
      }
      if (homeData?.announcement !== undefined) {
        setAnnouncement(homeData.announcement.text || "");
      }
    })
    .catch(() => {});
  }, []);

  return (
    <div className="relative z-[60] flex h-[36px] items-center justify-center bg-black px-6 text-[9px] uppercase tracking-[0.15em] text-white border-b-2 border-[#FFD400] sm:text-[11px] sm:tracking-[0.25em] lg:px-10">
      {isMaintenance ? (
        <span className="max-w-[65%] truncate text-center sm:max-w-none animate-pulse font-bold tracking-[0.3em] text-[#FFD400]">
          SITE UNDER MAINTENANCE — SOME FEATURES MAY BE UNAVAILABLE
        </span>
      ) : (
        <span className="max-w-[65%] truncate text-center sm:max-w-none">{announcement || 'Free delivery inside Dhaka on orders over ৳2,000'}</span>
      )}

      <div className="absolute right-6 flex items-center gap-4 lg:right-10">
        <Link
          href="/wishlist"
          aria-label="Wishlist"
          className={`transition md:hidden ${isActive ? 'text-white/70' : 'hover:text-[#FFD400]'}`}
        >
          <Heart size={16} strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
}