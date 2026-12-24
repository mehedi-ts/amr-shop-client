'use client';

import { createContext, useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  addCartItem,
  clearCart as clearCartApi,
  getCart,
  removeCartItem,
  updateCartItem,
} from '@/services/cart.service';

export const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  subtotal: 0,
  itemCount: 0,
};

export function CartProvider({ children }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }

    setLoading(true);
    setError('');
    try {
      const data = await getCart();
      setCart(data || EMPTY_CART);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to load cart');
      return EMPTY_CART;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (authLoading || !isAuthenticated || !user) {
      return;
    }

    let isMounted = true;
    const loadUserCart = async () => {
      try {
        const data = await getCart();
        if (isMounted) {
          setCart(data || EMPTY_CART);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load cart');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadUserCart();

    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated, user]);

  const activeCart = isAuthenticated && user ? cart : EMPTY_CART;

  const addItem = async (productId, quantity = 1) => {
    const updated = await addCartItem({ productId, quantity });
    setCart(updated || EMPTY_CART);
    return updated;
  };

  const updateItem = async (productId, quantity) => {
    const updated = await updateCartItem(productId, quantity);
    setCart(updated || EMPTY_CART);
    return updated;
  };

  const removeItem = async (productId) => {
    const updated = await removeCartItem(productId);
    setCart(updated || EMPTY_CART);
    return updated;
  };

  const clearAll = async () => {
    const updated = await clearCartApi();
    setCart(updated || EMPTY_CART);
    return updated;
  };

  const value = {
    cart: activeCart,
    items: activeCart.items || [],
    subtotal: activeCart.subtotal || 0,
    itemCount: activeCart.itemCount || 0,
    loading,
    error: isAuthenticated && user ? error : '',
    refreshCart,
    addItem,
    updateItem,
    removeItem,
    clearAll,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
