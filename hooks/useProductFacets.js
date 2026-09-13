// hooks/useProductFacets.js
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function useProductFacets() {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    axios.get('/api/products?limit=500').then((res) => setProducts(res.data.products)).catch(() => {});
  }, []);
  return products;
}
