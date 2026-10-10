// hooks/useProducts.js
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function useProducts({ filters = {}, sort = 'most-relevant', page = 1, limit = 12 } = {}) {
  const [data, setData] = useState({ products: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (!value || (Array.isArray(value) && value.length === 0)) return;
      (Array.isArray(value) ? value : [value]).forEach((v) => params.append(key, v));
    });
    params.set('sort', sort);
    params.set('page', page);
    params.set('limit', limit);

    const controller = new AbortController();
    setLoading(true);
    
    axios.get(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then((res) => { setData(res.data); setError(null); })
      .catch((err) => {
        if (!axios.isCancel(err)) {
          setError(err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [JSON.stringify(filters), sort, page, limit]);

  return { ...data, loading, error };
}
