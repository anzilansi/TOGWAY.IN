import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import { MessageCircle, Phone, Mail, MapPin, ArrowUpRight, Instagram, Facebook } from 'lucide-react';
import { TogwayLogo } from './TogwayLogo';

export const Footer = () => {
  const { settings } = useSettings();

  const phone = settings?.phoneNumber || '9037432244';
  const whatsappNumber = settings?.whatsappNumber || '9037432244';
  const email = settings?.contactEmail || 'shereefmohmd2001@gmail.com';
  const address = settings?.storeAddress || 'TOGWAY UNISEX CLOTHING STORE, OPP GBHS WADAKKANCHERRY, THRISSUR, KERALA';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <footer style={{
      backgroundColor: 'var(--color-dark-indigo)',
      borderTop: '1px solid var(--border-light)',
      paddingTop: '4.5rem',
      paddingBottom: '2.5rem',
      color: 'var(--color-body-text)',
      position: 'relative',
      zIndex: 2,
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '3rem',
          marginBottom: '3.5rem',
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ marginBottom: '1.25rem' }}>
              <Link to="/" style={{ display: 'inline-block', textDecoration: 'none' }} aria-label="TOG WAY">
                <TogwayLogo height={64} color="var(--color-vanilla-cream)" />
              </Link>
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-muted-lavender)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              Contemporary unisex streetwear and modern everyday wardrobe essentials. Designed with structured silhouettes and premium fabrics that move with you.
            </p>
            <div style={{ display: 'flex', gap: '0.8rem' }}>
              <a
                href={`https://wa.me/91${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Direct WhatsApp"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-midnight-indigo)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-whatsapp)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--color-whatsapp)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
              >
                <MessageCircle size={18} />
              </a>
              <a
                href={settings?.instagramUrl || 'https://instagram.com/togwayunisex'}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-midnight-indigo)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-vanilla-cream)',
                  transition: 'all 0.2s ease',
                }}
              >
                <Instagram size={18} />
              </a>
              <a
                href={settings?.facebookUrl || 'https://facebook.com/togwayunisex'}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-midnight-indigo)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-vanilla-cream)',
                  transition: 'all 0.2s ease',
                }}
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: 'var(--color-vanilla-cream)', marginBottom: '1.2rem', fontSize: '1.05rem' }}>
              Navigation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.92rem' }}>
              <li><Link to="/" style={{ color: 'var(--color-muted-lavender)' }}>Home</Link></li>
              <li><Link to="/shop" style={{ color: 'var(--color-muted-lavender)' }}>All Collections</Link></li>
              <li><Link to="/shop?filter=new" style={{ color: 'var(--color-muted-lavender)' }}>New Arrivals</Link></li>
              <li><Link to="/cart" style={{ color: 'var(--color-muted-lavender)' }}>Shopping Bag</Link></li>
              <li><Link to="/contact" style={{ color: 'var(--color-muted-lavender)' }}>Contact Us</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ color: 'var(--color-vanilla-cream)', marginBottom: '1.2rem', fontSize: '1.05rem' }}>
              100% Unisex Categories
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.92rem' }}>
              <li><Link to="/shop?category=shirts" style={{ color: 'var(--color-muted-lavender)' }}>Shirts</Link></li>
              <li><Link to="/shop?category=pants" style={{ color: 'var(--color-muted-lavender)' }}>Pants</Link></li>
              <li><Link to="/shop?category=hoodies" style={{ color: 'var(--color-muted-lavender)' }}>Hoodies</Link></li>
              <li><Link to="/shop?category=five-sleeve" style={{ color: 'var(--color-muted-lavender)' }}>5-Sleeve</Link></li>
              <li><Link to="/shop?category=full-sleeve" style={{ color: 'var(--color-muted-lavender)' }}>Full Sleeve</Link></li>
              <li><Link to="/shop?category=track-pants" style={{ color: 'var(--color-muted-lavender)' }}>Track Pants</Link></li>
              <li><Link to="/shop?category=accessories" style={{ color: 'var(--color-muted-lavender)' }}>Accessories</Link></li>
            </ul>
          </div>

          {/* Direct Contact & Store Info */}
          <div>
            <h4 style={{ color: 'var(--color-vanilla-cream)', marginBottom: '1.2rem', fontSize: '1.05rem' }}>
              Direct Store Contact
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
              <a
                href={`https://wa.me/91${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  color: 'var(--color-whatsapp)',
                  fontWeight: '600',
                }}
              >
                <MessageCircle size={18} />
                WhatsApp: +91 {whatsappNumber}
                <ArrowUpRight size={14} />
              </a>

              <a
                href={`tel:${phone}`}
                style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--color-muted-lavender)' }}
              >
                <Phone size={16} /> +91 {phone}
              </a>

              <a
                href={`mailto:${email}`}
                style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--color-muted-lavender)' }}
              >
                <Mail size={16} /> {email}
              </a>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', color: 'var(--color-muted-lavender)', lineHeight: '1.4', textDecoration: 'none' }}
                title="View store location on Google Maps"
              >
                <MapPin size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{address}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid var(--border-light)',
          paddingTop: '1.8rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.85rem',
          color: 'var(--color-muted-lavender)',
        }}>
          <div>
            © {new Date().getFullYear()} {settings?.storeName || 'TOGWAY UNISEX'}. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>INR (₹) Currency</span>
            <span>Country: India</span>
            <span>WhatsApp Fast Checkout</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
