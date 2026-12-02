// hooks/useCart.js
import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { getHex } from '@/utils/getHex';
import { StaffAccountError } from '@/utils/actionError';

export const GUEST_CART_KEY = 'medbid_guest_cart';

function readGuestCart() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(lines) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event('cartUpdated'));
}

// Guest lines store their own display snapshot (name, image, price…) when
// added via addItem(), so no catalogue lookup is needed to render them.
function hydrateGuestLine(line) {
  const mockProduct = {};

  return {
    id: line.localId,
    productId: line.productId,
    slug: line.slug || mockProduct.slug,
    name: line.name || mockProduct.name,
    image: line.image || mockProduct.images?.[0] || '/placeholder.png',
    brand: line.brand || mockProduct.brand?.name || mockProduct.brand || '',
    colorHex: getHex(line.color) || '#272930',
    colorLabel: line.color || '',
    sizeLabel: line.size === 'No Size' ? '' : (line.size || ''),
    quantity: line.quantity,
    maxQuantity: 10,
    price: line.price !== undefined ? line.price : mockProduct.price,
    salePrice: line.salePrice !== undefined ? line.salePrice : mockProduct.salePrice,
  };
}

function hydrateAuthItem(item) {
  const product = item.product || {};
  const sizeEntry = product.sizes?.find((s) => s.size === item.sizeSnapshot);

  return {
    id: item._id,
    productId: product._id,
    slug: product.slug,
    name: product.name,
    image: product.images?.[0] || '/placeholder.png',
    brand: product.brand?.name ?? product.brand ?? product.type ?? '',
    colorHex: getHex(item.colorSnapshot) || '#272930',
    colorLabel: item.colorSnapshot || '',
    sizeLabel: item.sizeSnapshot === 'No Size' ? '' : (item.sizeSnapshot || ''),
    quantity: item.quantity,
    maxQuantity: sizeEntry?.quantity || 10,
    price: product.price,
    salePrice: product.salePrice,
  };
}

// NOTE (MVP Step 1 — Frontend): Implements a real guest cart (localStorage)
// so FR-006 ("Guests ... can add, update quantity, and remove products ...
// from a cart") is actually true at the frontend layer — /api/cart
// currently 401s any unauthenticated request. Registered-customer carts
// still go through the real /api/cart -> MongoDB Cart model, unchanged.
// Server-side guest-cart persistence and "merge guest cart into account on
// login" (also required by FR-006) are Step 2/3 (Database / Backend) work —
// localStorage alone can't survive a device switch or auto-merge.
export default function useCart() {
  const { data: session, status } = useSession();
  const isStaff = session?.user?.accountType === 'admin';

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadAuthCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/cart');
      const hydrated = (res.data?.items || []).map(hydrateAuthItem).filter(Boolean);
      setItems(hydrated);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadGuestCart = useCallback(() => {
    setIsLoading(true);
    const lines = readGuestCart();
    const hydrated = lines.map(hydrateGuestLine).filter(Boolean);
    setItems(hydrated);
    setIsLoading(false);
  }, []);

  const refresh = useCallback(() => {
    if (status === 'loading') return;
    if (isStaff) {
      // Admin accounts have no bag, so there is nothing to ask for.
      setItems([]);
      setIsLoading(false);
    } else if (session) {
      loadAuthCart();
    } else {
      loadGuestCart();
    }
  }, [session, status, isStaff, loadAuthCart, loadGuestCart]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    window.addEventListener('cartUpdated', refresh);
    return () => window.removeEventListener('cartUpdated', refresh);
  }, [refresh]);

  const addItem = useCallback(async ({ productId, product, quantity = 1, size, color }) => {
    if (isStaff) throw new StaffAccountError();
    if (session) {
      await axios.post('/api/cart', { productId, quantity, size, color });
      window.dispatchEvent(new Event('cartUpdated'));
      return;
    }

    const lines = readGuestCart();
    const existingIndex = lines.findIndex(
      (line) => line.productId === productId && line.size === size && line.color === color
    );

    if (existingIndex > -1) {
      lines[existingIndex].quantity += quantity;
    } else {
      lines.push({
        localId: `guest-${productId}-${size}-${color}-${Date.now()}`,
        productId,
        quantity,
        size,
        color,
        name: product?.name,
        slug: product?.slug,
        image: product?.images?.[0] || product?.image || '/placeholder.png',
        brand: product?.brand?.name ?? product?.brand ?? product?.type ?? '',
        price: product?.price,
        salePrice: product?.salePrice,
      });
    }

    writeGuestCart(lines);
  }, [session, isStaff]);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity < 1) return;

    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );

    if (session) {
      try {
        await axios.put('/api/cart', { itemId, quantity });
        window.dispatchEvent(new Event('cartUpdated'));
      } catch (error) {
        refresh();
        throw error;
      }
      return;
    }

    const lines = readGuestCart().map((line) =>
      line.localId === itemId ? { ...line, quantity } : line
    );
    writeGuestCart(lines);
  }, [session, refresh]);

  const removeItem = useCallback(async (itemId) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));

    if (session) {
      try {
        await axios.delete('/api/cart', { data: { itemId } });
        window.dispatchEvent(new Event('cartUpdated'));
      } catch (error) {
        refresh();
        throw error;
      }
      return;
    }

    const lines = readGuestCart().filter((line) => line.localId !== itemId);
    writeGuestCart(lines);
  }, [session, refresh]);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, isLoading, isGuest: !session, itemCount, addItem, updateQuantity, removeItem, refresh };
}
