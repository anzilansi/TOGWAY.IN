import React from 'react';
import { Sparkles } from 'lucide-react';
import { useTryOn } from '../../context/TryOnContext';

export const FloatingTryOnButton = () => {
  const { openTryOn } = useTryOn();

  return (
    <button
      type="button"
      onClick={() => openTryOn()}
      aria-label="Open AI Virtual Try-On Studio"
      className="floating-tryon-btn"
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '24px',
        zIndex: 998,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        background: 'linear-gradient(135deg, #111827 0%, #312E81 100%)',
        color: '#FFFFFF',
        padding: '0.68rem 1.15rem',
        borderRadius: '9999px',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.28)',
        fontWeight: '800',
        fontSize: '0.82rem',
        letterSpacing: '0.02em',
        cursor: 'pointer',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 12px 28px rgba(15, 23, 42, 0.36)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(15, 23, 42, 0.28)';
      }}
    >
      <Sparkles size={16} color="#FBBF24" />
      <span>AI Try-On Studio</span>
    </button>
  );
};
