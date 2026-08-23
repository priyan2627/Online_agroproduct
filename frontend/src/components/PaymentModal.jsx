import React, { useState } from 'react';
import { X, CreditCard, Smartphone, Building, Banknote, ShieldCheck, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export const PaymentModal = ({ isOpen, order, onClose, onSuccess, onError }) => {
  if (!isOpen || !order) return null;

  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking' | 'cod'
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [loading, setLoading] = useState(false);

  const handleProcessPayment = async () => {
    setLoading(true);

    try {
      if (paymentMethod === 'cod') {
        // Direct Cash on Delivery confirmation
        if (onSuccess) onSuccess({ order_id: order.id, payment_method: 'cod' });
        onClose();
        return;
      }

      // Initiate Payment Order via backend API
      const res = await api.createRazorpayOrder(order.id);

      if (!res.success) {
        if (onError) onError(res.message);
        setLoading(false);
        return;
      }

      // If Razorpay SDK is available and key_id is live
      if (window.Razorpay && !res.isSandbox) {
        const options = {
          key: res.key_id,
          amount: res.razorpay_order.amount,
          currency: 'INR',
          name: 'Agro Web',
          description: `Payment for Order ${order.order_number}`,
          order_id: res.razorpay_order.id,
          handler: async (response) => {
            const verifyRes = await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: order.id
            });

            if (verifyRes.success) {
              if (onSuccess) onSuccess(verifyRes);
              onClose();
            } else {
              if (onError) onError(verifyRes.message);
            }
          },
          prefill: {
            name: order.address?.full_name || '',
            contact: order.address?.phone || ''
          },
          theme: {
            color: '#2e7d32'
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Sandbox Simulation Mode Process
        setTimeout(async () => {
          const verifyRes = await api.verifyPayment({
            razorpay_order_id: res.razorpay_order.id,
            razorpay_payment_id: `pay_sandbox_${Date.now()}`,
            razorpay_signature: 'sandbox_valid_signature',
            order_id: order.id
          });

          if (verifyRes.success) {
            if (onSuccess) onSuccess(verifyRes);
            onClose();
          } else {
            if (onError) onError(verifyRes.message);
          }
          setLoading(false);
        }, 1200);
      }
    } catch (err) {
      console.error('Payment process error:', err);
      if (onError) onError('Payment processing error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px', padding: '2rem' }}>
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
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: '#2e7d32', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            🔒 256-bit Encrypted Checkout
          </span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.2rem 0' }}>Complete Payment</h2>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1b5e20', fontFamily: 'Outfit, sans-serif' }}>
            Total Amount: ₹{order.total_amount}
          </div>
        </div>

        {/* Payment Method Selector Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <button
            type="button"
            className={`weight-pill ${paymentMethod === 'upi' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('upi')}
            style={{ padding: '0.6rem 0.2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}
          >
            <Smartphone size={18} />
            <span style={{ fontSize: '0.78rem' }}>UPI / App</span>
          </button>

          <button
            type="button"
            className={`weight-pill ${paymentMethod === 'card' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('card')}
            style={{ padding: '0.6rem 0.2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}
          >
            <CreditCard size={18} />
            <span style={{ fontSize: '0.78rem' }}>Cards</span>
          </button>

          <button
            type="button"
            className={`weight-pill ${paymentMethod === 'netbanking' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('netbanking')}
            style={{ padding: '0.6rem 0.2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}
          >
            <Building size={18} />
            <span style={{ fontSize: '0.78rem' }}>Net Banking</span>
          </button>

          <button
            type="button"
            className={`weight-pill ${paymentMethod === 'cod' ? 'active' : ''}`}
            onClick={() => setPaymentMethod('cod')}
            style={{ padding: '0.6rem 0.2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}
          >
            <Banknote size={18} />
            <span style={{ fontSize: '0.78rem' }}>COD</span>
          </button>
        </div>

        {/* Form Body depending on Payment Method */}
        {paymentMethod === 'upi' && (
          <div style={{ background: '#f8fafc', padding: '1.2rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: '0.6rem' }}>Select UPI Option:</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              {['gpay', 'phonepe', 'paytm', 'bhim'].map(app => (
                <button
                  key={app}
                  type="button"
                  onClick={() => setSelectedUpiApp(app)}
                  style={{
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border: selectedUpiApp === app ? '2px solid #2e7d32' : '1px solid #cbd5e1',
                    background: selectedUpiApp === app ? '#e8f5e9' : 'white',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    fontSize: '0.8rem'
                  }}
                >
                  {app === 'gpay' ? 'Google Pay' : app === 'phonepe' ? 'PhonePe' : app === 'paytm' ? 'Paytm' : 'BHIM UPI'}
                </button>
              ))}
            </div>
          </div>
        )}

        {paymentMethod === 'card' && (
          <div style={{ background: '#f8fafc', padding: '1.2rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
            <div className="form-group">
              <label className="form-label">Card Number</label>
              <input
                type="text"
                className="form-input"
                placeholder="4532 •••• •••• 8912"
                maxLength={19}
                value={cardDetails.cardNumber}
                onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div className="form-group">
                <label className="form-label">Expiry (MM/YY)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="08/28"
                  maxLength={5}
                  value={cardDetails.expiry}
                  onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">CVV</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="•••"
                  maxLength={4}
                  value={cardDetails.cvv}
                  onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Cardholder Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Rahul Sharma"
                value={cardDetails.name}
                onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
              />
            </div>
          </div>
        )}

        {paymentMethod === 'netbanking' && (
          <div style={{ background: '#f8fafc', padding: '1.2rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
            <label className="form-label">Select Bank:</label>
            <select className="form-input" defaultValue="sbi">
              <option value="sbi">State Bank of India (SBI)</option>
              <option value="hdfc">HDFC Bank</option>
              <option value="icici">ICICI Bank</option>
              <option value="axis">Axis Bank</option>
              <option value="kotak">Kotak Mahindra Bank</option>
            </select>
          </div>
        )}

        {paymentMethod === 'cod' && (
          <div style={{ background: '#fff7ed', border: '1px solid #ffedd5', padding: '1.2rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center' }}>
            <Banknote size={32} color="#c2410c" style={{ margin: '0 auto 0.5rem' }} />
            <h4 style={{ color: '#9a3412', fontWeight: 800 }}>Cash on Delivery Selected</h4>
            <p style={{ fontSize: '0.85rem', color: '#c2410c', marginTop: '0.2rem' }}>
              Pay ₹{order.total_amount} in cash to our delivery executive when your fresh produce arrives.
            </p>
          </div>
        )}

        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%', padding: '0.85rem', fontSize: '1.05rem' }}
          onClick={handleProcessPayment}
          disabled={loading}
        >
          <ShieldCheck size={20} />
          <span>{loading ? 'Processing Secure Payment...' : `Pay ₹${order.total_amount} Now`}</span>
        </button>
      </div>
    </div>
  );
};
