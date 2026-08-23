import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { PaymentModal } from '../components/PaymentModal';
import { MapPin, Plus, CheckCircle, ShieldCheck, ArrowRight, Truck } from 'lucide-react';

export const CheckoutPage = ({ onShowToast, onOpenAuthModal }) => {
  const { cart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    full_name: '',
    phone: '',
    house_no: '',
    street: '',
    area: '',
    city: '',
    state: '',
    pincode: '',
    landmark: ''
  });

  const [createdOrder, setCreatedOrder] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      loadAddresses();
    }
  }, [isAuthenticated]);

  const loadAddresses = async () => {
    try {
      const res = await api.getAddresses();
      if (res.success) {
        setAddresses(res.addresses);
        const defaultAddr = res.addresses.find(a => a.is_default);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
        } else if (res.addresses.length > 0) {
          setSelectedAddressId(res.addresses[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching addresses:', err);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await api.addAddress(newAddress);
      if (res.success) {
        if (onShowToast) onShowToast('Delivery address saved successfully!', 'success');
        setShowAddAddressForm(false);
        setNewAddress({ full_name: '', phone: '', house_no: '', street: '', area: '', city: '', state: '', pincode: '', landmark: '' });
        loadAddresses();
        setSelectedAddressId(res.address.id);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Failed to save address. Please check pincode format.');
    }
  };

  const handleCreateOrderAndPay = async (paymentMethod = 'cod') => {
    if (!isAuthenticated) {
      if (onShowToast) onShowToast('Please login to complete your order checkout.', 'info');
      onOpenAuthModal();
      return;
    }

    if (!selectedAddressId) {
      setError('Please select or add a delivery address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.createOrder({
        address_id: selectedAddressId,
        payment_method: paymentMethod
      });

      if (res.success) {
        setCreatedOrder(res.order);
        if (paymentMethod === 'cod') {
          if (onShowToast) onShowToast('Order placed successfully!', 'success');
          navigate(`/order-confirmation/${res.order.id}`);
        } else {
          setShowPaymentModal(true);
        }
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.items.length === 0 && !createdOrder) {
    return (
      <div className="section-container" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Your cart is empty</h2>
        <p style={{ color: '#64748b', margin: '0.5rem 0 1.5rem' }}>Add fresh fruits, vegetables, or pulses to proceed to checkout.</p>
        <button type="button" className="btn-primary" onClick={() => navigate('/shop')}>
          Go to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="section-container">
      <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.4rem' }}>Checkout</h1>
      <p style={{ color: '#64748b', marginBottom: '2rem' }}>Step-by-step delivery & payment confirmation</p>

      {!isAuthenticated && (
        <div style={{ background: '#fff7ed', border: '1px solid #ffedd5', padding: '1rem 1.5rem', borderRadius: '12px', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <strong style={{ color: '#9a3412' }}>Already have an Agro Web account?</strong>
            <div style={{ fontSize: '0.88rem', color: '#c2410c' }}>Log in now for saved addresses and fast checkout!</div>
          </div>
          <button type="button" className="btn-primary" onClick={onOpenAuthModal}>
            Log In Now
          </button>
        </div>
      )}

      {error && (
        <div style={{ background: '#fef2f2', color: '#991b1b', padding: '0.85rem 1.2rem', borderRadius: '12px', marginBottom: '1.5rem', fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2.5rem' }}>
        {/* Left Column: Address Selection & Delivery details */}
        <div>
          <div style={{ background: 'white', padding: '1.8rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <MapPin size={22} color="#2e7d32" />
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>1. Delivery Address</h3>
              </div>
              <button
                type="button"
                className="btn-outline"
                style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}
                onClick={() => setShowAddAddressForm(!showAddAddressForm)}
              >
                <Plus size={14} /> Add New Address
              </button>
            </div>

            {/* Saved Addresses List */}
            {addresses.length > 0 && !showAddAddressForm && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                {addresses.map(addr => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    style={{
                      border: selectedAddressId === addr.id ? '2px solid #2e7d32' : '1px solid #cbd5e1',
                      background: selectedAddressId === addr.id ? '#f4fbf7' : 'white',
                      padding: '1.2rem',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    {selectedAddressId === addr.id && (
                      <CheckCircle size={18} color="#2e7d32" style={{ position: 'absolute', top: 12, right: 12 }} />
                    )}
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: '#1e293b' }}>{addr.full_name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.2rem 0' }}>📞 {addr.phone}</div>
                    <div style={{ fontSize: '0.88rem', color: '#334155', lineHeight: '1.4' }}>
                      {addr.house_no}, {addr.street}, {addr.area}, {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Address Form */}
            {(showAddAddressForm || addresses.length === 0) && (
              <form onSubmit={handleSaveAddress} style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #cbd5e1', marginTop: '1rem' }}>
                <h4 style={{ fontWeight: 800, marginBottom: '1rem' }}>Add Delivery Address</h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input type="text" required className="form-input" placeholder="Rahul Sharma" value={newAddress.full_name} onChange={(e) => setNewAddress({ ...newAddress, full_name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile Number (10 digits) *</label>
                    <input type="tel" required className="form-input" placeholder="9812345678" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Flat / House No *</label>
                    <input type="text" required className="form-input" placeholder="Flat 402" value={newAddress.house_no} onChange={(e) => setNewAddress({ ...newAddress, house_no: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Street / Building *</label>
                    <input type="text" required className="form-input" placeholder="Green Acres Colony" value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Area / Locality *</label>
                    <input type="text" required className="form-input" placeholder="Indiranagar" value={newAddress.area} onChange={(e) => setNewAddress({ ...newAddress, area: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input type="text" required className="form-input" placeholder="Bengaluru" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State *</label>
                    <input type="text" required className="form-input" placeholder="Karnataka" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Pincode (6 digits) *</label>
                    <input type="text" required className="form-input" placeholder="560038" maxLength={6} value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Landmark (Optional)</label>
                    <input type="text" className="form-input" placeholder="Near Metro Station" value={newAddress.landmark} onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })} />
                  </div>
                </div>

                <button type="submit" className="btn-primary">
                  Save Address & Continue
                </button>
              </form>
            )}
          </div>

          {/* Payment Selection Options */}
          <div style={{ background: 'white', padding: '1.8rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '1rem' }}>2. Payment Options</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Choose your preferred payment method: Online (UPI / Card / Razorpay) or Cash on Delivery.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '1rem' }}
                onClick={() => handleCreateOrderAndPay('online')}
                disabled={loading}
              >
                <ShieldCheck size={20} />
                <span>Pay Online (UPI / Cards)</span>
              </button>

              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '1rem' }}
                onClick={() => handleCreateOrderAndPay('cod')}
                disabled={loading}
              >
                <span>Cash on Delivery (COD)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary Box */}
        <div style={{ background: 'white', padding: '1.8rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.05)', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.2rem', paddingBottom: '0.8rem', borderBottom: '1px solid #f1f5f9' }}>
            Order Summary ({cart.items.length} items)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxHeight: '280px', overflowY: 'auto', paddingRight: '0.4rem', marginBottom: '1.2rem' }}>
            {cart.items.map(item => {
              const weightLabel = item.weight_grams >= 1000 ? `${item.weight_grams / 1000} kg` : `${item.weight_grams} g`;
              return (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#1e293b' }}>{item.product_name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {weightLabel} × {item.quantity}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, color: '#2e7d32' }}>
                    ₹{item.calculated_price}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: '#64748b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span>
              <span>₹{cart.subtotal}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Delivery Fee</span>
              <span>{cart.deliveryFee === 0 ? <strong style={{ color: '#2e7d32' }}>FREE</strong> : `₹${cart.deliveryFee}`}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.3rem', fontWeight: 800, color: '#1e293b', borderTop: '1px solid #e2e8f0', paddingTop: '0.8rem', marginTop: '0.4rem' }}>
              <span>Total Pay</span>
              <span style={{ color: '#2e7d32' }}>₹{cart.grandTotal}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Gateway Modal */}
      {showPaymentModal && createdOrder && (
        <PaymentModal
          isOpen={showPaymentModal}
          order={createdOrder}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={(res) => {
            if (onShowToast) onShowToast('Payment verified successfully!', 'success');
            navigate(`/order-confirmation/${createdOrder.id}`);
          }}
          onError={(msg) => setError(msg)}
        />
      )}
    </div>
  );
};
