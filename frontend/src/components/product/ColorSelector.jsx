import React from 'react';

export const ColorSelector = ({ colors = [], selectedColor, onSelectColor }) => {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ marginBottom: '0.6rem' }}>
        <span style={{ fontSize: '0.88rem', fontWeight: '600', color: 'var(--color-vanilla-cream)' }}>
          Color: <strong style={{ color: 'var(--color-accent-gold)' }}>{selectedColor || 'Choose Color'}</strong>
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
        {colors.map((c) => {
          const isSelected = selectedColor === c.color;
          return (
            <button
              key={c.color}
              onClick={() => onSelectColor(c.color)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.55rem 0.95rem',
                borderRadius: 'var(--radius-sm)',
                border: isSelected
                  ? '1.5px solid var(--color-vanilla-cream)'
                  : '1px solid var(--border-light)',
                backgroundColor: isSelected ? 'rgba(238, 235, 218, 0.12)' : 'var(--color-midnight-indigo)',
                color: 'var(--color-vanilla-cream)',
                fontSize: '0.85rem',
                fontWeight: isSelected ? '700' : '500',
                transition: 'all 0.2s ease',
              }}
            >
              <span
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  backgroundColor: c.colorHex || '#282B4A',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  display: 'inline-block',
                }}
              />
              <span>{c.color}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
