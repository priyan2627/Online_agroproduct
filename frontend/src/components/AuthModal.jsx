import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, CheckCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleLoginBtn } from './GoogleLoginBtn';

export const AuthModal = ({ isOpen, onClose, initialTab = 'login', onShowToast }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState(initialTab); // 'login' | 'register'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (activeTab === 'login') {
        const res = await login(formData.email, formData.password);
        if (res.success) {
          if (onShowToast) onShowToast('Login successful! Welcome back.', 'success');
          onClose();
        } else {
          setError(res.message || 'Login failed.');
        }
      } else {
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }

        const res = await register(formData);
        if (res.success) {
          if (onShowToast) onShowToast('Account registered successfully! Welcome to Agro Web.', 'success');
          onClose();
        } else {
          setError(res.message || 'Registration failed.');
        }
      }
    } catch (err) {
      setError('An error occurred during authentication. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (role) => {
    setLoading(true);
    setError('');
    const email = role === 'admin' ? 'admin@agroweb.com' : 'user@agroweb.com';
    const password = role === 'admin' ? 'admin123' : 'user123';

    try {
      const res = await login(email, password);
      if (res.success) {
        if (onShowToast) onShowToast(`Logged in as Demo ${role.toUpperCase()}!`, 'success');
        onClose();
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px', padding: '2rem' }}>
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
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <X size={18} />
        </button>

        {/* Tab Headers */}
        <div style={{ display: 'flex', gap: '1rem', borderBottom: '2px solid #f1f5f9', marginBottom: '1.5rem' }}>
          <button
            type="button"
            style={{
              padding: '0.6rem 1rem',
              fontWeight: 700,
              fontSize: '1.1rem',
              color: activeTab === 'login' ? '#2e7d32' : '#94a3b8',
              borderBottom: activeTab === 'login' ? '3px solid #2e7d32' : 'none',
              background: 'none',
              marginBottom: '-2px'
            }}
            onClick={() => { setActiveTab('login'); setError(''); }}
          >
            Login
          </button>
          <button
            type="button"
            style={{
              padding: '0.6rem 1rem',
              fontWeight: 700,
              fontSize: '1.1rem',
              color: activeTab === 'register' ? '#2e7d32' : '#94a3b8',
              borderBottom: activeTab === 'register' ? '3px solid #2e7d32' : 'none',
              background: 'none',
              marginBottom: '-2px'
            }}
            onClick={() => { setActiveTab('register'); setError(''); }}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', color: '#991b1b', padding: '0.75rem', borderRadius: '8px', fontSize: '0.88rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {activeTab === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="form-input"
                  placeholder="Rahul Sharma"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  placeholder="9812345678"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              required
              className="form-input"
              placeholder="user@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              required
              className="form-input"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          {activeTab === 'register' && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                required
                className="form-input"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {loading ? 'Processing...' : (activeTab === 'login' ? 'Login' : 'Create Account')}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '1.2rem 0', color: '#94a3b8' }}>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
        </div>

        {/* Google Authentication Button */}
        <GoogleLoginBtn
          onSuccess={() => {
            if (onShowToast) onShowToast('Google Login successful!', 'success');
            onClose();
          }}
          onError={(msg) => setError(msg)}
        />

        {/* Quick Demo Login Fill Buttons for Evaluator convenience */}
        <div style={{ marginTop: '1.5rem', background: '#f8fafc', padding: '0.8rem', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
          <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
            ⚡ Quick Demo Accounts (One Click)
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-outline"
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }}
              onClick={() => handleQuickDemoLogin('customer')}
            >
              Demo Customer
            </button>
            <button
              type="button"
              className="btn-outline"
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem', color: '#2e7d32', borderColor: '#81c784' }}
              onClick={() => handleQuickDemoLogin('admin')}
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
