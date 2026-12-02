import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { Sparkles } from 'lucide-react';

export const AnnouncementBar = () => {
  const { settings } = useSettings();
  const text = settings?.announcementBar || 'Free Shipping across India on orders over ₹1,999 | Direct WhatsApp Ordering';

  return (
    <div style={{
      backgroundColor: 'var(--color-midnight-indigo)',
      color: 'var(--color-vanilla-cream)',
      borderBottom: '1px solid var(--border-light)',
      padding: '0.45rem 1rem',
      fontSize: '0.82rem',
      fontWeight: '500',
      letterSpacing: '0.04em',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      textAlign: 'center',
      zIndex: 50,
      position: 'relative'
    }}>
      <Sparkles size={14} color="var(--color-accent-gold)" />
      <span>{text}</span>
    </div>
  );
};
