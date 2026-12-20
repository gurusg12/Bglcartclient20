import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { getApiError } from '../utils/format';

const GUEST_CART_KEY = 'bglcart_guest_cart';
const COMPARE_KEY = 'bglcart_compare_ids';

const StoreContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], item_count: 0, subtotal_paise: 0, shipping_fee_paise: 0, tax_paise: 0, total_paise: 0 });
  const [guestItems, setGuestItems] = useState(() => readStorage(GUEST_CART_KEY, []));
  const [wishlist, setWishlist] = useState([]);
  const [compareIds, setCompareIds] = useState(() => readStorage(COMPARE_KEY, []));
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      const subtotal = guestItems.reduce((sum, i) => sum + (i.effective_price_paise * i.quantity), 0);
      const shipping = guestItems.length === 0 ? 0 : subtotal >= 249900 ? 0 : 9900;
      const tax = Math.round(subtotal * 0.12);
      setCart({
        items: guestItems,
        item_count: guestItems.reduce((sum, i) => sum + i.quantity, 0),
        subtotal_paise: subtotal,
        savings_paise: 0,
        shipping_fee_paise: shipping,
        free_shipping_threshold_paise: 249900,
        tax_percent: 12,
        tax_paise: tax,
        total_paise: subtotal + shipping + tax,
      });
      return;
    }
    try {
      const res = await api.get('/cart');
      setCart(res.data.data);
    } catch {
      // Ignore unauthorized
    }
  }, [isAuthenticated, guestItems]);

  const loadWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    try {
      const res = await api.get('/wishlist');
      setWishlist(res.data.data || []);
    } catch {
      setWishlist([]);
    }
  }, [isAuthenticated]);

  const loadNotificationsCount = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const res = await api.get('/notifications');
      setUnreadNotifications(res.data.data?.unread_count || 0);
    } catch {
      // Ignore
    }
  }, [isAuthenticated]);

  // Merge guest cart into DB on login
  useEffect(() => {
    async function syncAfterLogin() {
      if (isAuthenticated && guestItems.length > 0) {
        try {
          await api.post('/cart/merge', {
            items: guestItems.map((i) => ({
              product_id: i.product_id,
              variant_id: i.variant_id || null,
              quantity: i.quantity,
            })),
          });
          setGuestItems([]);
          localStorage.removeItem(GUEST_CART_KEY);
        } catch {
          // Ignore merge failures
        }
      }
      await Promise.all([loadCart(), loadWishlist(), loadNotificationsCount()]);
    }
    syncAfterLogin();
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
      loadCart();
    }
  }, [guestItems, isAuthenticated, loadCart]);

  useEffect(() => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
  }, [compareIds]);

  const addToCart = useCallback(async (product, quantity = 1, variant = null) => {
    if (!isAuthenticated) {
      setGuestItems((prev) => {
        const keyVid = variant?.id || null;
        const idx = prev.findIndex((i) => i.product_id === product.id && (i.variant_id || null) === keyVid);
        const unitPrice = (product.effective_price_paise ?? product.discount_price_paise ?? product.price_paise) + (variant?.price_paise_delta || 0);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity, line_total_paise: unitPrice * (next[idx].quantity + quantity) };
          return next;
        }
        return [
          ...prev,
          {
            id: `guest-${product.id}-${keyVid || 'base'}`,
            product_id: product.id,
            variant_id: keyVid,
            variant_name: variant?.variant_name || '',
            quantity,
            name: product.name,
            slug: product.slug,
            brand: product.brand,
            seller_name: product.seller_name,
            primary_image: product.primary_image,
            effective_price_paise: unitPrice,
            unit_price_paise: unitPrice,
            line_total_paise: unitPrice * quantity,
            available_stock: variant?.stock_quantity ?? product.stock_quantity,
          },
        ];
      });
      toast.success(`Added ${product.name} to bag`);
      setCartOpen(true);
      return;
    }

    try {
      const res = await api.post('/cart/items', {
        product_id: product.id,
        variant_id: variant?.id || null,
        quantity,
      });
      setCart(res.data.data);
      toast.success(`Added ${product.name} to bag`);
      setCartOpen(true);
    } catch (err) {
      toast.error(getApiError(err));
    }
  }, [isAuthenticated]);

  const updateCartQty = useCallback(async (item, quantity) => {
    if (quantity < 1) return;
    if (!isAuthenticated) {
      setGuestItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, quantity, line_total_paise: i.unit_price_paise * quantity } : i))
      );
      return;
    }
    try {
      const res = await api.put(`/cart/items/${item.id}`, { quantity });
      setCart(res.data.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  }, [isAuthenticated]);

  const removeCartItem = useCallback(async (item) => {
    if (!isAuthenticated) {
      setGuestItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success('Removed from bag');
      return;
    }
    try {
      const res = await api.delete(`/cart/items/${item.id}`);
      setCart(res.data.data);
      toast.success('Removed from bag');
    } catch (err) {
      toast.error(getApiError(err));
    }
  }, [isAuthenticated]);

  const toggleWishlist = useCallback(async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your wishlist.');
      return false;
    }
    try {
      const res = await api.post('/wishlist/toggle', { product_id: productId });
      await loadWishlist();
      toast.success(res.data.data.saved ? 'Saved to wishlist' : 'Removed from wishlist');
      return res.data.data.saved;
    } catch (err) {
      toast.error(getApiError(err));
      return false;
    }
  }, [isAuthenticated, loadWishlist]);

  const toggleCompare = useCallback((productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        toast.success('Removed from comparison');
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        toast.error('You can compare up to 4 products at a time.');
        return prev;
      }
      toast.success('Added to comparison');
      return [...prev, productId];
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        compareIds,
        unreadNotifications,
        cartOpen,
        setCartOpen,
        loadCart,
        loadWishlist,
        loadNotificationsCount,
        addToCart,
        updateCartQty,
        removeCartItem,
        toggleWishlist,
        toggleCompare,
        clearCompare: () => setCompareIds([]),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
