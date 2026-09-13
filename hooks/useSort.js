// hooks/useSort.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function useSort(defaultSort = 'most-relevant') {
  const router = useRouter();
  const [sortBy, setSortBy] = useState(defaultSort);

  useEffect(() => {
    if (router.isReady && typeof router.query.sort === 'string') setSortBy(router.query.sort);
  }, [router.isReady, router.query.sort]);

  return { sortBy, setSortBy };
}
