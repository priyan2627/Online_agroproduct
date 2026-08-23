import React, { useState } from 'react';
import { Heart, ShoppingBag, Zap, CheckCircle } from 'lucide-react';
import { WeightSelector, calculateWeightPrice } from './WeightSelector';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export const ProductCard = ({ product, onOpenQuickView, onShowToast }) => {
  const [selectedWeight, setSelectedWeight] = useState(1000); // Default 1 kg
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const currentPrice = calculateWeightPrice(product.price_per_kg, selectedWeight, product.discount_percent);
  const originalPrice = calculateWeightPrice(product.price_per_kg, selectedWeight, 0);

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    const res = await addToCart(product, selectedWeight, quantity);
    if (onShowToast) {
      const weightLabel = selectedWeight >= 1000 ? `${selectedWeight / 1000} kg` : `${selectedWeight} g`;
      onShowToast(`Added ${product.name} (${weightLabel}) to cart!`, 'success');
    }
  };

  const handleBuyNow = async (e) => {
    e.stopPropagation();
    await addToCart(product, selectedWeight, quantity);
    navigate('/checkout');
  };

  const toggleWishlist = (e) => {
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    if (onShowToast) {
      onShowToast(
        !isWishlisted ? `Saved ${product.name} to your Wishlist!` : `Removed ${product.name} from Wishlist.`,
        'info'
      );
    }
  };

  return (
    <div className="product-card">
      {product.discount_percent > 0 && (
        <div className="product-badge-discount">
          {product.discount_percent}% OFF
        </div>
      )}

      <button
        type="button"
        className={`product-wishlist-btn ${isWishlisted ? 'active' : ''}`}
        onClick={toggleWishlist}
        title="Save to Wishlist"
      >
        <Heart size={18} fill={isWishlisted ? '#e53935' : 'none'} />
      </button>

      <div className="product-img-wrap" onClick={() => onOpenQuickView && onOpenQuickView(product)}>
        <img
          src={product.image_url}
          alt={product.name}
          className="product-img"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
          }}
        />
      </div>

      <div className="product-info">
        <span className="product-category-tag">{product.category}</span>
        
        <h3
          className="product-name"
          onClick={() => onOpenQuickView && onOpenQuickView(product)}
        >
          {product.name}
        </h3>

        {product.freshness && (
          <span className="product-freshness">
            🌱 {product.freshness}
          </span>
        )}

        {/* PRICE CLEARLY DISPLAYED UNDER PRODUCT NAME */}
        <div className="product-price-section">
          <div className="product-price-display">
            <span className="price-main">₹{currentPrice}</span>
            <span className="price-unit">
              / {selectedWeight >= 1000 ? `${selectedWeight / 1000} kg` : `${selectedWeight} g`}
            </span>
            {product.discount_percent > 0 && (
              <span className="price-original">₹{originalPrice}</span>
            )}
          </div>
        </div>

        {/* DYNAMIC WEIGHT SELECTOR */}
        <WeightSelector
          pricePerKg={product.price_per_kg}
          selectedWeightGrams={selectedWeight}
          onSelectWeight={setSelectedWeight}
          discountPercent={product.discount_percent}
        />

        <div className="product-actions">
          <button
            type="button"
            className="btn-add-cart"
            onClick={handleAddToCart}
          >
            <ShoppingBag size={15} />
            <span>Add</span>
          </button>
          
          <button
            type="button"
            className="btn-buy-now"
            onClick={handleBuyNow}
          >
            <Zap size={15} />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
