// hooks/useWishlist.js
import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';

export default function useWishlist() {
  const { data: session, status } = useSession();
  const [itemCount, setItemCount] = useState(0);

  const fetchCount = useCallback(async () => {
    if (!session) {
      setItemCount(0);
      return;
    }
    try {
      const res = await axios.get('/api/wishlist');
      setItemCount(res.data?.items?.length || 0);
    } catch {
      setItemCount(0);
    }
  }, [session]);

  useEffect(() => {
    if (status === 'loading') return;
    fetchCount();
  }, [fetchCount, status]);

  useEffect(() => {
    window.addEventListener('wishlistUpdated', fetchCount);
    return () => window.removeEventListener('wishlistUpdated', fetchCount);
  }, [fetchCount]);

  return { itemCount };
}
