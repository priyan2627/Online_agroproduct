import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Phone, Mail, MapPin, ShieldCheck, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{ background: '#0f172a', color: '#94a3b8', paddingTop: '4rem', paddingBottom: '2rem', borderTop: '1px solid #1e293b' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '3rem' }}>
        
        {/* Brand Info */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#4caf50', fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem', fontFamily: 'Outfit, sans-serif' }}>
            <Leaf size={28} />
            <span>Agro Web</span>
          </div>
          <p style={{ color: '#cbd5e1', fontStyle: 'italic', marginBottom: '1.2rem', fontWeight: 500 }}>
            “Fresh from Farm to Your Doorstep”
          </p>
          <p style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
            Directly connecting organic Indian farmers with your kitchen. Guaranteed chemical-free, fresh daily harvested fruits, vegetables, and unpolished pulses.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '1.2rem', fontFamily: 'Outfit, sans-serif' }}>Quick Links</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.92rem' }}>
            <li><Link to="/" style={{ color: '#cbd5e1' }}>Home</Link></li>
            <li><Link to="/shop?category=fruits" style={{ color: '#cbd5e1' }}>Fresh Fruits</Link></li>
            <li><Link to="/shop?category=vegetables" style={{ color: '#cbd5e1' }}>Organic Vegetables</Link></li>
            <li><Link to="/shop?category=pulses" style={{ color: '#cbd5e1' }}>Premium Pulses & Dals</Link></li>
            <li><Link to="/offers" style={{ color: '#cbd5e1' }}>Special Offers</Link></li>
            <li><Link to="/about" style={{ color: '#cbd5e1' }}>About Agro Web</Link></li>
          </ul>
        </div>

        {/* Customer Support */}
        <div>
          <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '1.2rem', fontFamily: 'Outfit, sans-serif' }}>Customer Support</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.92rem' }}>
            <li><a href="#help" style={{ color: '#cbd5e1' }}>Help Center & FAQ</a></li>
            <li><a href="#delivery" style={{ color: '#cbd5e1' }}>Delivery Information</a></li>
            <li><a href="#return" style={{ color: '#cbd5e1' }}>Return & Refund Policy</a></li>
            <li><a href="#privacy" style={{ color: '#cbd5e1' }}>Privacy Policy</a></li>
            <li><a href="#terms" style={{ color: '#cbd5e1' }}>Terms & Conditions</a></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 style={{ color: 'white', fontSize: '1.1rem', marginBottom: '1.2rem', fontFamily: 'Outfit, sans-serif' }}>Get in Touch</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.9rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Phone size={18} color="#4caf50" />
              <span>+91 98765 43210 (Toll Free)</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Mail size={18} color="#4caf50" />
              <span>support@agroweb.com</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
              <MapPin size={22} color="#4caf50" style={{ flexShrink: 0 }} />
              <span>Agro Web Hub, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038</span>
            </li>
          </ul>
        </div>
      </div>

      <div style={{ maxWidth: '1280px', margin: '3rem auto 0', padding: '1.5rem 1.5rem 0', borderTop: '1px solid #1e293b', textAlign: 'center', fontSize: '0.85rem' }}>
        <p>© 2026 Agro Web. All Rights Reserved. Fresh from Farm to Your Doorstep 🌱</p>
      </div>
    </footer>
  );
};
