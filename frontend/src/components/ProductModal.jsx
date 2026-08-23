import React, { useState } from 'react';
import { X, ShoppingBag, Zap, Heart, CheckCircle, Shield, Truck } from 'lucide-react';
import { WeightSelector, calculateWeightPrice } from './WeightSelector';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export const ProductModal = ({ product, onClose, onShowToast }) => {
  if (!product) return null;

  const [selectedWeight, setSelectedWeight] = useState(1000); // 1 kg default
  const [quantity, setQuantity] = useState(1);
  const [isWishlist, setIsWishlist] = useState(false);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const unitPrice = calculateWeightPrice(product.price_per_kg, selectedWeight, product.discount_percent);
  const grandTotal = Math.round(unitPrice * quantity * 100) / 100;
  const originalPrice = calculateWeightPrice(product.price_per_kg, selectedWeight, 0) * quantity;

  const handleAddToCart = async () => {
    await addToCart(product, selectedWeight, quantity);
    if (onShowToast) {
      onShowToast(`Added ${quantity}x ${product.name} to cart!`, 'success');
    }
    onClose();
  };

  const handleBuyNow = async () => {
    await addToCart(product, selectedWeight, quantity);
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '780px' }}>
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', padding: '2rem' }}>
          {/* Product Image View */}
          <div style={{ borderRadius: '16px', overflow: 'hidden', background: '#f8fafc', position: 'relative' }}>
            <img
              src={product.image_url}
              alt={product.name}
              style={{ width: '100%', height: '340px', objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
              }}
            />
            {product.discount_percent > 0 && (
              <span style={{ position: 'absolute', top: 12, left: 12, background: '#e53935', color: 'white', fontWeight: 800, padding: '0.3rem 0.7rem', borderRadius: '20px', fontSize: '0.8rem' }}>
                {product.discount_percent}% OFF
              </span>
            )}
          </div>

          {/* Product Info & Controls */}
          <div>
            <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#2e7d32', fontWeight: 700, letterSpacing: '0.05em' }}>
              {product.category}
            </span>

            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.3rem 0 0.6rem', lineHeight: 1.2 }}>
              {product.name}
            </h2>

            {product.freshness && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#dcfce7', color: '#15803d', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '1rem' }}>
                🌱 {product.freshness}
              </div>
            )}

            <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.2rem', lineHeight: 1.5 }}>
              {product.description || 'Sourced directly from certified organic local farms. Strictly no artificial wax or preservatives applied.'}
            </p>

            {/* Price Per KG Base Indicator */}
            <div style={{ background: '#f4fbf7', padding: '0.8rem 1rem', borderRadius: '12px', border: '1px solid #c8e6c9', marginBottom: '1.2rem' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Base Farm Rate:</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1b5e20' }}>
                ₹{product.price_per_kg} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>per kg</span>
              </div>
            </div>

            {/* Weight Option Selector */}
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                Select Weight / Pack Size:
              </label>
              <WeightSelector
                pricePerKg={product.price_per_kg}
                selectedWeightGrams={selectedWeight}
                onSelectWeight={setSelectedWeight}
                discountPercent={product.discount_percent}
              />
            </div>

            {/* Quantity Selector & Total Price Calculation */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '1.5rem 0 1.2rem', padding: '0.8rem 0', borderTop: '1px dashed #e2e8f0', borderBottom: '1px dashed #e2e8f0' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>Quantity</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.3rem' }}>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#e2e8f0', fontWeight: 700 }}
                  >
                    -
                  </button>
                  <span style={{ fontWeight: 800, fontSize: '1.1rem', minWidth: '24px', textAlign: 'center' }}>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#e2e8f0', fontWeight: 700 }}
                  >
                    +
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>Calculated Total</span>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2e7d32', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{grandTotal}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <button type="button" className="btn-secondary" onClick={handleAddToCart}>
                <ShoppingBag size={18} />
                <span>Add to Cart</span>
              </button>

              <button type="button" className="btn-primary" onClick={handleBuyNow}>
                <Zap size={18} />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
