// hooks/useProductDraft.js — auto-saves the "Add Product" form.
// Saves shortly after typing stops, and once more if the admin leaves the page
// (back button, link, reload or closed tab) before that happens.
import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { isPristineForm } from '@/lib/products/form';

const SAVE_DELAY_MS = 800;
const draftUrl = (key) => `/api/admin/product-drafts/${key}`;

export const newDraftKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * @param {string|null} draftKey null turns auto-save off (e.g. while editing a saved product).
 * @returns {{status: 'idle'|'saving'|'saved'|'error', message: string, flush: Function, discard: Function}}
 */
export default function useProductDraft(draftKey, form, step) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState(''); // why the last save failed, when the server said
  const latest = useRef(null); // { key, body, saved }
  const queue = useRef(Promise.resolve()); // keeps saves and deletes in order
  const timer = useRef(null);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const entry = latest.current;
    if (!entry || entry.saved) return queue.current;

    setStatus('saving');
    queue.current = queue.current.then(async () => {
      if (entry.discarded) return;
      try {
        await axios.put(draftUrl(entry.key), entry.body);
        entry.saved = true;
        setMessage('');
        setStatus('saved');
      } catch (err) {
        console.error('Draft save failed:', err);
        // A reply from the server (e.g. too many drafts) is shown; no reply means the connection is down.
        setMessage(err.response?.data?.message || '');
        setStatus('error');
      }
    });
    return queue.current;
  }, []);

  useEffect(() => {
    if (!draftKey) {
      setStatus('idle');
      return undefined;
    }
    if (isPristineForm(form)) return undefined;

    latest.current = { key: draftKey, body: { data: form, step }, saved: false };
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer.current);
  }, [draftKey, form, step, flush]);

  useEffect(() => {
    const saveBeforeLeaving = () => {
      const entry = latest.current;
      if (!entry || entry.saved || entry.discarded) return;
      // keepalive lets the request finish after the page is gone.
      fetch(draftUrl(entry.key), {
        method: 'PUT',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry.body),
      }).catch(() => {});
    };

    window.addEventListener('pagehide', saveBeforeLeaving);
    return () => {
      window.removeEventListener('pagehide', saveBeforeLeaving);
      saveBeforeLeaving(); // in-app navigation unmounts without a pagehide
    };
  }, []);

  const discard = useCallback(async (key) => {
    if (latest.current?.key === key) {
      clearTimeout(timer.current);
      latest.current.discarded = true;
      latest.current = null;
    }
    await queue.current; // a save already on the wire must not bring it back
    await axios.delete(draftUrl(key));
  }, []);

  return { status, message, flush, discard };
}
