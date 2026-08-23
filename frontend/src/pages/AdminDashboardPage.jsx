import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LayoutDashboard, Package, ShoppingCart, Users, Plus, Edit, Trash2, CheckCircle2, TrendingUp, DollarSign, X } from 'lucide-react';

export const AdminDashboardPage = ({ onShowToast }) => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'products' | 'orders' | 'users'

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalSales: 0,
    pendingOrders: 0,
    deliveredOrders: 0
  });

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Product Modal Form
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'fruits',
    description: '',
    price_per_kg: '',
    unit: 'kg',
    stock_quantity: 50,
    freshness: '98% Farm Fresh',
    discount_percent: 0,
    image_url: ''
  });

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, activeTab]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'dashboard') {
        const res = await api.getAdminDashboard();
        if (res.success) {
          setStats(res.stats);
        }
      } else if (activeTab === 'products') {
        const res = await api.getProducts({ category: 'all' });
        if (res.success) setProducts(res.products);
      } else if (activeTab === 'orders') {
        const res = await api.getAdminOrders();
        if (res.success) setOrders(res.orders);
      } else if (activeTab === 'users') {
        const res = await api.getAdminUsers();
        if (res.success) setUsersList(res.users);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'fruits',
      description: '',
      price_per_kg: '',
      unit: 'kg',
      stock_quantity: 50,
      freshness: '98% Farm Fresh',
      discount_percent: 0,
      image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80'
    });
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      category: p.category,
      description: p.description || '',
      price_per_kg: p.price_per_kg,
      unit: p.unit || 'kg',
      stock_quantity: p.stock_quantity,
      freshness: p.freshness || '98% Farm Fresh',
      discount_percent: p.discount_percent || 0,
      image_url: p.image_url
    });
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.keys(productForm).forEach(key => formData.append(key, productForm[key]));

      let res;
      if (editingProduct) {
        res = await api.updateProduct(editingProduct.id, formData);
      } else {
        res = await api.createProduct(formData);
      }

      if (res.success) {
        if (onShowToast) onShowToast(editingProduct ? 'Product updated successfully!' : 'Product added successfully!', 'success');
        setShowProductModal(false);
        loadAdminData();
      } else {
        if (onShowToast) onShowToast(res.message, 'error');
      }
    } catch (err) {
      if (onShowToast) onShowToast('Failed to save product.', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this produce item?')) {
      const res = await api.deleteProduct(id);
      if (res.success) {
        if (onShowToast) onShowToast('Product deleted.', 'info');
        loadAdminData();
      }
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    const res = await api.updateOrderStatus(orderId, newStatus);
    if (res.success) {
      if (onShowToast) onShowToast(`Order status updated to "${newStatus}"!`, 'success');
      loadAdminData();
    }
  };

  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    const res = await api.updatePaymentStatus(orderId, newPaymentStatus);
    if (res.success) {
      if (onShowToast) onShowToast(`Payment status updated to "${newPaymentStatus}"!`, 'success');
      loadAdminData();
    }
  };

  if (!isAdmin) {
    return (
      <div className="section-container" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <h2 style={{ color: '#e53935' }}>Access Denied (Admin Privilege Required)</h2>
        <p style={{ color: '#64748b', margin: '0.5rem 0' }}>Please log in using the Admin account (admin@agroweb.com / admin123).</p>
      </div>
    );
  }

  return (
    <div className="section-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Admin Dashboard</h1>
          <p style={{ color: '#64748b' }}>Agro Web catalog, order fulfillment, and user management</p>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '0.5rem', background: '#e2e8f0', padding: '0.3rem', borderRadius: '12px' }}>
          {[
            { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'orders', label: 'Orders', icon: ShoppingCart },
            { id: 'users', label: 'Users', icon: Users }
          ].map(t => {
            const IconComponent = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`weight-pill ${isActive ? 'active' : ''}`}
                style={{ padding: '0.55rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px' }}
                onClick={() => setActiveTab(t.id)}
              >
                <IconComponent size={16} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. OVERVIEW DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.2rem', marginBottom: '2.5rem' }}>
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Products</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#2e7d32', marginTop: '0.3rem' }}>{stats.totalProducts}</div>
            </div>

            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Revenue</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#1b5e20', marginTop: '0.3rem' }}>₹{stats.totalSales}</div>
            </div>

            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Orders</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#0284c7', marginTop: '0.3rem' }}>{stats.totalOrders}</div>
            </div>

            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Pending Orders</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#f57c00', marginTop: '0.3rem' }}>{stats.pendingOrders}</div>
            </div>

            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Delivered Orders</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#16a34a', marginTop: '0.3rem' }}>{stats.deliveredOrders}</div>
            </div>

            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Customers</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#6366f1', marginTop: '0.3rem' }}>{stats.totalUsers}</div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Manage Produce Catalog</h3>
            <button type="button" className="btn-primary" onClick={handleOpenCreateProduct}>
              <Plus size={18} /> Add New Product
            </button>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price / kg</th>
                <th>Stock</th>
                <th>Freshness</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <img src={p.image_url} alt={p.name} style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover' }} />
                  </td>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ textTransform: 'capitalize' }}>{p.category}</td>
                  <td><strong>₹{p.price_per_kg}</strong></td>
                  <td>{p.stock_quantity} kg</td>
                  <td><span style={{ background: '#dcfce7', color: '#15803d', padding: '0.2rem 0.5rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700 }}>{p.freshness}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" onClick={() => handleOpenEditProduct(p)} style={{ background: '#e2e8f0', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer' }}>
                        <Edit size={16} />
                      </button>
                      <button type="button" onClick={() => handleDeleteProduct(p.id)} style={{ background: '#fef2f2', color: '#e53935', border: 'none', padding: '0.4rem', borderRadius: '6px', cursor: 'pointer' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. ORDERS TAB */}
      {activeTab === 'orders' && (
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>Manage Orders</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Payment Method</th>
                <th>Payment Status</th>
                <th>Delivery Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(ord => (
                <tr key={ord.id}>
                  <td><strong>{ord.order_number}</strong></td>
                  <td>{ord.customer_name} ({ord.customer_email})</td>
                  <td><strong>₹{ord.total_amount}</strong></td>
                  <td style={{ textTransform: 'uppercase' }}>{ord.payment_method}</td>
                  <td>
                    <select
                      value={ord.payment_status}
                      onChange={(e) => handlePaymentStatusChange(ord.id, e.target.value)}
                      style={{ padding: '0.3rem', borderRadius: '6px', fontWeight: 700, fontSize: '0.82rem' }}
                    >
                      <option value="pending">PENDING</option>
                      <option value="paid">PAID</option>
                      <option value="failed">FAILED</option>
                      <option value="refunded">REFUNDED</option>
                    </select>
                  </td>
                  <td>
                    <select
                      value={ord.order_status}
                      onChange={(e) => handleOrderStatusChange(ord.id, e.target.value)}
                      style={{ padding: '0.3rem', borderRadius: '6px', fontWeight: 700, fontSize: '0.82rem', background: '#e8f5e9', color: '#2e7d32' }}
                    >
                      <option value="placed">PLACED</option>
                      <option value="confirmed">CONFIRMED</option>
                      <option value="packed">PACKED</option>
                      <option value="out_for_delivery">OUT FOR DELIVERY</option>
                      <option value="delivered">DELIVERED</option>
                      <option value="cancelled">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. USERS TAB */}
      {activeTab === 'users' && (
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem' }}>Registered Customers</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone || 'N/A'}</td>
                  <td><span style={{ background: u.role === 'admin' ? '#e8f5e9' : '#f1f5f9', color: u.role === 'admin' ? '#2e7d32' : '#334155', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem' }}>{u.role}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE / EDIT PRODUCT MODAL */}
      {showProductModal && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                {editingProduct ? 'Edit Product' : 'Add New Produce Item'}
              </h3>
              <button type="button" onClick={() => setShowProductModal(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleProductSubmit}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input type="text" required className="form-input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-input" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}>
                    <option value="fruits">Fruits</option>
                    <option value="vegetables">Vegetables</option>
                    <option value="pulses">Pulses</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price per KG (₹) *</label>
                  <input type="number" step="0.5" required className="form-input" value={productForm.price_per_kg} onChange={(e) => setProductForm({ ...productForm, price_per_kg: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Stock Qty (kg)</label>
                  <input type="number" className="form-input" value={productForm.stock_quantity} onChange={(e) => setProductForm({ ...productForm, stock_quantity: e.target.value })} />
                </div>

                <div className="form-group">
                  <label className="form-label">Freshness Tag</label>
                  <input type="text" className="form-input" value={productForm.freshness} onChange={(e) => setProductForm({ ...productForm, freshness: e.target.value })} />
                </div>

                <div className="form-group">
                  <label className="form-label">Discount %</label>
                  <input type="number" className="form-input" value={productForm.discount_percent} onChange={(e) => setProductForm({ ...productForm, discount_percent: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input type="url" className="form-input" value={productForm.image_url} onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })} />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows={3} className="form-input" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}></textarea>
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                {editingProduct ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
