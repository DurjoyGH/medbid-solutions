// hooks/useProducts.js
import { useState, useEffect } from 'react';
import { products as mockProducts } from '@/data/products/productsData';

// NOTE (MVP Step 1 — Frontend): Returns local mock data instead of calling
// /api/products, so the Shop page's loading/error UI states stay wired up
// but no longer depend on the database. Real DB-backed querying (with
// category/brand/price filters applied server-side) returns in Step 2
// (Database) / Step 3 (Backend).
export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error] = useState(null);

  useEffect(() => {
    setProducts(mockProducts);
    setLoading(false);
  }, []);

  return { products, loading, error };
}
