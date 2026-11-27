// hooks/usePublicSettings.js — store settings for the browser. Null until
// loaded, so callers choose their own placeholder.
import { useEffect, useState } from 'react';
import { loadPublicSettings } from '@/lib/client/siteData';

export default function usePublicSettings() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let alive = true;
    loadPublicSettings().then((s) => alive && setSettings(s));
    return () => {
      alive = false;
    };
  }, []);

  return settings;
}
