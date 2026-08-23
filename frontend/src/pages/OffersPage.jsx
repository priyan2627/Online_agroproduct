import React, { useState, useEffect } from 'react';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { api } from '../services/api';
import { Tag, Sparkles } from 'lucide-react';

export const OffersPage = ({ onShowToast }) => {
  const [offers, setOffers] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await api.getOffers();
        if (res.success) {
          setOffers(res.offers);
        }
      } catch (err) {
        console.error('Error fetching offers:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  return (
    <div className="section-container">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#fff3e0', color: '#f57c00', fontWeight: 800, padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.85rem', marginBottom: '0.8rem' }}>
          <Sparkles size={16} /> SPECIAL DEALS & DISCOUNT COMBOS
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Exclusive Farm Offers 🏷️</h1>
        <p style={{ color: '#64748b' }}>Enjoy discounted prices on fresh seasonal fruits, vegetables, and organic pulses</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading active promos...</div>
      ) : (
        <div className="product-grid">
          {offers.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenQuickView={setSelectedProduct}
              onShowToast={onShowToast}
            />
          ))}
        </div>
      )}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
};
