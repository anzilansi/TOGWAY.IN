import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { MessageCircle } from 'lucide-react';

export const FloatingWhatsAppButton = () => {
  const { settings } = useSettings();
  const phone = settings?.whatsappNumber || '9037432244';
  const whatsappUrl = `https://wa.me/91${phone}?text=Hello%20TOGWAY%20UNISEX!%20I%20have%20a%20question%20about%20your%20clothing%20collection.`;

  return (
    <aside
      aria-label="Direct WhatsApp Ordering Support"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 999,
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
      }}
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.55rem',
          backgroundColor: '#22C55E',
          color: '#FFFFFF',
          padding: '0.62rem 1.05rem',
          borderRadius: '9999px',
          border: '1px solid rgba(255, 255, 255, 0.22)',
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(34, 197, 94, 0.28)',
          textDecoration: 'none',
          fontWeight: '700',
          fontSize: '0.82rem',
          letterSpacing: '0.02em',
          transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, background-color 0.2s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.backgroundColor = '#16A34A';
          e.currentTarget.style.boxShadow = '0 10px 26px rgba(15, 23, 42, 0.26), 0 4px 14px rgba(34, 197, 94, 0.38)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.backgroundColor = '#22C55E';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(15, 23, 42, 0.22), 0 2px 10px rgba(34, 197, 94, 0.28)';
        }}
      >
        <MessageCircle size={18} fill="#FFFFFF" />
        <span className="floating-text">Chat with Stylist</span>
        <span
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            display: 'inline-block',
            animation: 'pulse 1.5s infinite',
          }}
        />
      </a>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.3); }
          100% { opacity: 1; transform: scale(1); }
        }
        @media (max-width: 600px) {
          .floating-text {
            display: none !important;
          }
        }
      `}</style>
    </aside>
  );
};

