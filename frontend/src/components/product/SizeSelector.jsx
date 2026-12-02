import React from 'react';

export const SizeSelector = ({ sizes = [], selectedSize, onSelectSize, getStockForSize }) => {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
        <span style={{ fontSize: '0.88rem', fontWeight: '600', color: 'var(--color-vanilla-cream)' }}>
          Select Size: <strong style={{ color: 'var(--color-accent-gold)' }}>{selectedSize || 'Choose Size'}</strong>
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
        {sizes.map((size) => {
          const isSelected = selectedSize === size;
          const stock = getStockForSize ? getStockForSize(size) : 10;
          const isOutOfStock = stock <= 0;

          return (
            <button
              key={size}
              onClick={() => !isOutOfStock && onSelectSize(size)}
              disabled={isOutOfStock}
              style={{
                minWidth: '46px',
                height: '44px',
                padding: '0 0.8rem',
                fontSize: '0.9rem',
                fontWeight: '700',
                borderRadius: 'var(--radius-sm)',
                border: isSelected
                  ? '2px solid var(--color-vanilla-cream)'
                  : isOutOfStock
                  ? '1px dashed rgba(165, 167, 203, 0.25)'
                  : '1px solid var(--border-light)',
                backgroundColor: isSelected
                  ? 'var(--color-vanilla-cream)'
                  : isOutOfStock
                  ? 'rgba(40, 43, 74, 0.3)'
                  : 'var(--color-midnight-indigo)',
                color: isSelected
                  ? 'var(--color-dark-indigo)'
                  : isOutOfStock
                  ? 'rgba(165, 167, 203, 0.4)'
                  : 'var(--color-vanilla-cream)',
                cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                position: 'relative',
                transition: 'all 0.2s ease',
              }}
            >
              {size}
              {isOutOfStock && (
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '10%',
                  right: '10%',
                  height: '1px',
                  backgroundColor: 'var(--color-danger)',
                  transform: 'rotate(-25deg)',
                }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
