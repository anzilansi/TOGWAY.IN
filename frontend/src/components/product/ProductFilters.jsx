import React from 'react';
import { Filter, X, Check } from 'lucide-react';

export const ProductFilters = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  selectedSize,
  onSelectSize,
  inStockOnly,
  onToggleInStock,
  onClearFilters,
}) => {
  const commonSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '30', '32', '34'];

  const hasActiveFilters = !!selectedCategory || !!selectedSize || inStockOnly;

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      border: '1px solid #E5E7EB',
      borderRadius: '8px',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.8rem',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#111827', fontWeight: '800', fontSize: '1rem' }}>
          <Filter size={18} color="var(--color-midnight-indigo)" />
          <span>Filters</span>
        </div>

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            style={{
              fontSize: '0.8rem',
              color: 'var(--color-midnight-indigo)',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '0.2rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <X size={14} /> Clear all
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div>
        <h4 style={{ fontSize: '0.88rem', color: '#111827', fontWeight: '800', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Category
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button
            onClick={() => onSelectCategory(null)}
            style={{
              textAlign: 'left',
              fontSize: '0.88rem',
              color: !selectedCategory ? 'var(--color-midnight-indigo)' : '#475569',
              fontWeight: !selectedCategory ? '800' : '500',
              padding: '0.35rem 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <span>All Styles</span>
            {!selectedCategory && <Check size={16} color="var(--color-midnight-indigo)" />}
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id === selectedCategory ? null : cat.id)}
              style={{
                textAlign: 'left',
                fontSize: '0.88rem',
                color: selectedCategory === cat.id ? 'var(--color-midnight-indigo)' : '#475569',
                fontWeight: selectedCategory === cat.id ? '800' : '500',
                padding: '0.35rem 0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span>{cat.name}</span>
              {selectedCategory === cat.id && <Check size={16} color="var(--color-midnight-indigo)" />}
            </button>
          ))}
        </div>
      </div>

      {/* Size Filter */}
      <div>
        <h4 style={{ fontSize: '0.88rem', color: '#111827', fontWeight: '800', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Size
        </h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {commonSizes.map((size) => {
            const isSelected = selectedSize === size;
            return (
              <button
                key={size}
                onClick={() => onSelectSize(isSelected ? null : size)}
                style={{
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  borderRadius: '6px',
                  border: isSelected ? '2px solid var(--color-midnight-indigo)' : '1px solid #E2E8F0',
                  backgroundColor: isSelected ? 'var(--color-midnight-indigo)' : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#1E2238',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability / In-Stock Toggle */}
      <div>
        <h4 style={{ fontSize: '0.88rem', color: '#111827', fontWeight: '800', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Availability
        </h4>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', fontSize: '0.88rem', color: '#334155' }}>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onToggleInStock(e.target.checked)}
            style={{ width: '18px', height: '18px', accentColor: 'var(--color-midnight-indigo)', cursor: 'pointer' }}
          />
          <span>In Stock Only</span>
        </label>
      </div>
    </div>
  );
};
