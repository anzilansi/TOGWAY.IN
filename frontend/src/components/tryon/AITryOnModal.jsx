import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Camera,
  Upload,
  RefreshCw,
  ShoppingBag,
  MessageCircle,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { useTryOn } from '../../context/TryOnContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import { productService } from '../../services/productService';
import { getProductColorOptions, getColorImage, resolveVariant } from '../../utils/productColors';
import { generateStylistReview, compressImageFile } from '../../utils/tryOnStylist';
import { WhatsAppOrderModal } from '../common/WhatsAppOrderModal';

const OUTFIT_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'SHIRTS', label: 'Shirts' },
  { key: 'PANTS', label: 'Pants' },
  { key: '5-SLEEVE', label: '5-Sleeve' },
  { key: 'HOODIES', label: 'Hoodies' },
  { key: 'FULL SLEEVE', label: 'Full Sleeve' },
  { key: 'TRACK PANTS', label: 'Track Pants' },
];

export const AITryOnModal = () => {
  const {
    isTryOnOpen,
    initialProduct,
    initialColor,
    initialSize,
    customerPhoto,
    closeTryOn,
    saveCustomerPhoto,
    clearCustomerPhoto,
  } = useTryOn();
  const { addItem } = useCart();
  const { settings } = useSettings();

  const [catalog, setCatalog] = useState([]);
  const [outfitFilter, setOutfitFilter] = useState('ALL');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [isFitting, setIsFitting] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [showFitControls, setShowFitControls] = useState(false);

  // Smart garment overlay adjustments
  const [garmentScale, setGarmentScale] = useState(66);
  const [garmentTop, setGarmentTop] = useState(26);
  const [garmentOpacity, setGarmentOpacity] = useState(90);

  // Load store catalog when modal opens
  useEffect(() => {
    if (!isTryOnOpen) return;

    productService.getPublicProducts({ size: 100 })
      .then((res) => {
        const list = Array.isArray(res?.content) ? res.content : [];
        setCatalog(list);

        const targetProd = initialProduct || list[0] || null;
        if (targetProd) {
          setSelectedProduct(targetProd);
          const colorOpts = getProductColorOptions(targetProd);
          setSelectedColor(initialColor || colorOpts[0]?.color || targetProd.variants?.[0]?.color || '');
          const firstAvailSize = targetProd.variants?.find((v) => v.stockQuantity > 0)?.size || targetProd.variants?.[0]?.size || 'M';
          setSelectedSize(initialSize || firstAvailSize);
        }
      })
      .catch((err) => console.error('Failed to load catalog for AI Try-On:', err));
  }, [isTryOnOpen, initialProduct, initialColor, initialSize]);

  // Adjust default overlay position when switching between tops and bottoms
  useEffect(() => {
    if (!selectedProduct) return;
    const cat = (selectedProduct.categorySlug || selectedProduct.categoryName || '').toLowerCase();
    const isBottom = cat.includes('pant') || cat.includes('track') || cat.includes('trouser');
    setGarmentScale(isBottom ? 62 : 66);
    setGarmentTop(isBottom ? 46 : 25);
    setGarmentOpacity(90);
  }, [selectedProduct?.id]);

  // Trigger smooth fitting animation whenever photo, product, or color changes
  const triggerFittingAnimation = () => {
    setIsFitting(true);
    const timer = setTimeout(() => setIsFitting(false), 700);
    return () => clearTimeout(timer);
  };

  useEffect(() => {
    if (isTryOnOpen && customerPhoto && selectedProduct) {
      return triggerFittingAnimation();
    }
  }, [isTryOnOpen, customerPhoto, selectedProduct?.id, selectedColor]);

  if (!isTryOnOpen) return null;

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 900, 0.85);
      saveCustomerPhoto(compressed);
    } catch (err) {
      console.error('Failed to process uploaded photo:', err);
    } finally {
      e.target.value = '';
    }
  };

  const handleSelectOutfit = (prod) => {
    setSelectedProduct(prod);
    const colorOpts = getProductColorOptions(prod);
    setSelectedColor(colorOpts[0]?.color || prod.variants?.[0]?.color || '');
    const firstAvailSize = prod.variants?.find((v) => v.stockQuantity > 0)?.size || prod.variants?.[0]?.size || 'M';
    setSelectedSize(firstAvailSize);
    setAddedNotice(false);
  };

  const filteredOutfits = outfitFilter === 'ALL'
    ? catalog
    : catalog.filter((p) => {
        const slug = (p.categorySlug || p.categoryName || '').toLowerCase();
        if (outfitFilter === 'SHIRTS') return slug.includes('shirt') && !slug.includes('tshirt');
        if (outfitFilter === 'PANTS') return slug.includes('pant') && !slug.includes('track');
        if (outfitFilter === 'HOODIES') return slug.includes('hoodie');
        if (outfitFilter === '5-SLEEVE') return slug.includes('5-sleeve') || slug.includes('five-sleeve');
        if (outfitFilter === 'FULL SLEEVE') return slug.includes('full-sleeve') || slug.includes('full sleeve');
        if (outfitFilter === 'TRACK PANTS') return slug.includes('track');
        return true;
      });

  const colorOptions = selectedProduct ? getProductColorOptions(selectedProduct) : [];
  const uniqueSizes = selectedProduct
    ? Array.from(new Set((selectedProduct.variants || []).map((v) => v.size).filter(Boolean)))
    : ['S', 'M', 'L'];
  const activeColor = selectedColor || colorOptions[0]?.color || 'Standard';
  const activeSize = selectedSize || uniqueSizes[0] || 'M';
  const activeGarmentPhoto = selectedProduct ? getColorImage(selectedProduct, activeColor) : './images/minimal_shirt.jpg';
  const activeVariant = selectedProduct ? resolveVariant(selectedProduct, activeSize, activeColor) : null;

  const unitPrice = selectedProduct
    ? Number(selectedProduct.salePrice && Number(selectedProduct.salePrice) > 0 ? selectedProduct.salePrice : selectedProduct.regularPrice || 0)
    : 0;
  const currencySymbol = settings?.currencySymbol || '₹';
  const stylistReview = generateStylistReview(selectedProduct, activeColor);

  const handleAddToCartFromTryOn = () => {
    if (!selectedProduct) return;
    const variantToAdd = activeVariant || {
      id: selectedProduct.id,
      size: activeSize,
      color: activeColor,
      colorHex: colorOptions.find((c) => c.color === activeColor)?.colorHex || '#282B4A',
      sku: selectedProduct.sku,
      stockQuantity: 10,
    };
    const ok = addItem(selectedProduct, variantToAdd, 1, activeColor, activeGarmentPhoto);
    if (ok) {
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 2500);
    }
  };

  return (
    <>
      <div
        className="modal-overlay"
        onClick={closeTryOn}
        style={{ zIndex: 1100, padding: '1rem' }}
      >
        <div
          className="modal-content tryon-modal-container"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '100%',
            maxWidth: '980px',
            maxHeight: '92vh',
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            padding: 0,
          }}
        >
          {/* Top Modal Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.4rem',
            borderBottom: '1px solid #E5E7EB',
            backgroundColor: '#F8FAFC',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #111827 0%, #312E81 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FBBF24',
              }}>
                <Sparkles size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: '800', color: '#111827', lineHeight: 1.2 }}>
                  TOG WAY AI Try-On Studio
                </h3>
                <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: '600' }}>
                  Virtual Fitting Room &amp; Personal Stylist
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={closeTryOn}
              aria-label="Close AI Try-On Studio"
              style={{
                background: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                padding: '0.4rem',
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Modal Body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.4rem' }}>
            {!customerPhoto ? (
              /* STEP 1: Photo Upload & Camera Capture */
              <div style={{
                maxWidth: '520px',
                margin: '1.25rem auto',
                textAlign: 'center',
                padding: '2rem 1.5rem',
                backgroundColor: '#F8FAFC',
                borderRadius: '14px',
                border: '1.5px dashed #CBD5E1',
              }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: '#111827',
                  color: '#FBBF24',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem auto',
                }}>
                  <Camera size={28} />
                </div>

                <h4 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#111827', marginBottom: '0.5rem' }}>
                  Upload Your Photo to Try On
                </h4>
                <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Upload a clear front-facing photo or snap a quick selfie. Your photo stays saved for this session so you can mix &amp; match shirts, pants, and hoodies instantly.
                </p>

                <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <label
                    className="btn btn-primary"
                    style={{
                      padding: '0.85rem 1.35rem',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                      fontWeight: '800',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Camera size={18} />
                    <span>Take Selfie (Camera)</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="user"
                      onChange={handlePhotoUpload}
                      style={{ display: 'none' }}
                    />
                  </label>

                  <label
                    className="btn btn-secondary"
                    style={{
                      padding: '0.85rem 1.35rem',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                      fontWeight: '800',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      cursor: 'pointer',
                      backgroundColor: '#FFFFFF',
                      border: '1.5px solid #111827',
                      color: '#111827',
                    }}
                  >
                    <Upload size={18} />
                    <span>Upload From Gallery</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                {selectedProduct && (
                  <div style={{
                    marginTop: '1.5rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid #E2E8F0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    textAlign: 'left',
                  }}>
                    <img
                      src={activeGarmentPhoto}
                      alt={selectedProduct.name}
                      style={{ width: '44px', height: '54px', objectFit: 'cover', objectPosition: 'top center', borderRadius: '6px', border: '1px solid #E5E7EB' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>
                        Ready to try on:
                      </div>
                      <div style={{ fontSize: '0.86rem', color: '#111827', fontWeight: '800' }}>
                        {selectedProduct.name}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* STEP 2: Virtual Try-On Studio Workspace */
              <div className="tryon-studio-grid">
                {/* LEFT: Live Try-On Canvas */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{
                    position: 'relative',
                    aspectRatio: '3 / 4',
                    width: '100%',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                  }}>
                    {/* Customer Base Photo */}
                    <img
                      src={customerPhoto}
                      alt="Your Try-On Preview"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'top center',
                      }}
                    />

                    {/* Smart Garment Overlay */}
                    {selectedProduct && (
                      <div
                        style={{
                          position: 'absolute',
                          left: '50%',
                          top: `${garmentTop}%`,
                          width: `${garmentScale}%`,
                          transform: 'translateX(-50%)',
                          opacity: isFitting ? 0.25 : garmentOpacity / 100,
                          transition: 'all 0.35s ease',
                          pointerEvents: 'none',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          boxShadow: '0 14px 32px rgba(0, 0, 0, 0.28)',
                          border: '2px solid rgba(255, 255, 255, 0.65)',
                        }}
                      >
                        <img
                          src={activeGarmentPhoto}
                          alt={selectedProduct.name}
                          style={{
                            width: '100%',
                            height: 'auto',
                            display: 'block',
                            objectFit: 'cover',
                            objectPosition: 'top center',
                          }}
                        />
                      </div>
                    )}

                    {/* Top Canvas Actions */}
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      right: '10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}>
                      <button
                        type="button"
                        onClick={clearCustomerPhoto}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          backgroundColor: 'rgba(17, 24, 39, 0.85)',
                          color: '#FFFFFF',
                          border: '1px solid rgba(255,255,255,0.25)',
                          borderRadius: '999px',
                          padding: '0.35rem 0.75rem',
                          fontSize: '0.74rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        <RefreshCw size={12} />
                        <span>Change My Photo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowFitControls((prev) => !prev)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          backgroundColor: 'rgba(255, 255, 255, 0.92)',
                          color: '#111827',
                          border: '1px solid #CBD5E1',
                          borderRadius: '999px',
                          padding: '0.35rem 0.75rem',
                          fontSize: '0.74rem',
                          fontWeight: '800',
                          cursor: 'pointer',
                        }}
                      >
                        <SlidersHorizontal size={12} />
                        <span>Adjust Fit</span>
                      </button>
                    </div>

                    {/* Loading Overlay ("AI Stylist is fitting your outfit...") */}
                    {isFitting && (
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.58)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        gap: '0.65rem',
                        zIndex: 5,
                      }}>
                        <Sparkles size={28} color="#FBBF24" />
                        <div style={{ fontSize: '0.92rem', fontWeight: '800', letterSpacing: '0.02em' }}>
                          AI Stylist is fitting your outfit...
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Collapsible Fit Adjustment Controls */}
                  {showFitControls && (
                    <div style={{
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      padding: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.55rem',
                      fontSize: '0.76rem',
                      color: '#111827',
                    }}>
                      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: '700' }}>Size / Scale</span>
                        <input type="range" min="35" max="92" value={garmentScale} onChange={(e) => setGarmentScale(Number(e.target.value))} style={{ flex: 1 }} />
                      </label>
                      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: '700' }}>Vertical Fit</span>
                        <input type="range" min="10" max="65" value={garmentTop} onChange={(e) => setGarmentTop(Number(e.target.value))} style={{ flex: 1 }} />
                      </label>
                      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: '700' }}>Blend Opacity</span>
                        <input type="range" min="45" max="100" value={garmentOpacity} onChange={(e) => setGarmentOpacity(Number(e.target.value))} style={{ flex: 1 }} />
                      </label>
                    </div>
                  )}
                </div>

                {/* RIGHT: Outfit Switcher, Color Variants, AI Hype Card & Express Order */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: 0 }}>
                  {/* 1. Interactive Outfit Switcher Carousel */}
                  <div style={{
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E5E7EB',
                    borderRadius: '10px',
                    padding: '0.85rem',
                  }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#111827', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.55rem' }}>
                      Mix &amp; Match Store Outfits
                    </div>

                    {/* Category Filter Pills */}
                    <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', paddingBottom: '0.55rem' }}>
                      {OUTFIT_TABS.map((tab) => {
                        const active = outfitFilter === tab.key;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setOutfitFilter(tab.key)}
                            style={{
                              padding: '0.3rem 0.65rem',
                              borderRadius: '999px',
                              fontSize: '0.72rem',
                              fontWeight: '700',
                              whiteSpace: 'nowrap',
                              border: active ? '1px solid #111827' : '1px solid #CBD5E1',
                              backgroundColor: active ? '#111827' : '#FFFFFF',
                              color: active ? '#FFFFFF' : '#475569',
                              cursor: 'pointer',
                            }}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Horizontal Outfit Carousel */}
                    <div style={{ display: 'flex', gap: '0.6rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
                      {filteredOutfits.map((item) => {
                        const isCurrent = selectedProduct?.id === item.id;
                        const thumb = item.images?.[0] || './images/minimal_shirt.jpg';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectOutfit(item)}
                            style={{
                              width: '76px',
                              flexShrink: 0,
                              padding: '4px',
                              borderRadius: '8px',
                              border: isCurrent ? '2px solid #111827' : '1px solid #E2E8F0',
                              backgroundColor: '#FFFFFF',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <img
                              src={thumb}
                              alt={item.name}
                              style={{
                                width: '100%',
                                height: '82px',
                                objectFit: 'cover',
                                objectPosition: 'top center',
                                borderRadius: '5px',
                                marginBottom: '3px',
                              }}
                            />
                            <div style={{
                              fontSize: '0.66rem',
                              fontWeight: isCurrent ? '800' : '600',
                              color: '#111827',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}>
                              {item.name}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedProduct && (
                    <>
                      {/* Selected Product Header & Color Variants */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: '900', color: '#111827', lineHeight: 1.3 }}>
                            {selectedProduct.name}
                          </h4>
                          <span style={{ fontSize: '1.15rem', fontWeight: '900', color: '#111827', whiteSpace: 'nowrap' }}>
                            {currencySymbol}{unitPrice.toLocaleString('en-IN')}
                          </span>
                        </div>

                        {colorOptions.length > 0 && (
                          <div style={{ marginTop: '0.65rem' }}>
                            <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#475569', marginBottom: '0.4rem' }}>
                              COLOR: <strong style={{ color: '#111827' }}>{activeColor}</strong>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                              {colorOptions.map((c) => {
                                const isSel = activeColor === c.color;
                                return (
                                  <button
                                    key={c.color}
                                    type="button"
                                    onClick={() => setSelectedColor(c.color)}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.35rem',
                                      padding: '0.3rem 0.65rem',
                                      borderRadius: '999px',
                                      border: isSel ? '2px solid #111827' : '1px solid #CBD5E1',
                                      backgroundColor: isSel ? '#F1F5F9' : '#FFFFFF',
                                      color: '#111827',
                                      fontSize: '0.75rem',
                                      fontWeight: isSel ? '800' : '600',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <span style={{
                                      width: '11px',
                                      height: '11px',
                                      borderRadius: '50%',
                                      backgroundColor: c.colorHex || '#282B4A',
                                      border: '1px solid rgba(0,0,0,0.2)',
                                    }} />
                                    <span>{c.color}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 2. AI Stylist Compliment & Persuasion Card ("Pokki Parayal" / Hype Card) */}
                      <div style={{
                        background: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 100%)',
                        border: '1.5px solid #C7D2FE',
                        borderRadius: '12px',
                        padding: '1rem 1.1rem',
                        boxShadow: '0 4px 14px rgba(49, 46, 129, 0.08)',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontSize: '0.74rem',
                            fontWeight: '800',
                            color: '#312E81',
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                          }}>
                            <Sparkles size={14} color="#F59E0B" />
                            AI Personal Stylist
                          </span>
                          <span style={{
                            backgroundColor: '#111827',
                            color: '#FBBF24',
                            fontSize: '0.72rem',
                            fontWeight: '800',
                            padding: '0.2rem 0.65rem',
                            borderRadius: '999px',
                          }}>
                            {stylistReview.badgeText}
                          </span>
                        </div>

                        <p style={{ fontSize: '0.9rem', fontWeight: '700', color: '#111827', lineHeight: 1.5, marginBottom: '0.4rem' }}>
                          &ldquo;{stylistReview.message}&rdquo;
                        </p>
                        <p style={{ fontSize: '0.78rem', color: '#475569', fontWeight: '500' }}>
                          💡 {stylistReview.pairingTip}
                        </p>
                      </div>

                      {/* 3. Size Selector & Direct Order Actions */}
                      <div>
                        <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#475569', marginBottom: '0.4rem' }}>
                          SELECT SIZE: <strong style={{ color: '#111827' }}>{activeSize}</strong>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.9rem' }}>
                          {uniqueSizes.map((sz) => {
                            const isSel = activeSize === sz;
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setSelectedSize(sz)}
                                style={{
                                  minWidth: '40px',
                                  height: '36px',
                                  padding: '0 0.7rem',
                                  borderRadius: '6px',
                                  border: isSel ? '2px solid #111827' : '1px solid #CBD5E1',
                                  backgroundColor: isSel ? '#111827' : '#FFFFFF',
                                  color: isSel ? '#FFFFFF' : '#111827',
                                  fontSize: '0.82rem',
                                  fontWeight: '800',
                                  cursor: 'pointer',
                                }}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={handleAddToCartFromTryOn}
                            className="btn btn-primary"
                            style={{
                              flex: 1,
                              minWidth: '170px',
                              padding: '0.88rem 1rem',
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              fontWeight: '800',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.45rem',
                            }}
                          >
                            {addedNotice ? <Check size={17} /> : <ShoppingBag size={17} />}
                            <span>{addedNotice ? 'Added to Cart!' : 'Love the Look — Add to Cart'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setIsCheckoutOpen(true)}
                            className="btn btn-whatsapp"
                            style={{
                              flex: 1,
                              minWidth: '170px',
                              padding: '0.88rem 1rem',
                              borderRadius: '8px',
                              fontSize: '0.85rem',
                              fontWeight: '800',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.45rem',
                            }}
                          >
                            <MessageCircle size={17} />
                            <span>Book Now / Express Checkout</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Express WhatsApp Checkout Modal from Try-On */}
      {isCheckoutOpen && selectedProduct && (
        <WhatsAppOrderModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          type="single"
          singleItemData={{
            product: selectedProduct,
            variant: activeVariant,
            quantity: 1,
            selectedColor: activeColor,
            selectedSize: activeSize,
            selectedImage: activeGarmentPhoto,
          }}
        />
      )}
    </>
  );
};
