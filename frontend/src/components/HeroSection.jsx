import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, ShieldCheck, Truck, Sparkles, Leaf } from 'lucide-react';

export const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="hero-wrapper">
      <div className="hero-content-grid">
        <div>
          <div className="hero-tag">
            <Sparkles size={16} />
            <span>Direct Farm Harvest • 100% Organic</span>
          </div>

          <h1 className="hero-title">
            Fresh Fruits, Vegetables & Pulses Delivered to <span>Your Door</span>
          </h1>

          <p className="hero-subtitle">
            “Choose fresh and quality farm products and get them delivered directly to your home within hours.”
          </p>

          <div className="hero-cta-group">
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate('/shop')}
              style={{ padding: '0.85rem 2rem', fontSize: '1.05rem' }}
            >
              <ShoppingBag size={20} />
              <span>Shop Now</span>
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('/shop')}
              style={{ padding: '0.85rem 2rem', fontSize: '1.05rem' }}
            >
              <span>Explore Products</span>
              <ArrowRight size={18} />
            </button>
          </div>

          {/* Micro assurances */}
          <div style={{ display: 'flex', gap: '2rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
              <Truck size={20} color="#2e7d32" /> Same Day Delivery
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
              <ShieldCheck size={20} color="#2e7d32" /> Zero Chemicals
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>
              <Leaf size={20} color="#2e7d32" /> Direct Farmers
            </div>
          </div>
        </div>

        {/* Hero Image Graphic */}
        <div className="hero-img-wrap">
          <img
            src="https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=800&q=80"
            alt="Farm Fresh Vegetables and Fruits Basket"
            className="hero-main-img"
          />

          <div className="hero-floating-card">
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2e7d32' }}>
              <Leaf size={26} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#1e293b' }}>100% Farm Fresh</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Harvested 4 hours ago</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
