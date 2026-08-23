import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { OrderTracker } from '../components/OrderTracker';
import { CheckCircle2, ShoppingBag, Truck, Calendar, MapPin, ArrowRight } from 'lucide-react';

export const OrderConfirmationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTracker, setShowTracker] = useState(false);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const res = await api.getOrderById(id);
        if (res.success) {
          setOrder(res.order);
        }
      } catch (err) {
        console.error('Error loading order confirmation:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="section-container" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <h2 style={{ color: '#2e7d32' }}>Verifying your order details...</h2>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="section-container" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <h2>Order not found</h2>
        <Link to="/" className="btn-primary" style={{ marginTop: '1rem' }}>Back to Home</Link>
      </div>
    );
  }

  // Estimated delivery date (24 hours from creation)
  const estDate = new Date(new Date(order.created_at).getTime() + 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="section-container">
      <div style={{ textAlign: 'center', background: 'white', padding: '3rem 2rem', borderRadius: '24px', border: '1px solid #c8e6c9', boxShadow: '0 8px 30px rgba(46, 125, 50, 0.08)', marginBottom: '3rem' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#e8f5e9', color: '#2e7d32', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem' }}>
          <CheckCircle2 size={48} />
        </div>

        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1b5e20' }}>
          Order Placed Successfully! 🎉
        </h1>
        <p style={{ color: '#64748b', fontSize: '1.1rem', marginTop: '0.4rem' }}>
          Thank you for choosing Agro Web! Your fresh produce is being packed at local farms.
        </p>

        <div style={{ display: 'inline-flex', gap: '2rem', background: '#f4fbf7', padding: '0.8rem 2rem', borderRadius: '30px', margin: '1.5rem 0', fontWeight: 700, fontSize: '0.95rem' }}>
          <span>Order ID: <strong style={{ color: '#2e7d32' }}>{order.order_number}</strong></span>
          <span>Payment: <strong style={{ color: '#2e7d32', textTransform: 'uppercase' }}>{order.payment_status}</strong></span>
          <span>Delivery: <strong style={{ color: '#2e7d32' }}>{estDate}</strong></span>
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
          <button type="button" className="btn-primary" onClick={() => setShowTracker(!showTracker)}>
            <Truck size={18} />
            <span>{showTracker ? 'Hide Tracking' : 'Track Order Status'}</span>
          </button>

          <button type="button" className="btn-secondary" onClick={() => navigate('/shop')}>
            <ShoppingBag size={18} />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>

      {/* Live Order Tracker Section */}
      {showTracker && (
        <OrderTracker
          orderNumber={order.order_number}
          currentStatus={order.order_status}
          createdAt={order.created_at}
        />
      )}

      {/* Order Details & Summary Table */}
      <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>Order Details</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <h4 style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0.4rem' }}>Delivery Address</h4>
            {order.address && (
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', lineHeight: '1.5' }}>
                <strong style={{ color: '#1e293b' }}>{order.address.full_name}</strong>
                <div>📞 {order.address.phone}</div>
                <div>{order.address.house_no}, {order.address.street}, {order.address.area}</div>
                <div>{order.address.city}, {order.address.state} - {order.address.pincode}</div>
              </div>
            )}
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0.4rem' }}>Payment Summary</h4>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', lineHeight: '1.8' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal:</span> <strong>₹{order.subtotal}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivery Charge:</span> <strong>{order.delivery_fee === 0 ? 'FREE' : `₹${order.delivery_fee}`}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: '0.4rem', fontSize: '1.1rem', color: '#2e7d32' }}>
                <span>Total Amount:</span> <strong>₹{order.total_amount}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Ordered Items Table */}
        <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1rem' }}>Purchased Items</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {order.items?.map(item => {
            const weightLabel = item.weight_grams >= 1000 ? `${item.weight_grams / 1000} kg` : `${item.weight_grams} g`;
            return (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img src={item.product_image} alt={item.product_name} style={{ width: '54px', height: '54px', borderRadius: '8px', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontWeight: 700, color: '#1e293b' }}>{item.product_name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Weight: {weightLabel} | Qty: {item.quantity}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: '#2e7d32', fontSize: '1.1rem' }}>
                  ₹{item.total_price}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
