// hooks/useSort.js
import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function useSort(products = [], defaultSort = 'most-relevant') {
  const router = useRouter();
  const [sortBy, setSortBy] = useState(defaultSort);

  // Initialise sort from a `?sort=` URL query param (e.g. links from the
  // Navbar/Homepage like /shop?sort=newest or /shop?sort=deals).
  useEffect(() => {
    if (router.isReady && typeof router.query.sort === 'string') {
      setSortBy(router.query.sort);
    }
  }, [router.isReady, router.query.sort]);

  const sortedProducts = useMemo(() => {
    const list = [...products];

    switch (sortBy) {
      case 'best-selling':
        return list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
      case 'deals': {
        const discount = (p) => (p.salePrice ? (p.price - p.salePrice) / p.price : 0);
        return list.sort((a, b) => discount(b) - discount(a));
      }
      case 'newest':
        return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'oldest':
        return list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      case 'price-low-high':
        return list.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
      case 'price-high-low':
        return list.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
      case 'az':
        return list.sort((a, b) => a.name.localeCompare(b.name));
      case 'za':
        return list.sort((a, b) => b.name.localeCompare(a.name));
      default:
        return list;
    }
  }, [products, sortBy]);

  return { sortBy, setSortBy, sortedProducts };
}
