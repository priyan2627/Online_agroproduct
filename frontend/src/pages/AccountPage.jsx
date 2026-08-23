import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { OrderTracker } from '../components/OrderTracker';
import { User, MapPin, Package, LogOut, Plus, Trash2, Edit3, CheckCircle, Truck } from 'lucide-react';

export const AccountPage = ({ onShowToast }) => {
  const { user, logout, updateProfile } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'profile';
  const [activeTab, setActiveTab] = useState(initialTab); // 'profile' | 'orders' | 'addresses'

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState(null);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    full_name: '', phone: '', house_no: '', street: '', area: '', city: '', state: '', pincode: '', landmark: ''
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'orders') {
      loadOrders();
    } else if (activeTab === 'addresses') {
      loadAddresses();
    }
  }, [activeTab]);

  const loadOrders = async () => {
    try {
      const res = await api.getUserOrders();
      if (res.success) setOrders(res.orders);
    } catch (err) {
      console.error('Error fetching user orders:', err);
    }
  };

  const loadAddresses = async () => {
    try {
      const res = await api.getAddresses();
      if (res.success) setAddresses(res.addresses);
    } catch (err) {
      console.error('Error fetching addresses:', err);
    }
  };

  const handleUpdateProfileSubmit = async (e) => {
    e.preventDefault();
    const res = await updateProfile(profileData);
    if (res.success) {
      if (onShowToast) onShowToast('Profile updated successfully!', 'success');
    }
  };

  const handleAddAddressSubmit = async (e) => {
    e.preventDefault();
    const res = await api.addAddress(newAddr);
    if (res.success) {
      if (onShowToast) onShowToast('Address added successfully!', 'success');
      setShowAddAddress(false);
      setNewAddr({ full_name: '', phone: '', house_no: '', street: '', area: '', city: '', state: '', pincode: '', landmark: '' });
      loadAddresses();
    } else {
      if (onShowToast) onShowToast(res.message, 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    const res = await api.deleteAddress(id);
    if (res.success) {
      if (onShowToast) onShowToast('Address deleted.', 'info');
      loadAddresses();
    }
  };

  if (!user) {
    return (
      <div className="section-container" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <h2>Please Log In</h2>
        <p style={{ color: '#64748b' }}>Log in to view your profile, saved addresses, and orders.</p>
      </div>
    );
  }

  return (
    <div className="section-container">
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '2.5rem' }}>
        
        {/* Sidebar Nav */}
        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', height: 'fit-content' }}>
          <div style={{ textAlign: 'center', paddingBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', marginBottom: '1.2rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#e8f5e9', color: '#2e7d32', fontWeight: 800, fontSize: '1.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.8rem' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{user.name}</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{user.email}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <button
              type="button"
              className={`weight-pill ${activeTab === 'profile' ? 'active' : ''}`}
              style={{ padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem' }}
              onClick={() => setActiveTab('profile')}
            >
              <User size={18} /> Profile Information
            </button>

            <button
              type="button"
              className={`weight-pill ${activeTab === 'orders' ? 'active' : ''}`}
              style={{ padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem' }}
              onClick={() => setActiveTab('orders')}
            >
              <Package size={18} /> My Orders
            </button>

            <button
              type="button"
              className={`weight-pill ${activeTab === 'addresses' ? 'active' : ''}`}
              style={{ padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem' }}
              onClick={() => setActiveTab('addresses')}
            >
              <MapPin size={18} /> Saved Addresses
            </button>

            <button
              type="button"
              onClick={logout}
              style={{ padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', color: '#e53935', background: 'none', fontWeight: 700, marginTop: '1rem' }}
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>

        {/* Content Panel */}
        <div>
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.5rem' }}>Personal Profile</h2>

              <form onSubmit={handleUpdateProfileSubmit} style={{ maxWidth: '480px' }}>
                <div className="form-group">
                  <label className="form-label">Email Address (Read-only)</label>
                  <input type="email" className="form-input" disabled value={user.email} style={{ background: '#f1f5f9' }} />
                </div>

                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
                  Save Profile Changes
                </button>
              </form>
            </div>
          )}

          {/* MY ORDERS TAB */}
          {activeTab === 'orders' && (
            <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.5rem' }}>My Orders</h2>

              {selectedOrderForTracking && (
                <div style={{ marginBottom: '2rem' }}>
                  <OrderTracker
                    orderNumber={selectedOrderForTracking.order_number}
                    currentStatus={selectedOrderForTracking.order_status}
                    createdAt={selectedOrderForTracking.created_at}
                  />
                  <button type="button" className="btn-outline" onClick={() => setSelectedOrderForTracking(null)}>
                    Close Tracker
                  </button>
                </div>
              )}

              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                  <h4>No orders placed yet</h4>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.3rem' }}>Explore our catalog and order fresh fruits & vegetables!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                  {orders.map(ord => (
                    <div key={ord.id} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.8rem', marginBottom: '0.8rem' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: '#1e293b' }}>{ord.order_number}</strong>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            Placed on {new Date(ord.created_at).toLocaleDateString()}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <span style={{ background: '#e8f5e9', color: '#2e7d32', padding: '0.3rem 0.8rem', borderRadius: '20px', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase' }}>
                            {ord.order_status.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Total Amount: </span>
                          <strong style={{ fontSize: '1.1rem', color: '#2e7d32' }}>₹{ord.total_amount}</strong>
                          <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: '1rem' }}>Method: {ord.payment_method.toUpperCase()}</span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="btn-outline"
                            style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}
                            onClick={() => setSelectedOrderForTracking(ord)}
                          >
                            <Truck size={14} /> Track Order
                          </button>

                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}
                            onClick={() => navigate(`/order-confirmation/${ord.id}`)}
                          >
                            View Receipt
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Saved Addresses</h2>
                <button type="button" className="btn-primary" onClick={() => setShowAddAddress(!showAddAddress)}>
                  <Plus size={16} /> Add Address
                </button>
              </div>

              {showAddAddress && (
                <form onSubmit={handleAddAddressSubmit} style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #cbd5e1', marginBottom: '2rem' }}>
                  <h4 style={{ fontWeight: 800, marginBottom: '1rem' }}>New Address Details</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input type="text" required className="form-input" value={newAddr.full_name} onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Mobile Number *</label>
                      <input type="tel" required className="form-input" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">House No *</label>
                      <input type="text" required className="form-input" value={newAddr.house_no} onChange={(e) => setNewAddr({ ...newAddr, house_no: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Street *</label>
                      <input type="text" required className="form-input" value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Area *</label>
                      <input type="text" required className="form-input" value={newAddr.area} onChange={(e) => setNewAddr({ ...newAddr, area: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input type="text" required className="form-input" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State *</label>
                      <input type="text" required className="form-input" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Pincode (6 digits Indian Pincode) *</label>
                    <input type="text" required className="form-input" maxLength={6} placeholder="560038" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} />
                  </div>

                  <button type="submit" className="btn-primary">Save Address</button>
                </form>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.2rem' }}>
                {addresses.map(a => (
                  <div key={a.id} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0', position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(a.id)}
                      style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: '#e53935', cursor: 'pointer' }}
                    >
                      <Trash2 size={16} />
                    </button>
                    <strong style={{ fontSize: '1.05rem', color: '#1e293b' }}>{a.full_name}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>📞 {a.phone}</div>
                    <div style={{ fontSize: '0.9rem', color: '#334155', marginTop: '0.5rem', lineHeight: '1.4' }}>
                      {a.house_no}, {a.street}, {a.area}, {a.city}, {a.state} - <strong>{a.pincode}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
