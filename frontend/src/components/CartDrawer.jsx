import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartDrawer = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const { cart, updateCartItem, removeFromCart } = useCart();
  const navigate = useNavigate();

  const handleProceedCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  const amountForFreeDelivery = Math.max(0, cart.freeDeliveryThreshold - cart.subtotal);
  const progressPercent = Math.min(100, (cart.subtotal / cart.freeDeliveryThreshold) * 100);

  return (
    <div className="modal-overlay" onClick={onClose} style={{ justifyContent: 'flex-end', padding: 0 }}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '460px',
          height: '100vh',
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShoppingBag size={22} color="#2e7d32" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Your Cart ({cart.items.length})</h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={18} />
          </button>
        </div>

        {/* Free Delivery Banner */}
        <div style={{ background: '#f4fbf7', padding: '0.85rem 1.5rem', borderBottom: '1px solid #e8f5e9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#1b5e20', marginBottom: '0.4rem' }}>
            <Truck size={16} />
            {amountForFreeDelivery > 0 ? (
              <span>Add <strong>₹{amountForFreeDelivery}</strong> more for FREE Delivery!</span>
            ) : (
              <span>🎉 Congratulations! You've unlocked FREE Delivery!</span>
            )}
          </div>
          <div style={{ width: '100%', height: '6px', background: '#c8e6c9', borderRadius: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: '#2e7d32', transition: 'width 0.3s' }}></div>
          </div>
        </div>

        {/* Cart Items List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.5rem' }}>
          {cart.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
              <h4 style={{ fontSize: '1.1rem', color: '#334155' }}>Your cart is empty</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginTop: '0.3rem' }}>Browse our fresh produce catalog and add products!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {cart.items.map((item) => {
                const weightLabel = item.weight_grams >= 1000 ? `${item.weight_grams / 1000} kg` : `${item.weight_grams} g`;
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      background: '#f8fafc',
                      padding: '0.85rem',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      alignItems: 'center'
                    }}
                  >
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      style={{ width: '64px', height: '64px', borderRadius: '10px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
                      }}
                    />

                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>{item.product_name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.1rem 0' }}>
                        Pack: <strong style={{ color: '#2e7d32' }}>{weightLabel}</strong>
                      </div>
                      <div style={{ fontWeight: 800, color: '#2e7d32', fontSize: '1rem' }}>
                        ₹{item.calculated_price}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0.1rem 0.3rem' }}>
                        <button
                          type="button"
                          onClick={() => updateCartItem(item.id, item.weight_grams, item.quantity - 1)}
                          style={{ background: 'none', border: 'none', fontWeight: 700, width: '20px', cursor: 'pointer' }}
                        >
                          -
                        </button>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '16px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartItem(item.id, item.weight_grams, item.quantity + 1)}
                          style={{ background: 'none', border: 'none', fontWeight: 700, width: '20px', cursor: 'pointer' }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Totals & Checkout */}
        {cart.items.length > 0 && (
          <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid #e2e8f0', background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.9rem', color: '#64748b' }}>
              <span>Subtotal</span>
              <span>₹{cart.subtotal}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem', fontSize: '0.9rem', color: '#64748b' }}>
              <span>Delivery Charge</span>
              <span>{cart.deliveryFee === 0 ? <strong style={{ color: '#2e7d32' }}>FREE</strong> : `₹${cart.deliveryFee}`}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.2rem', fontSize: '1.25rem', fontWeight: 800, color: '#1e293b' }}>
              <span>Grand Total</span>
              <span style={{ color: '#2e7d32' }}>₹{cart.grandTotal}</span>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', padding: '0.85rem' }}
              onClick={handleProceedCheckout}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
