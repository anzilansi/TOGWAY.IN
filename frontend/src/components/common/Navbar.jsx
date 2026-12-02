import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Heart,
  ShieldCheck,
} from 'lucide-react';
import { TogwayLogo } from './TogwayLogo';

export const Navbar = () => {
  const { itemCount, openCart } = useCart();
  const { wishlistCount, openWishlist } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState('ALL');

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onTabSync = (e) => {
      if (e.detail?.tab) setActiveNav(e.detail.tab);
    };
    window.addEventListener('togway:sync-tab', onTabSync);
    return () => window.removeEventListener('togway:sync-tab', onTabSync);
  }, []);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const kw = searchQuery.trim();
    const triggerSearch = () => {
      window.dispatchEvent(new CustomEvent('togway:search', { detail: { keyword: kw } }));
      setTimeout(() => scrollToSection('catalog-section'), 60);
    };

    if (!isHome) {
      navigate('/');
      setTimeout(triggerSearch, 120);
    } else {
      triggerSearch();
    }
  };

  const handleCategoryClick = (item) => {
    setMobileMenuOpen(false);
    setActiveNav(item.tabKey || item.label);

    if (item.section === 'contact-section') {
      if (!isHome) {
        navigate('/');
        setTimeout(() => scrollToSection('contact-section'), 120);
      } else {
        scrollToSection('contact-section');
      }
      return;
    }

    const triggerFilter = () => {
      window.dispatchEvent(
        new CustomEvent('togway:filter-category', { detail: { tab: item.tabKey || 'ALL' } })
      );
      setTimeout(() => scrollToSection('catalog-section'), 60);
    };

    if (!isHome) {
      navigate('/');
      setTimeout(triggerFilter, 120);
    } else {
      triggerFilter();
    }
  };

  // Pure Unisex Specific Categories (Single-page smooth scroll & filter)
  const categoriesNav = [
    { label: 'ALL PRODUCTS', tabKey: 'ALL' },
    { label: 'SHIRTS', tabKey: 'SHIRTS' },
    { label: 'PANTS', tabKey: 'PANTS' },
    { label: 'HOODIES', tabKey: 'HOODIES' },
    { label: '5-SLEEVE', tabKey: '5-SLEEVE' },
    { label: 'FULL SLEEVE', tabKey: 'FULL SLEEVE' },
    { label: 'TRACK PANTS', tabKey: 'TRACK PANTS' },
    { label: 'ACCESSORIES', tabKey: 'ACCESSORIES' },
    { label: 'CONTACT', tabKey: 'CONTACT', section: 'contact-section' },
  ];

  const isSolidWhite = scrolled || !isHome || mobileMenuOpen;
  const textColor = isSolidWhite ? '#111827' : '#FFFFFF';
  const mutedTextColor = isSolidWhite ? '#475569' : 'rgba(241, 245, 249, 0.85)';

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        width: '100%',
        boxSizing: 'border-box',
        zIndex: 100,
        backgroundColor: isSolidWhite ? '#FFFFFF' : 'transparent',
        borderBottom: isSolidWhite ? '1px solid #E5E7EB' : '1px solid transparent',
        boxShadow: isSolidWhite ? '0 2px 12px rgba(15, 23, 42, 0.06)' : 'none',
        transition: 'background-color 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease',
      }}
    >
      {/* 1. MAIN HEADER BAR */}
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '70px',
          gap: '1.5rem',
        }}
      >
        {/* Mobile Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
          style={{
            display: 'none',
            color: textColor,
            padding: '0.4rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
          className="mobile-toggle"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        {/* Official TOG WAY Brand Logo */}
        <button
          type="button"
          onClick={() => {
            if (!isHome) navigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: 'none',
            border: 'none',
            padding: '4px 0',
            cursor: 'pointer',
            flexShrink: 0,
          }}
          aria-label="TOG WAY - Unisex Clothing Store"
        >
          <TogwayLogo
            height={50}
            color={textColor}
            style={{
              height: 'clamp(42px, 5vw, 52px)',
              width: 'auto',
              display: 'block',
              transition: 'color 0.25s ease, opacity 0.2s ease',
            }}
          />
        </button>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="header-search-form"
          style={{
            flex: 1,
            maxWidth: '520px',
            position: 'relative',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: isSolidWhite ? '#F8FAFC' : 'rgba(255, 255, 255, 0.14)',
              backdropFilter: isSolidWhite ? 'none' : 'blur(10px)',
              WebkitBackdropFilter: isSolidWhite ? 'none' : 'blur(10px)',
              border: isSolidWhite ? '1px solid #E2E8F0' : '1px solid rgba(255, 255, 255, 0.26)',
              borderRadius: 'var(--radius-full)',
              padding: '0.52rem 1.15rem',
              transition: 'all 0.25s ease',
            }}
          >
            <Search size={17} color={isSolidWhite ? '#64748B' : '#E2E8F0'} style={{ marginRight: '0.65rem', flexShrink: 0 }} />
            <input
              type="text"
              className={isSolidWhite ? 'solid-search-input' : 'glass-search-input'}
              placeholder="Search Shirts, Pants, Hoodies, 5-Sleeve, Track Pants..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (isHome) {
                  window.dispatchEvent(new CustomEvent('togway:search', { detail: { keyword: e.target.value } }));
                }
              }}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                outline: 'none',
                color: textColor,
                fontSize: '0.88rem',
              }}
            />
          </div>
        </form>

        {/* Header Actions (Wishlist & Cart) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', flexShrink: 0 }}>
          {/* Wishlist Button */}
          <button
            onClick={openWishlist}
            aria-label="Wishlist"
            style={{
              position: 'relative',
              background: 'none',
              border: 'none',
              color: textColor,
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s ease, color 0.25s ease',
            }}
            title="My Wishlist"
          >
            <Heart
              size={22}
              color={wishlistCount > 0 ? '#E11D48' : textColor}
              fill={wishlistCount > 0 ? '#E11D48' : 'none'}
            />
            {wishlistCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '2px',
                  right: '2px',
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  fontSize: '0.72rem',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart Button */}
          <button
            onClick={openCart}
            aria-label="Shopping Bag"
            style={{
              position: 'relative',
              background: 'none',
              border: 'none',
              color: textColor,
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'color 0.25s ease',
            }}
            title="Shopping Bag"
          >
            <ShoppingBag size={22} color={textColor} />
            {itemCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '2px',
                  right: '2px',
                  backgroundColor: isSolidWhite ? '#111827' : '#FFFFFF',
                  color: isSolidWhite ? '#FFFFFF' : '#111827',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  fontSize: '0.72rem',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 2. PURE UNISEX CATEGORIES STRIP */}
      <div
        className="desktop-subnav"
        style={{
          backgroundColor: isSolidWhite ? '#FFFFFF' : 'transparent',
          borderTop: isSolidWhite ? '1px solid #F1F5F9' : '1px solid rgba(255, 255, 255, 0.14)',
          overflowX: 'auto',
          transition: 'background-color 0.28s ease, border-color 0.28s ease',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.8rem',
            height: '44px',
            whiteSpace: 'nowrap',
          }}
        >
          {categoriesNav.map((item) => {
            const active = activeNav === item.tabKey;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleCategoryClick(item)}
                style={{
                  fontSize: '0.78rem',
                  fontWeight: active ? '800' : '600',
                  letterSpacing: '0.07em',
                  color: active ? textColor : mutedTextColor,
                  background: 'none',
                  border: 'none',
                  padding: '0.5rem 0',
                  borderBottom: active ? `2px solid ${textColor}` : '2px solid transparent',
                  cursor: 'pointer',
                  transition: 'color 0.2s ease, border-color 0.2s ease',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #E5E7EB',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.12)',
          }}
        >
          {/* Mobile Search */}
          <form onSubmit={(e) => { handleSearchSubmit(e); setMobileMenuOpen(false); }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 'var(--radius-sm)',
                padding: '0.65rem 0.9rem',
              }}
            >
              <Search size={18} color="#64748B" style={{ marginRight: '0.5rem' }} />
              <input
                type="text"
                className="solid-search-input"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: '#111827',
                  fontSize: '0.9rem',
                }}
              />
            </div>
          </form>

          {/* Mobile Categories Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingTop: '0.25rem' }}>
            {categoriesNav.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleCategoryClick(item)}
                style={{
                  textAlign: 'left',
                  color: '#111827',
                  fontSize: '0.92rem',
                  fontWeight: '700',
                  padding: '0.55rem 0',
                  borderBottom: '1px solid #F1F5F9',
                  background: 'none',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div style={{ paddingTop: '0.25rem' }}>
            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#111827',
                fontSize: '0.85rem',
                fontWeight: '700',
              }}
            >
              <ShieldCheck size={16} />
              <span>Admin Management Portal</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
