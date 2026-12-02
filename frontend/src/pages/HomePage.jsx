import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { productService } from '../services/productService';
import { ProductCard } from '../components/product/ProductCard';
import { TogwayEmblem } from '../components/common/TogwayEmblem';
import { TogwayLogo } from '../components/common/TogwayLogo';
import { WhatsAppOrderModal } from '../components/common/WhatsAppOrderModal';
import { getProductColorOptions, getColorImage, resolveVariant } from '../utils/productColors';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  MessageCircle,
  Sparkles,
  Layers,
  ChevronRight,
  TrendingUp,
  RefreshCw,
  Award,
} from 'lucide-react';

export const HomePage = () => {
  const { settings } = useSettings();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Category Tab: Exactly the 7 pure unisex categories
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showAllCatalog, setShowAllCatalog] = useState(false);
  const [isHeroOrderOpen, setIsHeroOrderOpen] = useState(false);

  const cleanHeroImage = settings?.heroBannerUrl && !settings.heroBannerUrl.includes('togway_commercial_banner')
    ? settings.heroBannerUrl
    : './images/hero_banner.jpg';

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [publicRes, featuredData, newArrivalsData, catData] = await Promise.all([
          productService.getPublicProducts({ size: 200 }),
          productService.getFeaturedProducts(),
          productService.getNewArrivals(),
          productService.getCategories(),
        ]);
        const publicList = Array.isArray(publicRes?.content) ? publicRes.content : [];
        setFeaturedProducts(publicList.length > 0 ? publicList : (featuredData || []));
        setNewArrivals(newArrivalsData || []);
        if (Array.isArray(catData) && catData.length > 0) {
          setCategories(catData.filter((c) => c.isActive !== false));
        }
      } catch (e) {
        console.error('Failed to load home page data', e);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  useEffect(() => {
    const onFilterCategory = (e) => {
      if (e.detail?.tab) {
        setActiveTab(e.detail.tab);
      }
    };
    const onSearch = (e) => {
      setSearchKeyword(e.detail?.keyword || '');
    };
    window.addEventListener('togway:filter-category', onFilterCategory);
    window.addEventListener('togway:search', onSearch);
    return () => {
      window.removeEventListener('togway:filter-category', onFilterCategory);
      window.removeEventListener('togway:search', onSearch);
    };
  }, []);

  const scrollToCatalog = (tabKey) => {
    if (tabKey) {
      setActiveTab(tabKey);
      window.dispatchEvent(new CustomEvent('togway:sync-tab', { detail: { tab: tabKey } }));
    }
    const el = document.getElementById('catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Filter products by selected Unisex tab + optional search keyword
  const getFilteredProducts = () => {
    const baseList = activeTab === 'ALL'
      ? featuredProducts
      : featuredProducts.filter((p) => {
          const slug = (p.categorySlug || '').toLowerCase();
          const name = (p.categoryName || '').toLowerCase();
          if (activeTab === 'SHIRTS') return slug === 'shirts' || name === 'shirts' || (slug.includes('shirt') && !slug.includes('tshirt'));
          if (activeTab === 'PANTS') return slug === 'pants' || name === 'pants' || (slug.includes('pant') && !slug.includes('track'));
          if (activeTab === 'HOODIES') return slug === 'hoodies' || name === 'hoodies' || slug.includes('hoodie');
          if (activeTab === '5-SLEEVE') return slug === 'five-sleeve' || slug === '5-sleeve' || name === '5-sleeve' || name === 'five sleeve';
          if (activeTab === 'FULL SLEEVE') return slug === 'full-sleeve' || name === 'full sleeve' || slug.includes('full-sleeve');
          if (activeTab === 'TRACK PANTS') return slug === 'track-pants' || name === 'track pants' || slug.includes('track');
          if (activeTab === 'ACCESSORIES') return slug === 'accessories' || name === 'accessories' || slug.includes('accessor');
          return true;
        });

    if (!searchKeyword.trim()) return baseList;
    const kw = searchKeyword.toLowerCase();
    return baseList.filter((p) =>
      p.name.toLowerCase().includes(kw) ||
      (p.categoryName && p.categoryName.toLowerCase().includes(kw)) ||
      (p.description && p.description.toLowerCase().includes(kw))
    );
  };

  const displayedProducts = getFilteredProducts();

  // Exactly the 7 pure unisex categories requested:
  const categoryBubbles = [
    { name: 'Shirts', slug: 'shirts', image: './images/minimal_shirt.jpg' },
    { name: 'Pants', slug: 'pants', image: './images/relaxed_trousers.jpg' },
    { name: 'Hoodies', slug: 'hoodies', image: './images/streetwear_hoodie.jpg' },
    { name: '5-Sleeve', slug: 'five-sleeve', image: './images/oversized_tshirt.jpg' },
    { name: 'Full Sleeve', slug: 'full-sleeve', image: './images/unisex_jacket.jpg' },
    { name: 'Track Pants', slug: 'track-pants', image: './images/relaxed_trousers.jpg' },
    { name: 'Accessories', slug: 'accessories', image: './images/hero_banner.jpg' },
  ];

  return (
    <div className="unisex-home-page" style={{ backgroundColor: 'transparent', color: '#111827', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* 1. STATIC EDITORIAL HERO — Silky Charcoal-to-Warm-Grey Gradient */}
      <section className="hero-editorial-section">
        <div className="hero-editorial-overlay" />

        <div className="container" style={{ position: 'relative', zIndex: 3, width: '100%' }}>
          <div className="hero-editorial-grid">
            {/* Left-aligned Editorial Copy */}
            <div className="hero-editorial-text-col">
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.35rem 0.9rem',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.26)',
                color: '#FFFFFF',
                fontSize: '0.72rem',
                fontWeight: '700',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '1.25rem',
              }}>
                <Sparkles size={13} color="#FBBF24" />
                TOG WAY - UNISEX CLOTHING STORE
              </span>

              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.2rem, 4.4vw, 3.65rem)',
                fontWeight: '900',
                lineHeight: '1.06',
                color: '#FFFFFF',
                letterSpacing: '-0.025em',
                marginBottom: '1rem',
                textTransform: 'uppercase',
                textShadow: '0 2px 16px rgba(0, 0, 0, 0.22)',
              }}>
                STYLE THAT MOVES WITH YOU.
              </h1>

              <p style={{
                fontSize: 'clamp(0.95rem, 1.45vw, 1.1rem)',
                color: 'rgba(241, 245, 249, 0.92)',
                lineHeight: '1.6',
                marginBottom: '2rem',
                maxWidth: '460px',
                fontWeight: '400',
              }}>
                Premium Unisex Clothing. Relaxed drapes and structured silhouettes designed for all.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => scrollToCatalog('ALL')}
                  className="hero-btn-primary"
                >
                  <span>EXPLORE DROP</span>
                  <ArrowRight size={16} className="hero-btn-arrow" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const heroProd = featuredProducts[0] || newArrivals[0];
                    if (heroProd) {
                      setIsHeroOrderOpen(true);
                    } else {
                      window.open(
                        `https://wa.me/91${settings?.whatsappNumber || '9037432244'}?text=Hello%20TOGWAY%20UNISEX!%20I%20am%20exploring%20your%20unisex%20collection.`,
                        '_blank'
                      );
                    }
                  }}
                  className="hero-btn-whatsapp"
                >
                  <MessageCircle size={16} />
                  <span>WHATSAPP ORDER</span>
                </button>
              </div>
            </div>

            {/* Right-aligned Clean Replaceable Hero Image */}
            <div className="hero-editorial-image-frame">
              <img
                src={cleanHeroImage}
                alt="TOG WAY Unisex Clothing Store"
                onError={(e) => { e.currentTarget.src = './images/hero_banner.jpg'; }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CIRCULAR CATEGORY STORIES (DYNAMICALLY LOADED & FULLY MANAGED VIA ADMIN) */}
      <section style={{
        padding: '3.25rem 0',
        backgroundColor: 'rgba(248, 249, 250, 0.55)',
        borderBottom: '1px solid #E5E7EB',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* High-Contrast Brand Watermark Logo (#000000) behind Category Section */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '52%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 0,
            pointerEvents: 'none',
            userSelect: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{
            width: 'clamp(150px, 18vw, 240px)',
            opacity: 0.35,
            filter: 'drop-shadow(0 4px 14px rgba(0, 0, 0, 0.18))',
          }}>
            <TogwayLogo width="100%" height="auto" color="#1a1a2e" />
          </div>
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '800', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              TOG WAY UNISEX CLOTHING STORE
            </span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', color: '#111827', marginTop: '4px', fontWeight: '900' }}>
              SHOP BY CATEGORY
            </h2>
          </div>

          <div
            className="unisex-bubbles-container"
            style={{
              display: 'flex',
              gap: '1.75rem',
              overflowX: 'auto',
              paddingBottom: '1rem',
              justifyContent: 'center',
              scrollbarWidth: 'none',
            }}
          >
            {(categories.length > 0 ? categories : categoryBubbles).map((cat, idx) => {
              const imageSrc = cat.imageUrl || cat.image || './images/minimal_shirt.jpg';
              const mapNameToTab = (name = '') => {
                const n = name.toLowerCase();
                if (n.includes('shirt')) return 'SHIRTS';
                if (n.includes('track')) return 'TRACK PANTS';
                if (n.includes('pant')) return 'PANTS';
                if (n.includes('hoodie')) return 'HOODIES';
                if (n.includes('5') || n.includes('five')) return '5-SLEEVE';
                if (n.includes('full')) return 'FULL SLEEVE';
                if (n.includes('accessor')) return 'ACCESSORIES';
                return 'ALL';
              };
              return (
                <button
                  key={cat.id || idx}
                  type="button"
                  onClick={() => scrollToCatalog(mapNameToTab(cat.name))}
                  className="category-bubble-link"
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <div className="category-bubble-ring">
                    <img
                      src={imageSrc}
                      alt={cat.name}
                      onError={(e) => { e.currentTarget.src = './images/minimal_shirt.jpg'; }}
                    />
                  </div>
                  <span style={{
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    color: '#111827',
                    textAlign: 'center',
                    lineHeight: '1.2',
                  }}>
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. TRENDING DROPS WITH THE 7 UNISEX FILTER TABS */}
      <section id="catalog-section" className="section-padding" style={{ backgroundColor: 'transparent', scrollMarginTop: '110px' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '2rem',
            gap: '1rem',
          }}>
            <div>
              <div style={{
                fontSize: '0.8rem',
                color: '#64748B',
                fontWeight: '800',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                marginBottom: '0.35rem',
              }}>
                <TrendingUp size={16} />
                LATEST UNISEX DROPS
              </div>
              <h2 style={{ fontSize: 'clamp(1.7rem, 3.5vw, 2.4rem)', color: '#111827', fontWeight: '900' }}>
                BESTSELLERS & POPULAR FITS
              </h2>
            </div>

            {/* Unisex Category Tabs Strip */}
            <div style={{
              display: 'flex',
              gap: '0.4rem',
              flexWrap: 'wrap',
              backgroundColor: '#F1F5F9',
              padding: '0.35rem',
              borderRadius: '8px',
            }}>
              {[
                { key: 'ALL', label: 'All Fits' },
                { key: 'SHIRTS', label: 'Shirts' },
                { key: 'PANTS', label: 'Pants' },
                { key: 'HOODIES', label: 'Hoodies' },
                { key: '5-SLEEVE', label: 'Five Sleeve' },
                { key: 'FULL SLEEVE', label: 'Full Sleeve' },
                { key: 'TRACK PANTS', label: 'Track Pants' },
                { key: 'ACCESSORIES', label: 'Accessories' },
              ].map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setActiveTab(tab.key);
                      window.dispatchEvent(new CustomEvent('togway:sync-tab', { detail: { tab: tab.key } }));
                    }}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '6px',
                      fontSize: '0.82rem',
                      fontWeight: active ? '800' : '600',
                      border: 'none',
                      backgroundColor: active ? '#111827' : 'transparent',
                      color: active ? '#FFFFFF' : '#475569',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Search Filter Pill */}
          {searchKeyword.trim() && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.82rem', color: '#475569', fontWeight: '600' }}>
                Showing results for <strong>"{searchKeyword}"</strong>
              </span>
              <button
                type="button"
                onClick={() => setSearchKeyword('')}
                style={{
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  color: '#111827',
                  backgroundColor: '#E2E8F0',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>
            </div>
          )}

          {/* Product Grid */}
          {loading ? (
            <div className="store-products-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1.5rem',
            }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton" style={{ aspectRatio: '3/4', borderRadius: '6px' }} />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div style={{ padding: '3.5rem', textAlign: 'center', color: '#64748B' }}>
              No products found in this category.
            </div>
          ) : (
            <div className="store-products-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1.5rem',
            }}>
              {(showAllCatalog ? displayedProducts : displayedProducts.slice(0, 8)).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {displayedProducts.length > 8 && (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <button
                type="button"
                onClick={() => setShowAllCatalog((prev) => !prev)}
                className="btn btn-secondary"
                style={{ padding: '0.9rem 2.5rem', fontSize: '0.92rem', fontWeight: '800', borderRadius: '8px' }}
              >
                <span>{showAllCatalog ? 'SHOW LESS' : 'VIEW FULL UNISEX CATALOG'}</span>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. EDITORIAL UNISEX BANNERS */}
      <section style={{ padding: '1rem 0 3.5rem 0', backgroundColor: 'transparent' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.5rem',
          }}>
            {/* Banner 1: Hoodies & 5-Sleeve */}
            <div className="editorial-banner-card">
              <img
                src={settings?.editorialBanner1Url || './images/streetwear_hoodie.jpg'}
                alt="Heavyweight Hoodies & 5-Sleeve"
                className="editorial-banner-bg"
                style={{ objectPosition: 'top center' }}
                loading="lazy"
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(10, 14, 26, 0.92) 0%, rgba(10, 14, 26, 0.42) 58%, transparent 100%)',
              }} />
              <div style={{ position: 'relative', zIndex: 2 }}>
                <span style={{ color: '#FBBF24', fontSize: '0.78rem', fontWeight: '800', letterSpacing: '0.08em' }}>
                  FEATURED EDITORIAL
                </span>
                <h3 style={{ fontSize: '1.8rem', color: '#FFFFFF', margin: '0.4rem 0 0.5rem 0', fontWeight: '800' }}>
                  Heavyweight Hoodies & 5-Sleeve
                </h3>
                <p style={{ color: '#F1F5F9', fontSize: '0.9rem', marginBottom: '1.25rem', maxWidth: '420px', opacity: 0.9 }}>
                  400 GSM French Terry and 260 GSM bio-washed combed cotton engineered for all.
                </p>
                <button
                  type="button"
                  onClick={() => scrollToCatalog('HOODIES')}
                  className="hero-btn-primary"
                  style={{ padding: '0.68rem 1.4rem', fontSize: '0.78rem' }}
                >
                  <span>Shop Hoodies</span>
                  <ArrowRight size={14} className="hero-btn-arrow" />
                </button>
              </div>
            </div>

            {/* Banner 2: Pants & Track Pants */}
            <div className="editorial-banner-card">
              <img
                src={settings?.editorialBanner2Url || './images/relaxed_trousers.jpg'}
                alt="Pants & Track Pants"
                className="editorial-banner-bg"
                style={{ objectPosition: 'top center' }}
                loading="lazy"
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(10, 14, 26, 0.92) 0%, rgba(10, 14, 26, 0.42) 58%, transparent 100%)',
              }} />
              <div style={{ position: 'relative', zIndex: 2 }}>
                <span style={{ color: '#FBBF24', fontSize: '0.78rem', fontWeight: '800', letterSpacing: '0.08em' }}>
                  EFFORTLESS DRAPING
                </span>
                <h3 style={{ fontSize: '1.8rem', color: '#FFFFFF', margin: '0.4rem 0 0.5rem 0', fontWeight: '800' }}>
                  Pants & Track Pants
                </h3>
                <p style={{ color: '#F1F5F9', fontSize: '0.9rem', marginBottom: '1.25rem', maxWidth: '420px', opacity: 0.9 }}>
                  Double pleats and wide-leg cargo silhouettes designed to fit every body effortlessly.
                </p>
                <button
                  type="button"
                  onClick={() => scrollToCatalog('TRACK PANTS')}
                  className="hero-btn-primary"
                  style={{ padding: '0.68rem 1.4rem', fontSize: '0.78rem' }}
                >
                  <span>Shop Track Pants</span>
                  <ArrowRight size={14} className="hero-btn-arrow" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FRESH DROPS SECTION */}
      <section className="section-padding" style={{ backgroundColor: 'rgba(248, 249, 250, 0.45)' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '2.5rem',
            gap: '1rem',
          }}>
            <div>
              <div style={{
                fontSize: '0.8rem',
                color: '#64748B',
                fontWeight: '800',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '0.35rem',
              }}>
                FRESH OFF THE LOOM
              </div>
              <h2 style={{ fontSize: 'clamp(1.7rem, 3.5vw, 2.4rem)', color: '#111827', fontWeight: '900' }}>NEW UNISEX ARRIVALS</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowAllCatalog(true);
                scrollToCatalog('ALL');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#111827',
                fontWeight: '700',
                fontSize: '0.92rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span>Explore All Releases</span>
              <ChevronRight size={18} />
            </button>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1.5rem',
          }}>
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHATSAPP PERSONAL STYLIST & CONTACT BANNER */}
      <section id="contact-section" style={{ padding: '4rem 0', backgroundColor: 'transparent', scrollMarginTop: '110px' }}>
        <div className="container">
          <div style={{
            backgroundColor: '#0F172A',
            borderRadius: '16px',
            overflow: 'hidden',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            boxShadow: '0 12px 35px rgba(0, 0, 0, 0.1)',
          }}>
            <div style={{ padding: '3.5rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{
                color: '#FBBF24',
                fontWeight: '800',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                fontSize: '0.82rem',
                marginBottom: '0.8rem',
              }}>
                TOGWAY PERSONAL STYLIST
              </span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', marginBottom: '1.2rem', color: '#FFFFFF', fontWeight: '800' }}>
                Real-Time Sizing & Fit Help on WhatsApp
              </h2>
              <p style={{ color: '#F1F5F9', fontSize: '0.98rem', lineHeight: '1.6', marginBottom: '2rem', opacity: 0.9 }}>
                Wondering whether a 5-Sleeve tee or Pleated Pant fits your body structure? Connect directly with our store team for personalized unisex measurements and reserved stock.
              </p>
              <div>
                <a
                  href={`https://wa.me/91${settings?.whatsappNumber || '9037432244'}?text=Hello%20TOGWAY%20UNISEX!%20I%20would%20like%20sizing%20guidance.`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-whatsapp"
                  style={{ padding: '0.9rem 2rem', fontSize: '0.95rem', borderRadius: '8px' }}
                >
                  <MessageCircle size={20} />
                  <span>Chat with Store Stylist</span>
                </a>
              </div>
            </div>

            <div style={{ minHeight: '340px' }}>
              <img
                src={settings?.stylistBannerUrl || './images/unisex_jacket.jpg'}
                alt="TOGWAY Unisex Showcase"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. VALUE BADGES */}
      <section style={{
        padding: '3rem 0',
        backgroundColor: '#F8F9FA',
        borderTop: '1px solid #E5E7EB',
      }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#E0E7FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3730A3', flexShrink: 0 }}>
                <Award size={24} />
              </div>
              <div>
                <h4 style={{ color: '#111827', fontSize: '0.95rem', marginBottom: '2px', fontWeight: '800' }}>Togway Clothing</h4>
                <p style={{ color: '#64748B', fontSize: '0.8rem' }}>Structured silhouettes crafted for everyone.</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(37, 211, 102, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#25D366', flexShrink: 0 }}>
                <MessageCircle size={24} />
              </div>
              <div>
                <h4 style={{ color: '#111827', fontSize: '0.95rem', marginBottom: '2px', fontWeight: '800' }}>WhatsApp Ordering</h4>
                <p style={{ color: '#64748B', fontSize: '0.8rem' }}>Direct confirmation with store concierge.</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D4ED8', flexShrink: 0 }}>
                <Truck size={24} />
              </div>
              <div>
                <h4 style={{ color: '#111827', fontSize: '0.95rem', marginBottom: '2px', fontWeight: '800' }}>Express Shipping</h4>
                <p style={{ color: '#64748B', fontSize: '0.8rem' }}>Fast delivery across India with tracking.</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7E22CE', flexShrink: 0 }}>
                <RefreshCw size={24} />
              </div>
              <div>
                <h4 style={{ color: '#111827', fontSize: '0.95rem', marginBottom: '2px', fontWeight: '800' }}>Easy 7-Day Exchange</h4>
                <p style={{ color: '#64748B', fontSize: '0.8rem' }}>Hassle-free size and color swaps.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .unisex-bubbles-container::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {isHeroOrderOpen && (featuredProducts[0] || newArrivals[0]) && (() => {
        const heroProd = featuredProducts[0] || newArrivals[0];
        const heroColors = getProductColorOptions(heroProd);
        const defaultColor = heroColors[0]?.color || heroProd.variants?.[0]?.color || '';
        const defaultSize = heroProd.variants?.[0]?.size || '';
        return (
          <WhatsAppOrderModal
            isOpen={isHeroOrderOpen}
            onClose={() => setIsHeroOrderOpen(false)}
            type="single"
            singleItemData={{
              product: heroProd,
              variant: resolveVariant(heroProd, defaultSize, defaultColor),
              quantity: 1,
              selectedColor: defaultColor,
              selectedSize: defaultSize,
              selectedImage: getColorImage(heroProd, defaultColor),
            }}
          />
        );
      })()}
    </div>
  );
};
