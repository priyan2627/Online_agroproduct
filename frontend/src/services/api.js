// Frontend API Service Layer

const API_BASE =
  import.meta.env.VITE_API_URL || '/api';

const getHeaders = () => {
  const token = localStorage.getItem('agro_token');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Auth
  register: async (userData) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return res.json();
  },

  login: async (credentials) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return res.json();
  },

  googleAuth: async (googleData) => {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(googleData)
    });
    return res.json();
  },

  getProfile: async () => {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      headers: getHeaders()
    });
    return res.json();
  },

  updateProfile: async (data) => {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Products
  getProducts: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/products?${query}`);
    return res.json();
  },

  getProductById: async (id) => {
    const res = await fetch(`${API_BASE}/products/${id}`);
    return res.json();
  },

  getCategories: async () => {
    const res = await fetch(`${API_BASE}/products/categories`);
    return res.json();
  },

  getOffers: async () => {
    const res = await fetch(`${API_BASE}/products/offers`);
    return res.json();
  },

  // Cart
  getCart: async () => {
    const res = await fetch(`${API_BASE}/cart`, {
      headers: getHeaders()
    });
    return res.json();
  },

  addToCart: async (productId, weightGrams, quantity) => {
    const res = await fetch(`${API_BASE}/cart/add`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ product_id: productId, weight_grams: weightGrams, quantity })
    });
    return res.json();
  },

  updateCartItem: async (itemId, data) => {
    const res = await fetch(`${API_BASE}/cart/${itemId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  removeFromCart: async (itemId) => {
    const res = await fetch(`${API_BASE}/cart/${itemId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  clearCart: async () => {
    const res = await fetch(`${API_BASE}/cart/clear`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Addresses
  getAddresses: async () => {
    const res = await fetch(`${API_BASE}/addresses`, {
      headers: getHeaders()
    });
    return res.json();
  },

  addAddress: async (addressData) => {
    const res = await fetch(`${API_BASE}/addresses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(addressData)
    });
    return res.json();
  },

  updateAddress: async (id, addressData) => {
    const res = await fetch(`${API_BASE}/addresses/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(addressData)
    });
    return res.json();
  },

  deleteAddress: async (id) => {
    const res = await fetch(`${API_BASE}/addresses/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  setDefaultAddress: async (id) => {
    const res = await fetch(`${API_BASE}/addresses/${id}/default`, {
      method: 'PUT',
      headers: getHeaders()
    });
    return res.json();
  },

  // Orders & Payments
  createOrder: async (orderData) => {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(orderData)
    });
    return res.json();
  },

  getUserOrders: async () => {
    const res = await fetch(`${API_BASE}/orders`, {
      headers: getHeaders()
    });
    return res.json();
  },

  getOrderById: async (id) => {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
      headers: getHeaders()
    });
    return res.json();
  },

  trackOrder: async (id) => {
    const res = await fetch(`${API_BASE}/orders/track/${id}`);
    return res.json();
  },

  createRazorpayOrder: async (orderId) => {
    const res = await fetch(`${API_BASE}/payments/create-order`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ order_id: orderId })
    });
    return res.json();
  },

  verifyPayment: async (paymentData) => {
    const res = await fetch(`${API_BASE}/payments/verify`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(paymentData)
    });
    return res.json();
  },

  // Admin
  getAdminDashboard: async () => {
    const res = await fetch(`${API_BASE}/admin/dashboard`, {
      headers: getHeaders()
    });
    return res.json();
  },

  createProduct: async (formData) => {
    const token = localStorage.getItem('agro_token');
    const res = await fetch(`${API_BASE}/admin/products`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData
    });
    return res.json();
  },

  updateProduct: async (id, formData) => {
    const token = localStorage.getItem('agro_token');
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: 'PUT',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData
    });
    return res.json();
  },

  deleteProduct: async (id) => {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  getAdminOrders: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/admin/orders?${query}`, {
      headers: getHeaders()
    });
    return res.json();
  },

  updateOrderStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/admin/orders/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ order_status: status })
    });
    return res.json();
  },

  updatePaymentStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/admin/orders/${id}/payment`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ payment_status: status })
    });
    return res.json();
  },

  getAdminUsers: async () => {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: getHeaders()
    });
    return res.json();
  }
};
