import React from 'react';
import { Leaf, ShieldCheck, Heart, Users, Award } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="section-container">
      <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '3.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#2e7d32', fontWeight: 800, fontSize: '0.9rem', background: '#e8f5e9', padding: '0.4rem 1.2rem', borderRadius: '20px', marginBottom: '1rem' }}>
          🌱 OUR STORY & MISSION
        </div>
        <h1 style={{ fontSize: '2.8rem', fontWeight: 800 }}>About Agro Web</h1>
        <p style={{ color: '#64748b', fontSize: '1.15rem', marginTop: '0.6rem', lineHeight: '1.6' }}>
          Agro Web was founded with a singular mission: to eliminate chemical-laden store produce by connecting organic Indian farmers directly with household kitchens.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center', marginBottom: '4rem' }}>
        <img
          src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80"
          alt="Organic Farm Harvest"
          style={{ width: '100%', height: '360px', objectFit: 'cover', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}
        />
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem', color: '#1b5e20' }}>
            Fresh from Farm to Your Doorstep
          </h2>
          <p style={{ color: '#475569', lineHeight: '1.7', marginBottom: '1rem' }}>
            Traditional supply chains involve up to 5 middlemen, resulting in delayed harvests, artificial chemical ripening, and inflated consumer pricing.
          </p>
          <p style={{ color: '#475569', lineHeight: '1.7' }}>
            With Agro Web, every piece of fruit, vegetable, or pulse is harvested early in the morning and delivered directly to your doorstep in eco-crates within hours.
          </p>
        </div>
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🌱</div>
          <h4 style={{ fontWeight: 800 }}>100% Organic</h4>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>Pesticide and wax free</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">👨‍🌾</div>
          <h4 style={{ fontWeight: 800 }}>Empowering Farmers</h4>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>Fair income directly to growers</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🚚</div>
          <h4 style={{ fontWeight: 800 }}>Express Delivery</h4>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>Same day delivery guaranteed</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📦</div>
          <h4 style={{ fontWeight: 800 }}>Eco Packaging</h4>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>Recyclable protective crates</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⭐</div>
          <h4 style={{ fontWeight: 800 }}>Top Quality</h4>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>Strict quality grading</p>
        </div>
      </div>
    </div>
  );
};
