// components/layout/AnnouncementBar.jsx
import { useEffect, useState } from 'react';
import { loadSiteStatus } from '@/lib/client/siteData';

const FALLBACK = 'Free delivery inside Dhaka on orders over ৳2,000';

export default function AnnouncementBar() {
  const [status, setStatus] = useState({ announcement: '', maintenance: false });

  useEffect(() => {
    let alive = true;
    loadSiteStatus().then((s) => alive && setStatus(s));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="relative z-50 bg-ink text-white">
      <div className="container-page flex h-9 items-center justify-center">
        {status.maintenance ? (
          <p className="truncate text-center text-xs font-semibold text-signal sm:text-[13px]" role="status">
            Site under maintenance — some features may be unavailable
          </p>
        ) : (
          <p className="truncate text-center text-xs text-white/85 sm:text-[13px]">{status.announcement || FALLBACK}</p>
        )}
      </div>
    </div>
  );
}
