// components/admin/contact/useApi.js — loads one admin endpoint and reloads it
// on demand. A slow old reply never replaces a newer one.
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

export default function useApi(url, params) {
  const [state, setState] = useState({ data: null, error: '', isLoading: true });
  const [version, setVersion] = useState(0);
  const query = JSON.stringify(params || {});

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, isLoading: true }));
    axios
      .get(url, { params: JSON.parse(query), signal: controller.signal })
      .then((res) => setState({ data: res.data, error: '', isLoading: false }))
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setState((s) => ({ ...s, error: err.response?.data?.message || 'Could not load. Please try again.', isLoading: false }));
      });
    return () => controller.abort();
  }, [url, query, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}

/** A search box value that is applied after a short pause in typing. */
export function useDebounced(value, delay = 350) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
