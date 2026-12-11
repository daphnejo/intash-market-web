import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {catalogService} from '../services/catalogService';
import {DEMO_DEFAULT_USER, storageService} from '../services/storageService';
import {
  CartItem,
  DeliveryMethodId,
  DemoUser,
  Order,
  OrderItemSnapshot,
  PaymentMethodId,
  SavedAddress,
} from '../types';
import {useSettings} from './SettingsContext';

interface PlaceOrderInput {
  customerInfo: {
    fullName: string;
    phone: string;
    email?: string;
  };
  shippingAddress: {
    region: string;
    district: string;
    address: string;
    instructions?: string;
  };
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
}

interface StoreContextValue {
  cart: CartItem[];
  savedForLater: CartItem[];
  cartCount: number;
  cartSubtotalUsd: number;
  cartDiscountUsd: number;
  favorites: string[];
  favoriteCount: number;
  recentlyViewed: string[];
  recentSearches: string[];
  currentUser: DemoUser | null;
  orders: Order[];
  addToCart: (productId: string, variantId?: string, quantity?: number) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  saveItemForLater: (productId: string, variantId: string) => void;
  moveSavedToCart: (productId: string, variantId: string) => void;
  removeSavedItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  recordProductView: (productId: string) => void;
  addSearchHistory: (term: string) => void;
  clearSearchHistory: () => void;
  signInDemo: (email: string, password: string) => {ok: boolean; error?: string};
  quickDemoSignIn: () => void;
  signUpDemo: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => {ok: boolean; error?: string};
  signOutDemo: () => void;
  updateProfile: (data: {fullName: string; phone: string; email: string}) => void;
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (addressId: string) => void;
  placeDemoOrder: (input: PlaceOrderInput) => Order;
  cancelOrder: (orderId: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const DELIVERY_FEES_USD: Record<DeliveryMethodId, number> = {
  standard: 0,
  express: 8,
  pickup: 0,
};

export const StoreProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {t, currency, showToast} = useSettings();

  const [cart, setCart] = useState<CartItem[]>(() => storageService.getCart());
  const [savedForLater, setSavedForLater] = useState<CartItem[]>(() =>
    storageService.getSavedForLater(),
  );
  const [favorites, setFavorites] = useState<string[]>(() => storageService.getFavorites());
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    storageService.getRecentViewed(),
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    storageService.getRecentSearches(),
  );
  const [users, setUsers] = useState<Array<DemoUser & {password: string}>>(() =>
    storageService.getUsers(),
  );
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    storageService.getSessionUserId(),
  );
  const [orders, setOrders] = useState<Order[]>(() => storageService.getOrders());

  useEffect(() => storageService.setCart(cart), [cart]);
  useEffect(() => storageService.setSavedForLater(savedForLater), [savedForLater]);
  useEffect(() => storageService.setFavorites(favorites), [favorites]);
  useEffect(() => storageService.setRecentViewed(recentlyViewed), [recentlyViewed]);
  useEffect(() => storageService.setRecentSearches(recentSearches), [recentSearches]);
  useEffect(() => storageService.setUsers(users), [users]);
  useEffect(() => storageService.setSessionUserId(sessionUserId), [sessionUserId]);
  useEffect(() => storageService.setOrders(orders), [orders]);

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    const found = users.find((u) => u.id === sessionUserId);
    if (!found) return null;
    const {password: _pw, ...safeUser} = found;
    return safeUser;
  }, [sessionUserId, users]);

  const addToCart = useCallback(
    (productId: string, variantId?: string, quantity = 1) => {
      const product = catalogService.getProductById(productId);
      if (!product || !product.inStock) return;
      const targetVariantId = variantId || product.variants[0]?.id || 'default';

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.variantId === targetVariantId,
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(product.stockCount, next[idx].quantity + quantity),
          };
          return next;
        }
        return [
          ...prev,
          {
            productId,
            variantId: targetVariantId,
            quantity: Math.min(product.stockCount, Math.max(1, quantity)),
          },
        ];
      });
      showToast(t.toasts.addedToCart, 'success');
    },
    [showToast, t.toasts.addedToCart],
  );

  const updateCartQty = useCallback((productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variantId === variantId)),
      );
      return;
    }
    const product = catalogService.getProductById(productId);
    const maxStock = product?.stockCount || 99;
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? {...item, quantity: Math.min(maxStock, quantity)}
          : item,
      ),
    );
  }, []);

  const removeFromCart = useCallback(
    (productId: string, variantId: string) => {
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variantId === variantId)),
      );
      showToast(t.toasts.removedFromCart, 'info');
    },
    [showToast, t.toasts.removedFromCart],
  );

  const saveItemForLater = useCallback(
    (productId: string, variantId: string) => {
      setCart((prev) => {
        const target = prev.find(
          (i) => i.productId === productId && i.variantId === variantId,
        );
        if (target) {
          setSavedForLater((saved) => {
            const exists = saved.some(
              (s) => s.productId === productId && s.variantId === variantId,
            );
            return exists ? saved : [...saved, target];
          });
        }
        return prev.filter((i) => !(i.productId === productId && i.variantId === variantId));
      });
      showToast(t.toasts.savedForLater, 'info');
    },
    [showToast, t.toasts.savedForLater],
  );

  const moveSavedToCart = useCallback(
    (productId: string, variantId: string) => {
      setSavedForLater((prev) => {
        const target = prev.find(
          (i) => i.productId === productId && i.variantId === variantId,
        );
        if (target) {
          addToCart(target.productId, target.variantId, target.quantity);
        }
        return prev.filter((i) => !(i.productId === productId && i.variantId === variantId));
      });
    },
    [addToCart],
  );

  const removeSavedItem = useCallback((productId: string, variantId: string) => {
    setSavedForLater((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId)),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleFavorite = useCallback(
    (productId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? t.toasts.removedFromFav : t.toasts.addedToFav, 'info');
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast, t.toasts.addedToFav, t.toasts.removedFromFav],
  );

  const isFavorite = useCallback(
    (productId: string) => favorites.includes(productId),
    [favorites],
  );

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const addSearchHistory = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((q) => q !== clean)].slice(0, 6));
  }, []);

  const clearSearchHistory = useCallback(() => setRecentSearches([]), []);

  const signInDemo = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const found = users.find(
        (u) => u.email.toLowerCase() === normalized && u.password === password,
      );
      if (!found) {
        return {ok: false, error: t.account.authErrorCredentials};
      }
      setSessionUserId(found.id);
      showToast(t.toasts.signedIn, 'success');
      return {ok: true};
    },
    [showToast, t.account.authErrorCredentials, t.toasts.signedIn, users],
  );

  const quickDemoSignIn = useCallback(() => {
    const demoExists = users.some((u) => u.id === DEMO_DEFAULT_USER.id);
    if (!demoExists) {
      setUsers((prev) => [{...DEMO_DEFAULT_USER, password: 'demo1234'}, ...prev]);
    }
    setSessionUserId(DEMO_DEFAULT_USER.id);
    showToast(t.toasts.signedIn, 'success');
  }, [showToast, t.toasts.signedIn, users]);

  const signUpDemo = useCallback(
    (data: {fullName: string; email: string; phone: string; password: string}) => {
      const newUser: DemoUser & {password: string} = {
        id: `demo-user-${Date.now()}`,
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        password: data.password,
        createdAt: new Date().toISOString(),
        addresses: [],
      };
      setUsers((prev) => [newUser, ...prev]);
      setSessionUserId(newUser.id);
      showToast(t.toasts.signedUp, 'success');
      return {ok: true};
    },
    [showToast, t.toasts.signedUp],
  );

  const signOutDemo = useCallback(() => {
    setSessionUserId(null);
    showToast(t.toasts.signedOut, 'info');
  }, [showToast, t.toasts.signedOut]);

  const updateProfile = useCallback(
    (data: {fullName: string; phone: string; email: string}) => {
      if (!sessionUserId) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === sessionUserId
            ? {...u, fullName: data.fullName, phone: data.phone, email: data.email}
            : u,
        ),
      );
      showToast(t.toasts.profileUpdated, 'success');
    },
    [sessionUserId, showToast, t.toasts.profileUpdated],
  );

  const addAddress = useCallback(
    (address: Omit<SavedAddress, 'id'>) => {
      if (!sessionUserId) return;
      const nextAddr: SavedAddress = {
        ...address,
        id: `addr-${Date.now()}`,
      };
      setUsers((prev) =>
        prev.map((u) =>
          u.id === sessionUserId
            ? {...u, addresses: [nextAddr, ...u.addresses]}
            : u,
        ),
      );
      showToast(t.toasts.addressAdded, 'success');
    },
    [sessionUserId, showToast, t.toasts.addressAdded],
  );

  const removeAddress = useCallback(
    (addressId: string) => {
      if (!sessionUserId) return;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === sessionUserId
            ? {...u, addresses: u.addresses.filter((a) => a.id !== addressId)}
            : u,
        ),
      );
    },
    [sessionUserId],
  );

  const {cartCount, cartSubtotalUsd, cartDiscountUsd} = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let discount = 0;

    for (const item of cart) {
      const product = catalogService.getProductById(item.productId);
      if (!product) continue;
      const variant =
        product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const unitPrice = product.priceUsd + (variant?.priceDeltaUsd || 0);
      const origPrice = product.originalPriceUsd
        ? product.originalPriceUsd + (variant?.priceDeltaUsd || 0)
        : unitPrice;

      count += item.quantity;
      subtotal += unitPrice * item.quantity;
      discount += Math.max(0, origPrice - unitPrice) * item.quantity;
    }

    return {cartCount: count, cartSubtotalUsd: subtotal, cartDiscountUsd: discount};
  }, [cart]);

  const placeDemoOrder = useCallback(
    (input: PlaceOrderInput): Order => {
      const snapshots: OrderItemSnapshot[] = [];
      let subtotal = 0;
      let discount = 0;

      for (const item of cart) {
        const product = catalogService.getProductById(item.productId);
        if (!product) continue;
        const variant =
          product.variants.find((v) => v.id === item.variantId) || product.variants[0];
        const unitPrice = product.priceUsd + (variant?.priceDeltaUsd || 0);
        const origPrice = product.originalPriceUsd
          ? product.originalPriceUsd + (variant?.priceDeltaUsd || 0)
          : unitPrice;

        subtotal += unitPrice * item.quantity;
        discount += Math.max(0, origPrice - unitPrice) * item.quantity;

        snapshots.push({
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          variantName: variant?.name || {uz: 'Standart', ru: 'Стандарт', en: 'Standard'},
          visualType: product.visualType,
          colorHex: variant?.colorHex,
          unitPriceUsd: unitPrice,
          quantity: item.quantity,
        });
      }

      const deliveryFeeUsd = DELIVERY_FEES_USD[input.deliveryMethod];
      const orderNum = `INT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        userId: sessionUserId,
        createdAt: new Date().toISOString(),
        status: 'confirmed',
        items: snapshots,
        customerInfo: input.customerInfo,
        shippingAddress: input.shippingAddress,
        deliveryMethod: input.deliveryMethod,
        paymentMethod: input.paymentMethod,
        subtotalUsd: subtotal,
        discountUsd: discount,
        deliveryFeeUsd,
        totalUsd: subtotal + deliveryFeeUsd,
        currencyAtOrder: currency,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      return newOrder;
    },
    [cart, currency, sessionUserId],
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? {...o, status: 'cancelled'} : o)),
      );
      showToast(t.toasts.orderCancelled, 'info');
    },
    [showToast, t.toasts.orderCancelled],
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        savedForLater,
        cartCount,
        cartSubtotalUsd,
        cartDiscountUsd,
        favorites,
        favoriteCount: favorites.length,
        recentlyViewed,
        recentSearches,
        currentUser,
        orders,
        addToCart,
        updateCartQty,
        removeFromCart,
        saveItemForLater,
        moveSavedToCart,
        removeSavedItem,
        clearCart,
        toggleFavorite,
        isFavorite,
        recordProductView,
        addSearchHistory,
        clearSearchHistory,
        signInDemo,
        quickDemoSignIn,
        signUpDemo,
        signOutDemo,
        updateProfile,
        addAddress,
        removeAddress,
        placeDemoOrder,
        cancelOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
