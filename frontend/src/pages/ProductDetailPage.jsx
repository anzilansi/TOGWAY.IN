import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useSettings } from '../context/SettingsContext';
import { ImageGallery } from '../components/product/ImageGallery';
import { ProductCard } from '../components/product/ProductCard';
import { WhatsAppOrderModal } from '../components/common/WhatsAppOrderModal';
import { getProductColorOptions, getColorImage, resolveVariant } from '../utils/productColors';
import {
  ShoppingBag,
  MessageCircle,
  Truck,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Heart,
  Ruler,
  MapPin,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const ProductDetailPage = () => {
  const { slug } = useParams();
  const { addItem, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { settings } = useSettings();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Variant Selection State
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // TSS Features State
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [activeAccordion, setActiveAccordion] = useState('specs'); // 'specs', 'shipping', 'care'

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await productService.getProductBySlug(slug);
        setProduct(data);

        // Pre-select first available variant & color option
        const colorOpts = getProductColorOptions(data);
        if (data.variants && data.variants.length > 0) {
          const firstInStock = data.variants.find((v) => v.stockQuantity > 0) || data.variants[0];
          setSelectedSize(firstInStock.size);
          setSelectedColor(colorOpts[0]?.color || firstInStock.color);
        } else if (colorOpts.length > 0) {
          setSelectedColor(colorOpts[0].color);
        }

        // Fetch related products
        const related = await productService.getFeaturedProducts();
        setRelatedProducts(related.filter((p) => p.slug !== slug).slice(0, 4));
      } catch (err) {
        setError(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', backgroundColor: '#FFFFFF' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
          <div className="skeleton" style={{ aspectRatio: '3/4', borderRadius: '8px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="skeleton" style={{ height: '24px', width: '30%' }} />
            <div className="skeleton" style={{ height: '40px', width: '80%' }} />
            <div className="skeleton" style={{ height: '30px', width: '40%' }} />
            <div className="skeleton" style={{ height: '120px', width: '100%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
        <AlertCircle size={48} color="var(--color-danger)" style={{ margin: '0 auto 1rem auto' }} />
        <h2 style={{ marginBottom: '1rem', color: '#111827' }}>Style Not Found</h2>
        <p style={{ color: '#64748B', marginBottom: '2rem' }}>
          The requested product could not be located in our catalog.
        </p>
        <Link to="/shop" className="btn btn-primary">
          Return to Unisex Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);

  // Find currently active variant based on size & color
  const activeVariant = resolveVariant(product, selectedSize, selectedColor);

  const availableStock = activeVariant ? activeVariant.stockQuantity : 0;
  const lowThreshold = settings?.lowStockThreshold || 5;
  const isOutOfStock = product?.inStock === false || availableStock <= 0;
  const isLowStock = !isOutOfStock && availableStock > 0 && availableStock <= lowThreshold;

  const regularPrice = Number(product.regularPrice || 0);
  const salePrice = product.salePrice ? Number(product.salePrice) : null;
  const price = salePrice || regularPrice;
  const hasDiscount = salePrice && salePrice > 0 && salePrice < regularPrice;
  const discountPercent = hasDiscount ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;

  // Unique sizes and colors available across all variants (up to 10 colors)
  const uniqueSizes = [...new Set(product.variants?.map((v) => v.size) || [])];
  const uniqueColors = getProductColorOptions(product);
  const activeColorImage = getColorImage(product, selectedColor);

  const handleAddToCart = () => {
    if (!activeVariant || activeVariant.stockQuantity <= 0) return;
    addItem(product, activeVariant, quantity, selectedColor, activeColorImage);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
    openCart();
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus({ success: true, message: `Delivery available for ${pincode} via Bluedart. Expected in 3-4 business days.` });
    } else {
      setPincodeStatus({ success: false, message: 'Please enter a valid 6-digit Indian PIN code.' });
    }
  };

  return (
    <div className="product-detail-page" style={{ backgroundColor: 'transparent', paddingBottom: '6rem', color: '#1E2238' }}>
      {/* Breadcrumb Navigation */}
      <div style={{ borderBottom: '1px solid #E5E7EB', padding: '0.85rem 0', backgroundColor: '#F8F9FA' }}>
        <div className="container" style={{ fontSize: '0.8rem', color: '#64748B' }}>
          <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 0.5rem' }}>/</span>
          <Link to="/shop" style={{ color: '#64748B', textDecoration: 'none' }}>Unisex</Link>
          {product.categoryName && (
            <>
              <span style={{ margin: '0 0.5rem' }}>/</span>
              <Link to={`/shop?category=${product.categorySlug || ''}`} style={{ color: '#64748B', textDecoration: 'none' }}>
                {product.categoryName}
              </Link>
            </>
          )}
          <span style={{ margin: '0 0.5rem' }}>/</span>
          <span style={{ color: '#111827', fontWeight: '700' }}>{product.name}</span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2.5rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '3.5rem',
          alignItems: 'start',
        }}>
          {/* Left Column: Image Gallery */}
          <div>
            <ImageGallery images={product.images} productName={product.name} activeImage={activeColorImage} />
          </div>

          {/* Right Column: TSS Product Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <span style={{
                fontSize: '0.82rem',
                color: '#64748B',
                fontWeight: '800',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '0.4rem',
                display: 'block',
              }}>
                {product.categoryName || 'TOGWAY EXCLUSIVE'} • OVERSIZED FIT
              </span>

              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.7rem, 3.5vw, 2.3rem)',
                fontWeight: '900',
                color: '#111827',
                lineHeight: '1.2',
                marginBottom: '0.65rem',
              }}>
                {product.name}
              </h1>

              <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                SKU: <span style={{ fontFamily: 'monospace', color: '#111827', fontWeight: '700' }}>{product.sku}</span>
              </div>
            </div>

            {/* Price Box (The Souled Store Style) */}
            <div style={{
              backgroundColor: '#F8F9FA',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              padding: '1.25rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.85rem', fontWeight: '900', color: '#111827' }}>
                  ₹{price.toLocaleString('en-IN')}
                </span>

                {hasDiscount && (
                  <>
                    <span style={{ fontSize: '1.15rem', color: '#94A3B8', textDecoration: 'line-through' }}>
                      ₹{regularPrice.toLocaleString('en-IN')}
                    </span>
                    <span style={{
                      backgroundColor: '#FEE2E2',
                      color: '#DC2626',
                      border: '1px solid #FECACA',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.82rem',
                      fontWeight: '800',
                    }}>
                      {discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '6px' }}>
                Inclusive of all taxes • Free Express Shipping on orders above ₹1,999
              </div>
            </div>

            {/* Color Swatches */}
            {uniqueColors.length > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#111827' }}>
                    COLOR: <span style={{ color: 'var(--color-midnight-indigo)' }}>{selectedColor}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {uniqueColors.map((c) => {
                    const isSelected = selectedColor === c.color;
                    return (
                      <button
                        key={c.color}
                        onClick={() => setSelectedColor(c.color)}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: c.colorHex || '#282B4A',
                          border: isSelected ? '3px solid var(--color-midnight-indigo)' : '1px solid #CBD5E1',
                          boxShadow: isSelected ? '0 0 8px rgba(40, 43, 74, 0.4)' : 'none',
                          cursor: 'pointer',
                          transition: 'transform 0.2s ease',
                          transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                        }}
                        title={c.color}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Chips & Size Guide (TSS Signature) */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#111827' }}>
                  SELECT SIZE
                </span>
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-midnight-indigo)',
                    fontSize: '0.82rem',
                    fontWeight: '800',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    cursor: 'pointer',
                  }}
                >
                  <Ruler size={15} />
                  <span>Size Chart</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                {uniqueSizes.map((size) => {
                  const isSelected = selectedSize === size;
                  const variantForSize = product.variants?.find(
                    (v) => v.size === size && v.color === selectedColor
                  ) || product.variants?.find((v) => v.size === size);
                  const isAvailable = variantForSize && variantForSize.stockQuantity > 0;

                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      style={{
                        minWidth: '50px',
                        height: '46px',
                        padding: '0 0.85rem',
                        fontSize: '0.9rem',
                        fontWeight: '800',
                        borderRadius: '6px',
                        border: isSelected
                          ? '2px solid var(--color-midnight-indigo)'
                          : '1px solid #CBD5E1',
                        backgroundColor: isSelected
                          ? 'var(--color-midnight-indigo)'
                          : '#FFFFFF',
                        color: isSelected
                          ? '#FFFFFF'
                          : isAvailable
                          ? '#1E2238'
                          : '#94A3B8',
                        opacity: isAvailable ? 1 : 0.4,
                        cursor: isAvailable ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s ease',
                      }}
                      title={isAvailable ? `${variantForSize.stockQuantity} in stock` : 'Out of stock'}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {/* Stock Status Pill */}
              <div style={{ marginTop: '0.75rem' }}>
                {isOutOfStock ? (
                  <span style={{ fontSize: '0.82rem', color: '#DC2626', fontWeight: '700' }}>
                    ✕ Out of Stock for selected size
                  </span>
                ) : isLowStock ? (
                  <span style={{ fontSize: '0.82rem', color: '#D97706', fontWeight: '700' }}>
                    ⚡ Hurry! Only {availableStock} units remaining in this size
                  </span>
                ) : (
                  <span style={{ fontSize: '0.82rem', color: '#16A34A', fontWeight: '700' }}>
                    ✓ In Stock & Ready to Dispatch
                  </span>
                )}
              </div>
            </div>

            {/* Quantity Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#111827' }}>
                QUANTITY:
              </span>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: 'var(--radius-sm)',
              }}>
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{ padding: '0.5rem 0.8rem', background: 'none', border: 'none', color: '#1E2238', cursor: 'pointer' }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ padding: '0.5rem 1rem', fontWeight: '800', color: '#111827', minWidth: '40px', textAlign: 'center' }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  disabled={quantity >= availableStock}
                  style={{ padding: '0.5rem 0.8rem', background: 'none', border: 'none', color: '#1E2238', cursor: 'pointer', opacity: quantity >= availableStock ? 0.4 : 1 }}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Action Buttons: ADD TO CART, WHATSAPP ORDER & AI TRY-ON */}
            <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="btn btn-primary"
                style={{
                  flex: 1,
                  minWidth: '150px',
                  padding: '1.05rem',
                  fontSize: '0.95rem',
                  fontWeight: '800',
                  letterSpacing: '0.04em',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  opacity: isOutOfStock ? 0.5 : 1,
                }}
              >
                <ShoppingBag size={20} />
                <span>{isOutOfStock ? 'OUT OF STOCK' : 'ADD TO BAG'}</span>
              </button>

              <button
                onClick={() => setIsWhatsAppModalOpen(true)}
                disabled={isOutOfStock}
                className="btn btn-whatsapp"
                style={{
                  flex: 1,
                  minWidth: '150px',
                  padding: '1.05rem',
                  fontSize: '0.95rem',
                  fontWeight: '800',
                  letterSpacing: '0.04em',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  opacity: isOutOfStock ? 0.5 : 1,
                }}
              >
                <MessageCircle size={20} />
                <span>ORDER ON WHATSAPP</span>
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #CBD5E1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
              >
                <Heart
                  size={22}
                  color={isWishlisted ? '#E11D48' : '#64748B'}
                  fill={isWishlisted ? '#E11D48' : 'none'}
                />
              </button>
            </div>

            {/* Added to Bag notification toast */}
            {addedSuccess && (
              <div style={{
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--color-success-bg)',
                border: '1px solid var(--color-success)',
                borderRadius: '6px',
                color: 'var(--color-success)',
                fontSize: '0.88rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}>
                <CheckCircle size={18} />
                <span>Added to bag! Tap the bag icon in top-right to view.</span>
              </div>
            )}

            {/* Pincode Estimator (TSS Feature) */}
            <div style={{
              backgroundColor: '#F8F9FA',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              padding: '1.25rem',
              marginTop: '0.5rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontWeight: '700', fontSize: '0.85rem', color: '#111827' }}>
                <MapPin size={17} color="var(--color-midnight-indigo)" />
                <span>DELIVERY ESTIMATOR & COD CHECK</span>
              </div>
              <form onSubmit={handlePincodeCheck} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Enter 6-digit Indian Pincode (e.g. 682016)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  maxLength={6}
                  style={{
                    flex: 1,
                    padding: '0.65rem 0.9rem',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    color: '#111827',
                    fontSize: '0.85rem',
                  }}
                />
                <button type="submit" className="btn btn-secondary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.82rem', fontWeight: '800' }}>
                  Check
                </button>
              </form>
              {pincodeStatus && (
                <div style={{
                  fontSize: '0.8rem',
                  marginTop: '0.6rem',
                  color: pincodeStatus.success ? '#16A34A' : '#DC2626',
                  fontWeight: '600',
                }}>
                  {pincodeStatus.message}
                </div>
              )}
            </div>

            {/* Product Specifications & Details Accordions */}
            <div style={{
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              overflow: 'hidden',
              backgroundColor: '#FFFFFF',
            }}>
              {/* Accordion 1: Description & Specs */}
              <div style={{ borderBottom: '1px solid #E5E7EB' }}>
                <button
                  onClick={() => setActiveAccordion(activeAccordion === 'specs' ? '' : 'specs')}
                  style={{
                    width: '100%',
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    color: '#111827',
                    fontWeight: '800',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>PRODUCT SPECIFICATIONS & FIT</span>
                  {activeAccordion === 'specs' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {activeAccordion === 'specs' && (
                  <div style={{ padding: '0 1.25rem 1.25rem 1.25rem', fontSize: '0.88rem', color: '#475569', lineHeight: '1.7' }}>
                    <p style={{ marginBottom: '0.75rem' }}>{product.description}</p>
                    <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <li><strong>Fabric:</strong> 100% Combed Heavyweight Bio-Washed Cotton (260+ GSM)</li>
                      <li><strong>Silhouette:</strong> Modern Dropped-Shoulder Unisex Oversized Cut</li>
                      <li><strong>Neckline:</strong> Lycra-Ribbed Crewneck with Reinforced Neck Tape</li>
                      <li><strong>Country of Origin:</strong> Proudly Crafted & Finished in India</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Accordion 2: Shipping & Returns */}
              <div style={{ borderBottom: '1px solid #E5E7EB' }}>
                <button
                  onClick={() => setActiveAccordion(activeAccordion === 'shipping' ? '' : 'shipping')}
                  style={{
                    width: '100%',
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    color: '#111827',
                    fontWeight: '800',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>SHIPPING, RETURNS & REPLACEMENTS</span>
                  {activeAccordion === 'shipping' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {activeAccordion === 'shipping' && (
                  <div style={{ padding: '0 1.25rem 1.25rem 1.25rem', fontSize: '0.88rem', color: '#475569', lineHeight: '1.7' }}>
                    <p style={{ marginBottom: '0.5rem' }}>• <strong>Express Dispatch:</strong> Dispatched within 24 hours of order confirmation.</p>
                    <p style={{ marginBottom: '0.5rem' }}>• <strong>Delivery Timeline:</strong> 3-5 business days across metros and tier-1/2 cities.</p>
                    <p>• <strong>Hassle-Free Exchange:</strong> 7-day doorstep size replacement for unworn garments with original tags.</p>
                  </div>
                )}
              </div>

              {/* Accordion 3: Wash & Care */}
              <div>
                <button
                  onClick={() => setActiveAccordion(activeAccordion === 'care' ? '' : 'care')}
                  style={{
                    width: '100%',
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    color: '#111827',
                    fontWeight: '800',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>WASH & GARMENT CARE INSTRUCTIONS</span>
                  {activeAccordion === 'care' ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {activeAccordion === 'care' && (
                  <div style={{ padding: '0 1.25rem 1.25rem 1.25rem', fontSize: '0.88rem', color: '#475569', lineHeight: '1.7' }}>
                    <p>• Machine wash cold inside out with similar dark/indigo tones.</p>
                    <p>• Do not tumble dry. Line dry in shade to preserve bio-wash luster.</p>
                    <p>• Warm iron inside out. Do not bleach or dry clean.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section style={{ marginTop: '5rem', paddingTop: '3rem', borderTop: '1px solid #E5E7EB' }}>
            <div style={{ marginBottom: '2rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-midnight-indigo)', fontWeight: '800', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                COMPLETE THE LOOK
              </span>
              <h2 style={{ fontSize: '1.8rem', color: '#111827', fontWeight: '900', marginTop: '4px' }}>
                SIMILAR STREETWEAR STYLES
              </h2>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1.5rem',
            }}>
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* WhatsApp Modal for Direct Order Confirmation */}
      <WhatsAppOrderModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        type="single"
        singleItemData={
          isWhatsAppModalOpen && product && activeVariant
            ? {
                product,
                variant: activeVariant,
                quantity,
                selectedColor,
                selectedSize,
                selectedImage: activeColorImage,
              }
            : null
        }
      />

      {/* Size Chart Modal */}
      {isSizeGuideOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(17, 24, 39, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem',
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '10px',
            width: '100%',
            maxWidth: '560px',
            padding: '2rem',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.3rem', color: '#111827', fontWeight: '800' }}>
                TOGWAY Oversized Sizing Chart (Inches)
              </h3>
              <button onClick={() => setIsSizeGuideOpen(false)} style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}>
                ✕
              </button>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.25rem' }}>
              All measurements are in inches. Designed with an intentional dropped shoulder relaxed streetwear drape.
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'center' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8F9FA', color: '#111827', fontWeight: '800' }}>
                  <th style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>Size</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>Chest</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>Length</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>Shoulder</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB', fontWeight: '700' }}>S</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>42"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>28"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>21"</td>
                </tr>
                <tr style={{ backgroundColor: '#F8F9FA' }}>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB', fontWeight: '700' }}>M</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>44"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>29"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>22"</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB', fontWeight: '700' }}>L</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>46"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>30"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>23"</td>
                </tr>
                <tr style={{ backgroundColor: '#F8F9FA' }}>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB', fontWeight: '700' }}>XL</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>48"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>31"</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #E5E7EB' }}>24"</td>
                </tr>
              </tbody>
            </table>
            <button
              onClick={() => setIsSizeGuideOpen(false)}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.5rem', padding: '0.75rem' }}
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
