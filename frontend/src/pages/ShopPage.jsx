import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import { ProductCard } from '../components/product/ProductCard';
import { ProductFilters } from '../components/product/ProductFilters';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  Filter,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

export const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search states
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortOption, setSortOption] = useState('newest');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Load Categories once
  useEffect(() => {
    productService.getCategories()
      .then((data) => setCategories(data || []))
      .catch((e) => console.error('Failed to load categories', e));
  }, []);

  // Handle URL query parameters
  useEffect(() => {
    const catSlug = searchParams.get('category');
    if (catSlug && categories.length > 0) {
      const match = categories.find((c) => c.slug === catSlug);
      if (match) setSelectedCategoryId(match.id);
    } else if (!catSlug) {
      setSelectedCategoryId(null);
    }

    const keyword = searchParams.get('keyword') || searchParams.get('q');
    if (keyword) setSearchKeyword(keyword);
  }, [searchParams, categories]);

  // Load Products based on filters
  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await productService.getPublicProducts({
        categoryId: selectedCategoryId,
        keyword: searchKeyword.trim() || undefined,
        sort: sortOption,
        page,
        size: 16,
      });

      let content = res.content || [];

      // Client-side variant filtering for size & in-stock
      if (selectedSize) {
        content = content.filter((p) =>
          p.variants?.some((v) => v.size === selectedSize && v.stockQuantity > 0)
        );
      }

      if (inStockOnly) {
        content = content.filter((p) =>
          p.inStock !== false && p.variants?.some((v) => v.stockQuantity > 0)
        );
      }

      setProducts(content);
      setTotalPages(res.totalPages || 1);
      setTotalElements(res.totalElements || content.length);
    } catch (e) {
      console.error('Failed to fetch products', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [selectedCategoryId, searchKeyword, sortOption, page, selectedSize, inStockOnly]);

  const handleClearFilters = () => {
    setSelectedCategoryId(null);
    setSelectedSize(null);
    setInStockOnly(false);
    setSearchKeyword('');
    setSearchParams({});
  };

  const selectedCategoryObj = categories.find((c) => c.id === selectedCategoryId);

  return (
    <div className="shop-page" style={{ paddingTop: '2rem', paddingBottom: '5rem', backgroundColor: 'transparent', color: '#1E2238' }}>
      <div className="container">
        {/* The Souled Store Header Strip */}
        <div style={{
          borderBottom: '1px solid #E5E7EB',
          paddingBottom: '1.5rem',
          marginBottom: '2rem',
        }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '0.5rem' }}>
            <span>Home</span> / <span style={{ color: '#111827', fontWeight: '600' }}>Unisex</span>
            {selectedCategoryObj && (
              <> / <span style={{ color: '#111827', fontWeight: '700' }}>{selectedCategoryObj.name}</span></>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
            <div>
              <h1 style={{
                fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)',
                color: '#111827',
                textTransform: 'uppercase',
                fontWeight: '900',
                letterSpacing: '-0.01em',
              }}>
                {selectedCategoryObj ? selectedCategoryObj.name : "TOG WAY UNISEX CLOTHING STORE"}
              </h1>
              <span style={{ fontSize: '0.88rem', color: '#64748B' }}>
                {totalElements} {totalElements === 1 ? 'Design' : 'Designs Available'}
              </span>
            </div>

            {/* Top Sort By Dropdown (TSS Style) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '700' }}>
                SORT BY:
              </span>
              <div style={{ position: 'relative' }}>
                <select
                  value={sortOption}
                  onChange={(e) => { setSortOption(e.target.value); setPage(0); }}
                  style={{
                    appearance: 'none',
                    padding: '0.6rem 2.2rem 0.6rem 1rem',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: 'var(--radius-sm)',
                    color: '#111827',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  <option value="newest">Newest Releases</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Product Name (A-Z)</option>
                </select>
                <ChevronDown size={14} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#111827' }} />
              </div>
            </div>
          </div>

          {/* Quick Subcategory Pills (TSS Style) */}
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            overflowX: 'auto',
            paddingTop: '1.25rem',
            scrollbarWidth: 'none',
          }}>
            <button
              onClick={() => { setSelectedCategoryId(null); setSearchParams({}); }}
              style={{
                padding: '0.45rem 1.15rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8rem',
                fontWeight: '700',
                whiteSpace: 'nowrap',
                border: !selectedCategoryId ? '1.5px solid var(--color-midnight-indigo)' : '1px solid #E2E8F0',
                backgroundColor: !selectedCategoryId ? 'var(--color-midnight-indigo)' : '#FFFFFF',
                color: !selectedCategoryId ? '#FFFFFF' : '#475569',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              All Styles
            </button>
            {categories.map((c) => {
              const active = selectedCategoryId === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedCategoryId(c.id);
                    setSearchParams({ category: c.slug });
                  }}
                  style={{
                    padding: '0.45rem 1.15rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    whiteSpace: 'nowrap',
                    border: active ? '1.5px solid var(--color-midnight-indigo)' : '1px solid #E2E8F0',
                    backgroundColor: active ? 'var(--color-midnight-indigo)' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#475569',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Filter Toggle */}
        <div style={{ display: 'none', marginBottom: '1rem' }} className="mobile-filter-bar">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="btn btn-secondary"
            style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}
          >
            <Filter size={16} />
            <span>Filter Styles ({totalElements})</span>
          </button>
        </div>

        {/* Main Content Layout: Sidebar + Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '270px 1fr', gap: '2.5rem', alignItems: 'start' }} className="shop-layout">
          {/* Desktop Filters Sidebar */}
          <aside className="desktop-filters" style={{ position: 'sticky', top: '130px' }}>
            <ProductFilters
              categories={categories}
              selectedCategory={selectedCategoryId}
              onSelectCategory={(id) => {
                setSelectedCategoryId(id);
                const cat = categories.find((c) => c.id === id);
                if (cat) setSearchParams({ category: cat.slug });
                else setSearchParams({});
              }}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              inStockOnly={inStockOnly}
              onToggleInStock={setInStockOnly}
              onClearFilters={handleClearFilters}
            />
          </aside>

          {/* Product Grid Area */}
          <main>
            {/* Active Filter Pills Strip */}
            {(selectedCategoryId || selectedSize || inStockOnly || searchKeyword) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '700' }}>Active Filters:</span>
                {selectedCategoryObj && (
                  <span style={{
                    fontSize: '0.75rem',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    color: '#1E2238',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}>
                    {selectedCategoryObj.name}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => { setSelectedCategoryId(null); setSearchParams({}); }} />
                  </span>
                )}
                {selectedSize && (
                  <span style={{
                    fontSize: '0.75rem',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    color: '#1E2238',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}>
                    Size: {selectedSize}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSelectedSize(null)} />
                  </span>
                )}
                {inStockOnly && (
                  <span style={{
                    fontSize: '0.75rem',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    color: '#1E2238',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}>
                    In Stock Only
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setInStockOnly(false)} />
                  </span>
                )}
                <button
                  onClick={handleClearFilters}
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-midnight-indigo)',
                    fontWeight: '800',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    marginLeft: '0.5rem',
                  }}
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Catalog Grid */}
            {loading ? (
              <div className="store-products-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '1.5rem',
              }}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: '8px' }} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div style={{
                padding: '5rem 2rem',
                textAlign: 'center',
                backgroundColor: '#F8F9FA',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
              }}>
                <Sparkles size={40} color="var(--color-midnight-indigo)" style={{ margin: '0 auto 1rem auto' }} />
                <h3 style={{ marginBottom: '0.5rem', color: '#111827' }}>No styles match your filter</h3>
                <p style={{ color: '#64748B', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  Try removing some filters or search for another keyword like "Oversized", "Hoodie", or "Trousers".
                </p>
                <button
                  onClick={handleClearFilters}
                  className="btn btn-primary"
                  style={{ padding: '0.75rem 1.75rem' }}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="store-products-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '1.5rem',
              }}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .shop-layout {
            grid-template-columns: 1fr !important;
          }
          .desktop-filters {
            display: none !important;
          }
          .mobile-filter-bar {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
};
