import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();

  const [cart, setCart] = useState({
    items: [],
    subtotal: 0,
    deliveryFee: 40,
    freeDeliveryThreshold: 500,
    grandTotal: 0
  });

  const [guestCart, setGuestCart] = useState(() => {
    const saved = localStorage.getItem('agro_guest_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Calculate guest cart totals
  const recalculateGuestCart = useCallback((items) => {
    let subtotal = 0;
    const formatted = items.map(item => {
      const pricePerGram = item.price_per_kg / 1000;
      const baseItemPrice = pricePerGram * item.weight_grams;
      const discountedUnitPrice = baseItemPrice * (1 - ((item.discount_percent || 0) / 100));
      const totalItemPrice = Math.round(discountedUnitPrice * item.quantity * 100) / 100;

      subtotal += totalItemPrice;
      return {
        ...item,
        unit_price_for_weight: Math.round(discountedUnitPrice * 100) / 100,
        calculated_price: totalItemPrice
      };
    });

    const threshold = 500;
    const standardFee = 40;
    const deliveryFee = subtotal >= threshold || formatted.length === 0 ? 0 : standardFee;
    const grandTotal = Math.round((subtotal + deliveryFee) * 100) / 100;

    return {
      items: formatted,
      subtotal: Math.round(subtotal * 100) / 100,
      deliveryFee,
      freeDeliveryThreshold: threshold,
      grandTotal
    };
  }, []);

  const fetchCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const res = await api.getCart();
        if (res.success) {
          setCart(res.cart);
        }
      } catch (err) {
        console.error('Error fetching backend cart:', err);
      }
    } else {
      setCart(recalculateGuestCart(guestCart));
    }
  }, [isAuthenticated, guestCart, recalculateGuestCart]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart, token]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('agro_guest_cart', JSON.stringify(guestCart));
    }
  }, [guestCart, isAuthenticated]);

  const addToCart = async (product, weightGrams = 1000, quantity = 1) => {
    if (isAuthenticated) {
      const res = await api.addToCart(product.id, weightGrams, quantity);
      if (res.success) {
        fetchCart();
      }
      return res;
    } else {
      // Guest local cart
      setGuestCart(prev => {
        const existingIndex = prev.findIndex(item => item.product_id === product.id && item.weight_grams === weightGrams);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex].quantity += quantity;
          return updated;
        } else {
          return [
            ...prev,
            {
              id: 'guest_' + Date.now() + '_' + Math.random(),
              product_id: product.id,
              product_name: product.name,
              category: product.category,
              image_url: product.image_url,
              price_per_kg: product.price_per_kg,
              unit: product.unit,
              discount_percent: product.discount_percent || 0,
              weight_grams: weightGrams,
              quantity: quantity,
              stock_quantity: product.stock_quantity
            }
          ];
        }
      });
      return { success: true, message: `${product.name} added to cart!` };
    }
  };

  const updateCartItem = async (itemId, weightGrams, quantity) => {
    if (isAuthenticated) {
      const res = await api.updateCartItem(itemId, { weight_grams: weightGrams, quantity });
      if (res.success) {
        fetchCart();
      }
      return res;
    } else {
      if (quantity <= 0) {
        removeFromCart(itemId);
      } else {
        setGuestCart(prev => prev.map(item => item.id === itemId ? { ...item, weight_grams: weightGrams, quantity: quantity } : item));
      }
      return { success: true, message: 'Cart updated' };
    }
  };

  const removeFromCart = async (itemId) => {
    if (isAuthenticated) {
      const res = await api.removeFromCart(itemId);
      if (res.success) {
        fetchCart();
      }
      return res;
    } else {
      setGuestCart(prev => prev.filter(item => item.id !== itemId));
      return { success: true, message: 'Item removed' };
    }
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      await api.clearCart();
    }
    setGuestCart([]);
    setCart({
      items: [],
      subtotal: 0,
      deliveryFee: 40,
      freeDeliveryThreshold: 500,
      grandTotal: 0
    });
  };

  const totalCartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        totalCartCount,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
