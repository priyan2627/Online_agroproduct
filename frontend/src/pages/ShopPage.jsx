import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { api } from '../services/api';
import { Search, Filter, ArrowUpDown, Frown } from 'lucide-react';

export const ShopPage = ({ onShowToast }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [maxPrice, setMaxPrice] = useState(200);
  const [sort, setSort] = useState('newest');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const res = await api.getProducts({
          category,
          search,
          maxPrice,
          sort
        });
        if (res.success) {
          setProducts(res.products);
        }
      } catch (err) {
        console.error('Error fetching shop products:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [category, search, maxPrice, sort]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setSearchParams({ category: cat, search });
  };

  return (
    <div className="section-container">
      {/* Header & Title */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800 }}>Farm Fresh Shop</h1>
        <p style={{ color: '#64748b' }}>Browse our organic fruits, vegetables, and unpolished pulses</p>
      </div>

      {/* Filter and Sort Bar */}
      <div style={{ background: 'white', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.2rem', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Produce 🌿' },
            { id: 'fruits', label: 'Fruits 🍎' },
            { id: 'vegetables', label: 'Vegetables 🥦' },
            { id: 'pulses', label: 'Pulses 🫘' }
          ].map(c => (
            <button
              key={c.id}
              type="button"
              className={`weight-pill ${category === c.id ? 'active' : ''}`}
              style={{ padding: '0.55rem 1.1rem', fontSize: '0.9rem' }}
              onClick={() => handleCategoryChange(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search Input inside Shop */}
        <div style={{ position: 'relative', width: '260px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.4rem', borderRadius: '20px', padding: '0.45rem 1rem 0.45rem 2.4rem' }}
            placeholder="Search produce..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSearchParams({ category, search: e.target.value });
            }}
          />
        </div>

        {/* Sort dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowUpDown size={16} color="#64748b" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>Sort By:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{ padding: '0.45rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', fontWeight: 600, fontSize: '0.88rem' }}
          >
            <option value="newest">New Arrivals</option>
            <option value="popular">Popular & Discounts</option>
            <option value="low_high">Price: Low to High</option>
            <option value="high_low">Price: High to Low</option>
            <option value="a_z">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Product Grid / Empty State */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#2e7d32' }}>Loading fresh produce catalog...</div>
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 1rem', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <Frown size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.4rem', color: '#1e293b', fontWeight: 800 }}>No products found</h3>
          <p style={{ color: '#64748b', marginTop: '0.4rem', maxWidth: '400px', margin: '0.4rem auto 1.5rem' }}>
            We couldn't find any products matching your search term "{search}" or selected filter.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setCategory('all');
              setSearch('');
              setSearchParams({});
            }}
          >
            Clear Filters & View All
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenQuickView={setSelectedProduct}
              onShowToast={onShowToast}
            />
          ))}
        </div>
      )}

      {/* Product Quick View Modal */}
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
