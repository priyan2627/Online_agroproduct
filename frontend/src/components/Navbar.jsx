import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, User, Menu, X, Leaf, ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const Navbar = ({ onOpenAuthModal, onOpenCart }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalCartCount } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar-sticky">
      <div className="nav-container">
        {/* Logo & Branding */}
        <Link to="/" className="logo-brand">
          <div className="logo-icon">
            <Leaf size={24} />
          </div>
          <div>
            <span>Agro Web</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <ul className="nav-links">
          <li>
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/shop?category=fruits" className={`nav-link ${isActive('/shop') && location.search.includes('fruits') ? 'active' : ''}`}>
              Fruits
            </Link>
          </li>
          <li>
            <Link to="/shop?category=vegetables" className={`nav-link ${isActive('/shop') && location.search.includes('vegetables') ? 'active' : ''}`}>
              Vegetables
            </Link>
          </li>
          <li>
            <Link to="/shop?category=pulses" className={`nav-link ${isActive('/shop') && location.search.includes('pulses') ? 'active' : ''}`}>
              Pulses
            </Link>
          </li>
          <li>
            <Link to="/offers" className={`nav-link ${isActive('/offers') ? 'active' : ''}`}>
              Offers 🏷️
            </Link>
          </li>
          <li>
            <Link to="/about" className={`nav-link ${isActive('/about') ? 'active' : ''}`}>
              About Us
            </Link>
          </li>
          <li>
            <Link to="/contact" className={`nav-link ${isActive('/contact') ? 'active' : ''}`}>
              Contact
            </Link>
          </li>
        </ul>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="search-bar-wrap">
          <Search size={18} className="search-icon-inside" />
          <input
            type="text"
            className="search-input"
            placeholder="Search fresh fruits, vegetables, pulses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>

        {/* Right Nav Actions */}
        <div className="nav-actions">
          {/* Cart Icon */}
          <button type="button" className="icon-btn-badge" onClick={onOpenCart} title="Shopping Cart">
            <ShoppingBag size={20} />
            {totalCartCount > 0 && <span className="badge-count">{totalCartCount}</span>}
          </button>

          {/* User Account / Login */}
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              >
                <User size={18} />
                <span>{user.name.split(' ')[0]}</span>
              </button>

              {userDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '110%',
                    width: '200px',
                    background: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                    border: '1px solid #e2e8f0',
                    padding: '0.5rem 0',
                    zIndex: 100
                  }}
                  onClick={() => setUserDropdownOpen(false)}
                >
                  <Link to="/account" style={{ display: 'block', padding: '0.6rem 1.2rem', color: '#334155', fontWeight: 500 }}>
                    My Account & Profile
                  </Link>
                  <Link to="/account?tab=orders" style={{ display: 'block', padding: '0.6rem 1.2rem', color: '#334155', fontWeight: 500 }}>
                    My Orders
                  </Link>

                  {isAdmin && (
                    <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', color: '#2e7d32', fontWeight: 700 }}>
                      <LayoutDashboard size={16} /> Admin Dashboard
                    </Link>
                  )}

                  <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '0.4rem 0' }} />
                  <button
                    type="button"
                    onClick={logout}
                    style={{ width: '100%', textAlign: 'left', padding: '0.6rem 1.2rem', color: '#e53935', fontWeight: 600, background: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className="btn-primary" onClick={onOpenAuthModal}>
              <User size={16} />
              <span>Login / Sign Up</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="icon-btn-badge"
            style={{ display: 'none' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </nav>
  );
};
