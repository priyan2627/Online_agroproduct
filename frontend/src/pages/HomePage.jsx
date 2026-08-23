import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { api } from '../services/api';
import { Leaf, Truck, ShieldCheck, DollarSign, Award, ArrowRight, Star, Send } from 'lucide-react';

export const HomePage = ({ onShowToast }) => {
  const [fruits, setFruits] = useState([]);
  const [vegetables, setVegetables] = useState([]);
  const [pulses, setPulses] = useState([]);
  const [offers, setOffers] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [fruitsRes, vegRes, pulsesRes, offersRes] = await Promise.all([
          api.getProducts({ category: 'fruits' }),
          api.getProducts({ category: 'vegetables' }),
          api.getProducts({ category: 'pulses' }),
          api.getOffers()
        ]);

        if (fruitsRes.success) setFruits(fruitsRes.products.slice(0, 4));
        if (vegRes.success) setVegetables(vegRes.products.slice(0, 4));
        if (pulsesRes.success) setPulses(pulsesRes.products.slice(0, 4));
        if (offersRes.success) setOffers(offersRes.offers.slice(0, 3));
      } catch (err) {
        console.error('Error loading homepage produce:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      if (onShowToast) onShowToast('Thank you for subscribing to Agro Web fresh deals!', 'success');
      setNewsletterEmail('');
    }
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Categories Grid */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Explore Categories</h2>
            <p className="section-subtitle">Freshly harvested organic farm produce grouped by category</p>
          </div>
        </div>

        <div className="category-grid">
          <div className="category-card" onClick={() => navigate('/shop?category=fruits')}>
            <div className="category-icon-bg">🍎</div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Fresh Fruits</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.2rem' }}>Apples, Mangoes, Bananas & More</p>
              <span style={{ color: '#2e7d32', fontWeight: 700, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.5rem' }}>
                Shop Fruits <ArrowRight size={14} />
              </span>
            </div>
          </div>

          <div className="category-card" onClick={() => navigate('/shop?category=vegetables')}>
            <div className="category-icon-bg">🥦</div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Organic Vegetables</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.2rem' }}>Tomatoes, Potatoes, Carrots & Greens</p>
              <span style={{ color: '#2e7d32', fontWeight: 700, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.5rem' }}>
                Shop Vegetables <ArrowRight size={14} />
              </span>
            </div>
          </div>

          <div className="category-card" onClick={() => navigate('/shop?category=pulses')}>
            <div className="category-icon-bg">🫘</div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Premium Pulses</h3>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.2rem' }}>Toor Dal, Moong, Chana & Lentils</p>
              <span style={{ color: '#2e7d32', fontWeight: 700, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.5rem' }}>
                Shop Pulses <ArrowRight size={14} />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Popular Fruits */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Popular Fruits 🍎</h2>
            <p className="section-subtitle">Juicy, naturally ripened fresh fruits delivered to your doorstep</p>
          </div>
          <Link to="/shop?category=fruits" className="btn-outline">
            View All Fruits
          </Link>
        </div>

        <div className="product-grid">
          {fruits.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenQuickView={setSelectedProduct}
              onShowToast={onShowToast}
            />
          ))}
        </div>
      </section>

      {/* 4. Fresh Vegetables */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Fresh Vegetables 🥕</h2>
            <p className="section-subtitle">Chemical-free vegetables picked fresh every morning</p>
          </div>
          <Link to="/shop?category=vegetables" className="btn-outline">
            View All Vegetables
          </Link>
        </div>

        <div className="product-grid">
          {vegetables.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenQuickView={setSelectedProduct}
              onShowToast={onShowToast}
            />
          ))}
        </div>
      </section>

      {/* 5. Premium Pulses */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Premium Pulses & Dals 🫘</h2>
            <p className="section-subtitle">Unpolished, high-protein organic pulses for healthy cooking</p>
          </div>
          <Link to="/shop?category=pulses" className="btn-outline">
            View All Pulses
          </Link>
        </div>

        <div className="product-grid">
          {pulses.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenQuickView={setSelectedProduct}
              onShowToast={onShowToast}
            />
          ))}
        </div>
      </section>

      {/* 6. Special Offers Banner */}
      <section style={{ background: 'linear-gradient(135deg, #1b5e20, #2e7d32)', color: 'white', padding: '4rem 1.5rem', margin: '4rem 0' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
          <div>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 700 }}>
              LIMITED TIME PROMOTION
            </span>
            <h2 style={{ fontSize: '2.5rem', color: 'white', margin: '0.6rem 0' }}>Fresh Farm Combos Up to 15% OFF</h2>
            <p style={{ color: '#e8f5e9', fontSize: '1.1rem', maxWidth: '600px' }}>
              Order your weekly fresh fruit or vegetable basket and get free doorstep delivery on all orders over ₹500!
            </p>
          </div>
          <button type="button" className="btn-primary" style={{ background: 'white', color: '#2e7d32', padding: '1rem 2.2rem', fontSize: '1.1rem' }} onClick={() => navigate('/offers')}>
            Explore Offers 🏷️
          </button>
        </div>
      </section>

      {/* 7. Why Choose Agro Web */}
      <section className="section-container">
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 className="section-title">Why Choose Agro Web?</h2>
          <p className="section-subtitle">Guaranteed farm freshness and trust in every delivery</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🌱</div>
            <h4 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.3rem' }}>Farm Fresh</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Harvested daily from local organic farms</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🚚</div>
            <h4 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.3rem' }}>Fast Delivery</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Doorstep delivery within hours</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🥬</div>
            <h4 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.3rem' }}>Quality Products</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Handpicked & quality certified produce</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h4 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.3rem' }}>Fair Prices</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Best market rates without middleman markup</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h4 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.3rem' }}>Secure Payments</h4>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>UPI, Cards, Netbanking & Cash on Delivery</p>
          </div>
        </div>
      </section>

      {/* 8. How It Works */}
      <section style={{ background: '#ffffff', padding: '4rem 1.5rem', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="section-container" style={{ margin: 0 }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Get fresh farm produce delivered in 4 simple steps</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem' }}>
            {[
              { step: '1', title: 'Choose Products', desc: 'Select fresh fruits, vegetables or pulses.' },
              { step: '2', title: 'Add to Cart', desc: 'Choose your required weight (250g, 500g, 1kg) and quantity.' },
              { step: '3', title: 'Make Payment', desc: 'Pay securely using UPI, card, or Cash on Delivery.' },
              { step: '4', title: 'Get Delivery', desc: 'Receive fresh organic products right at your doorstep.' }
            ].map(item => (
              <div key={item.step} style={{ textAlign: 'center', padding: '1.5rem', borderRadius: '16px', background: '#f4fbf7', border: '1px solid #c8e6c9' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#2e7d32', color: 'white', fontWeight: 800, fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                  {item.step}
                </div>
                <h4 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.4rem' }}>{item.title}</h4>
                <p style={{ fontSize: '0.88rem', color: '#64748b' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Customer Reviews */}
      <section className="section-container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 className="section-title">What Our Customers Say</h2>
          <p className="section-subtitle">Thousands of happy households trust Agro Web for daily farm fresh produce</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.8rem' }}>
          {[
            { name: 'Ananya Roy', city: 'Bengaluru', comment: 'The Shimla apples and Alphonso mangoes arrived in crisp condition! Outstanding quality and quick delivery.', rating: 5 },
            { name: 'Vikram Mehta', city: 'Mumbai', comment: 'Loved the weight selector options (250g, 500g, 1kg). Price calculation is transparent and pulses cook so well.', rating: 5 },
            { name: 'Pooja Sharma', city: 'Delhi NCR', comment: 'No artificial polish on Toor Dal and the spinach was plucked fresh! Delivery executive was polite too.', rating: 5 }
          ].map((rev, idx) => (
            <div key={idx} style={{ background: 'white', padding: '1.8rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', gap: '0.2rem', color: '#f57c00', marginBottom: '0.8rem' }}>
                {[...Array(rev.rating)].map((_, i) => <Star key={i} size={18} fill="#f57c00" />)}
              </div>
              <p style={{ color: '#334155', fontStyle: 'italic', fontSize: '0.95rem', marginBottom: '1.2rem' }}>
                "{rev.comment}"
              </p>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#1e293b' }}>{rev.name}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{rev.city}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Newsletter */}
      <section style={{ background: '#e8f5e9', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#1b5e20', marginBottom: '0.5rem' }}>Subscribe to Fresh Updates</h2>
          <p style={{ color: '#2e7d32', marginBottom: '1.5rem' }}>Get weekly seasonal harvest alerts & exclusive promo discounts!</p>
          <form onSubmit={handleNewsletterSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="email"
              placeholder="Enter your email address"
              required
              className="form-input"
              style={{ borderRadius: '30px', padding: '0.8rem 1.4rem' }}
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
            />
            <button type="submit" className="btn-primary" style={{ borderRadius: '30px', flexShrink: 0, padding: '0.8rem 1.6rem' }}>
              <Send size={16} /> Subscribe
            </button>
          </form>
        </div>
      </section>

      {/* Product Detail Modal */}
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
