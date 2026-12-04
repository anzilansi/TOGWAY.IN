import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { Heart, MessageCircle, ShoppingBag, Eye } from 'lucide-react';
import { WhatsAppOrderModal } from '../common/WhatsAppOrderModal';
import { getProductColorOptions, getColorImage, resolveVariant } from '../../utils/productColors';

export const ProductCard = ({ product }) => {
  const { settings } = useSettings();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addItem, openCart } = useCart();
  const [hovered, setHovered] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const colorOptions = getProductColorOptions(product);
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]?.color || '');

  const firstAvailableSize = (product.variants || []).find((v) => v.stockQuantity > 0)?.size
    || product.variants?.[0]?.size
    || '';
  const [selectedSize, setSelectedSize] = useState(firstAvailableSize);

  const isWishlisted = isInWishlist(product.id);

  const totalStock = product.totalStock !== undefined ? product.totalStock : (
    product.variants?.reduce((acc, v) => acc + (v.stockQuantity || 0), 0) || 0
  );

  const lowThreshold = settings?.lowStockThreshold || 5;
  const isOutOfStock = product.inStock === false || totalStock <= 0;
  const isLowStock = !isOutOfStock && totalStock > 0 && totalStock <= lowThreshold;

  const regularPrice = Number(product.regularPrice || 0);
  const salePrice = product.salePrice ? Number(product.salePrice) : null;
  const price = salePrice || regularPrice;
  const hasDiscount = salePrice && salePrice > 0 && salePrice < regularPrice;
  const discountPercent = hasDiscount ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;

  const mainImage = getColorImage(product, selectedColor);
  const secondaryImage = (product.images && product.images.length > 1 && product.images[1] !== mainImage)
    ? product.images[1]
    : null;

  const uniqueColors = colorOptions.map((c) => c.color);

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickAdd = (e, variant) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock && variant && variant.stockQuantity > 0) {
      addItem(product, variant, 1, selectedColor, mainImage);
      openCart();
    }
  };

  const handleWhatsAppOrder = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWhatsAppModalOpen(true);
  };

  return (
    <>
    <div
      className="tss-product-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '8px',
        border: '1px solid #E5E7EB',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'relative',
        boxShadow: hovered ? '0 12px 28px rgba(0, 0, 0, 0.08)' : '0 2px 8px rgba(0, 0, 0, 0.03)',
        transform: hovered ? 'translateY(-4px)' : 'none',
      }}
    >
      {/* 1. Image Container (3:4 Portrait Ratio) */}
      <Link
        to={`/product/${product.slug}`}
        style={{
          position: 'relative',
          display: 'block',
          aspectRatio: '3/4',
          overflow: 'hidden',
          backgroundColor: '#F8F9FA',
          textDecoration: 'none',
        }}
      >
        <img
          src={mainImage}
          alt={product.name}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
            opacity: isOutOfStock ? 0.72 : (hovered && secondaryImage ? 0 : 1),
          }}
        />

        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            loading="lazy"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
              transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
              transform: hovered ? 'scale(1.05)' : 'scale(1)',
              opacity: hovered ? (isOutOfStock ? 0.72 : 1) : 0,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Wishlist Heart Button (Top Right Floating Badge) */}
        <button
          onClick={handleWishlistClick}
          aria-label="Save to Wishlist"
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 5,
            transition: 'transform 0.2s ease, background-color 0.2s ease',
          }}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart
            size={18}
            color={isWishlisted ? '#E11D48' : '#64748B'}
            fill={isWishlisted ? '#E11D48' : 'none'}
          />
        </button>

        {/* Badges on Top Left */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          zIndex: 4,
        }}>
          {product.isFeatured && (
            <span style={{
              backgroundColor: '#FEF3C7',
              color: '#B45309',
              border: '1px solid #FDE68A',
              fontSize: '0.68rem',
              fontWeight: '800',
              padding: '0.2rem 0.5rem',
              borderRadius: '4px',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}>
              BESTSELLER
            </span>
          )}

          {product.isNewArrival && (
            <span style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              color: '#FFFFFF',
              fontSize: '0.68rem',
              fontWeight: '800',
              padding: '0.2rem 0.5rem',
              borderRadius: '4px',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}>
              NEW DROP
            </span>
          )}

          {isOutOfStock ? (
            <span style={{
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              fontSize: '0.68rem',
              fontWeight: '800',
              padding: '0.2rem 0.5rem',
              borderRadius: '4px',
              textTransform: 'uppercase',
            }}>
              SOLD OUT
            </span>
          ) : isLowStock ? (
            <span style={{
              backgroundColor: '#FFFBEB',
              color: '#D97706',
              border: '1px solid #FCD34D',
              fontSize: '0.68rem',
              fontWeight: '800',
              padding: '0.2rem 0.5rem',
              borderRadius: '4px',
              textTransform: 'uppercase',
            }}>
              FEW LEFT
            </span>
          ) : null}
        </div>

        {/* Quick Sizes Strip on Hover */}
        {product.variants && product.variants.length > 0 && (
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(6px)',
              borderTop: '1px solid #E5E7EB',
              padding: '0.5rem 0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              transform: hovered ? 'translateY(0)' : 'translateY(100%)',
              transition: 'transform 0.25s ease',
              zIndex: 4,
            }}
          >
            <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: '700', marginRight: '4px' }}>
              Sizes:
            </span>
            {Array.from(new Set(product.variants.map((v) => v.size))).map((sizeLabel) => {
              const v = resolveVariant(product, sizeLabel, selectedColor)
                || product.variants.find((item) => item.size === sizeLabel);
              const available = !isOutOfStock && v && v.stockQuantity > 0;
              return (
                <span
                  key={sizeLabel}
                  onClick={(e) => {
                    if (available) {
                      setSelectedSize(sizeLabel);
                      handleQuickAdd(e, v);
                    }
                  }}
                  className={`quick-size-chip ${available ? '' : 'disabled'}`}
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: '700',
                    padding: '2px 7px',
                    borderRadius: '4px',
                    border: '1px solid',
                    borderColor: available ? '#CBD5E1' : '#E2E8F0',
                    color: available ? '#1E2238' : '#94A3B8',
                    backgroundColor: available ? '#FFFFFF' : '#F1F5F9',
                    cursor: available ? 'pointer' : 'not-allowed',
                    opacity: available ? 1 : 0.45,
                    transition: 'all 0.15s ease',
                  }}
                  title={available ? `Add size ${sizeLabel} to bag` : 'Out of stock'}
                >
                  {sizeLabel}
                </span>
              );
            })}
          </div>
        )}
      </Link>

      {/* 2. Product Info */}
      <div className="tss-card-body" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
        <div>
          {/* Category Tag & Color Count */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            marginBottom: '0.3rem',
          }}>
            <span style={{
              fontSize: '0.72rem',
              color: '#64748B',
              fontWeight: '700',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}>
              {product.categoryName || 'OVERSIZED FIT'}
            </span>
            {uniqueColors.length > 0 && (
              <span style={{
                fontSize: '0.68rem',
                color: '#64748B',
                fontWeight: '600',
              }}>
                {uniqueColors.length} {uniqueColors.length === 1 ? 'Color' : 'Colors'}
              </span>
            )}
          </div>

          {/* Product Title */}
          <Link
            to={`/product/${product.slug}`}
            className="tss-card-title"
            style={{
              textDecoration: 'none',
              color: '#1E2238',
              fontWeight: '700',
              fontSize: '0.94rem',
              lineHeight: '1.4',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              marginBottom: '0.65rem',
            }}
          >
            {product.name}
          </Link>
        </div>

        {/* Pricing Row */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className="tss-card-price" style={{ fontSize: '1.1rem', fontWeight: '800', color: '#111827' }}>
              ₹{price.toLocaleString('en-IN')}
            </span>

            {hasDiscount && (
              <>
                <span style={{ fontSize: '0.85rem', color: '#94A3B8', textDecoration: 'line-through' }}>
                  ₹{regularPrice.toLocaleString('en-IN')}
                </span>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: '800',
                  color: '#DC2626',
                  backgroundColor: '#FEE2E2',
                  padding: '2px 6px',
                  borderRadius: '4px',
                }}>
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>

          {/* Interactive Color & Size Selectors */}
          {colorOptions.length > 0 && (
            <div className="tss-card-colors" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#64748B', marginRight: '0.15rem' }}>
                COLOR:
              </span>
              {colorOptions.map((c) => {
                const isSelected = selectedColor === c.color;
                return (
                  <button
                    key={c.color}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColor(c.color);
                    }}
                    title={c.color}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      height: '22px',
                      padding: '0 6px',
                      borderRadius: '999px',
                      border: isSelected ? '1.5px solid #111827' : '1px solid #CBD5E1',
                      backgroundColor: isSelected ? '#F1F5F9' : '#FFFFFF',
                      color: '#1E2238',
                      fontSize: '0.66rem',
                      fontWeight: isSelected ? '800' : '600',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: c.colorHex || '#282B4A',
                        border: '1px solid rgba(0,0,0,0.2)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ maxWidth: '72px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.color}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Interactive Size Selector Pills */}
          {product.variants && product.variants.length > 0 && (
            <div className="tss-card-sizes" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#64748B', marginRight: '0.15rem' }}>
                SIZE:
              </span>
              {Array.from(new Set(product.variants.map((v) => v.size))).map((sizeLabel) => {
                const sizeAvailable = !isOutOfStock && product.variants.some((v) => v.size === sizeLabel && v.stockQuantity > 0);
                const isSelected = selectedSize === sizeLabel;
                return (
                  <button
                    key={sizeLabel}
                    type="button"
                    disabled={!sizeAvailable}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (sizeAvailable) setSelectedSize(sizeLabel);
                    }}
                    style={{
                      minWidth: '28px',
                      height: '24px',
                      padding: '0 7px',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      borderRadius: '4px',
                      border: '1px solid',
                      borderColor: isSelected ? '#111827' : (sizeAvailable ? '#CBD5E1' : '#E2E8F0'),
                      backgroundColor: isSelected ? '#111827' : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : (sizeAvailable ? '#1E2238' : '#94A3B8'),
                      opacity: sizeAvailable ? 1 : 0.45,
                      cursor: sizeAvailable ? 'pointer' : 'not-allowed',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {sizeLabel}
                  </button>
                );
              })}
            </div>
          )}

          {/* Action Button: WhatsApp Direct Order */}
          {isOutOfStock ? (
            <button
              disabled
              style={{
                width: '100%',
                padding: '0.6rem',
                fontSize: '0.8rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                borderRadius: '6px',
                backgroundColor: '#F1F5F9',
                color: '#94A3B8',
                border: '1px solid #E2E8F0',
                cursor: 'not-allowed',
              }}
            >
              <span>Currently Sold Out</span>
            </button>
          ) : (
            <button
              onClick={handleWhatsAppOrder}
              className="btn btn-whatsapp tss-card-wa-btn"
              style={{
                width: '100%',
                padding: '0.6rem',
                fontSize: '0.8rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                borderRadius: '6px',
              }}
            >
              <MessageCircle size={16} />
              <span>Order via WhatsApp</span>
            </button>
          )}
        </div>
      </div>
    </div>

    {isWhatsAppModalOpen && (
      <WhatsAppOrderModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        type="single"
        singleItemData={
          product
            ? {
                product,
                variant: resolveVariant(product, selectedSize, selectedColor),
                quantity: 1,
                selectedColor,
                selectedSize,
                selectedImage: mainImage,
              }
            : null
        }
      />
    )}
    </>
  );
};
