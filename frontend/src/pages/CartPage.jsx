import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useSettings } from '../context/SettingsContext';
import { discountService } from '../services/discountService';
import { WhatsAppOrderModal } from '../components/common/WhatsAppOrderModal';
import {
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Heart,
  Sparkles,
  Tag,
  CheckCircle,
  X,
} from 'lucide-react';

export const CartPage = () => {
  const { items, updateQuantity, removeItem, clearCart, subtotal, cartAlert } = useCart();
  const { toggleWishlist } = useWishlist();
  const { settings } = useSettings();

  // Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState(null);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const shippingThreshold = 1999;
  const isEligibleForFreeShipping = subtotal >= shippingThreshold;
  const differenceToFreeShipping = Math.max(0, shippingThreshold - subtotal);
  const deliveryFee = isEligibleForFreeShipping || items.length === 0 ? 0 : 99;

  const discountAmount = appliedCoupon ? Number(appliedCoupon.discountAmount || 0) : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await discountService.validateDiscount(couponCode.trim(), subtotal);
      if (res && res.valid) {
        setAppliedCoupon(res);
      } else {
        setCouponError(res.message || 'Invalid coupon code');
      }
    } catch (err) {
      setCouponError(err.message || 'Failed to apply coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError(null);
  };

  const handleMoveToWishlist = (item) => {
    toggleWishlist({
      id: item.productId,
      name: item.name,
      slug: item.slug,
      regularPrice: item.regularPrice || item.price,
      salePrice: item.salePrice || item.price,
      images: [item.image],
    });
    removeItem(item.variantId);
  };

  const handleWhatsAppCheckout = () => {
    if (items.length === 0) return;
    setIsWhatsAppModalOpen(true);
  };

  return (
    <div className="cart-page" style={{ paddingTop: '2rem', paddingBottom: '6rem', backgroundColor: 'transparent', color: '#1E2238' }}>
      <div className="container">
        {/* Breadcrumb */}
        <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '1.25rem' }}>
          <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 0.5rem' }}>/</span>
          <span style={{ color: '#111827', fontWeight: '700' }}>My Shopping Bag</span>
        </div>

        <h1 style={{
          fontSize: 'clamp(1.8rem, 3.5vw, 2.3rem)',
          fontWeight: '900',
          color: '#111827',
          textTransform: 'uppercase',
          marginBottom: '0.4rem',
        }}>
          MY SHOPPING BAG ({items.length} {items.length === 1 ? 'Item' : 'Items'})
        </h1>

        {/* Free Shipping Meter (The Souled Store Feature) */}
        {items.length > 0 && (
          <div style={{
            backgroundColor: '#F8F9FA',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            padding: '1rem 1.25rem',
            margin: '1.5rem 0',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}>
            <Truck size={22} color={isEligibleForFreeShipping ? '#16A34A' : 'var(--color-midnight-indigo)'} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#111827', marginBottom: '4px' }}>
                {isEligibleForFreeShipping ? (
                  <span style={{ color: '#16A34A' }}>🎉 Congratulations! You unlocked FREE Express Delivery!</span>
                ) : (
                  <span>Add ₹{differenceToFreeShipping.toLocaleString('en-IN')} more to get <strong style={{ color: 'var(--color-midnight-indigo)' }}>FREE Express Delivery</strong></span>
                )}
              </div>
              <div style={{ height: '6px', borderRadius: '3px', backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min(100, (subtotal / shippingThreshold) * 100)}%`,
                  backgroundColor: isEligibleForFreeShipping ? '#16A34A' : 'var(--color-midnight-indigo)',
                  transition: 'width 0.3s ease',
                }} />
              </div>
            </div>
          </div>
        )}

        {cartAlert && (
          <div style={{
            backgroundColor: '#FFFBEB',
            color: '#B45309',
            border: '1px solid #FCD34D',
            padding: '0.85rem 1rem',
            borderRadius: '6px',
            marginBottom: '1.5rem',
            fontWeight: '600',
            fontSize: '0.9rem',
          }}>
            {cartAlert.message}
          </div>
        )}

        {items.length === 0 ? (
          <div style={{
            backgroundColor: '#F8F9FA',
            borderRadius: '10px',
            border: '1px solid #E5E7EB',
            padding: '5rem 2rem',
            textAlign: 'center',
          }}>
            <ShoppingBag size={64} style={{ opacity: 0.3, margin: '0 auto 1.5rem auto', color: '#64748B' }} />
            <h2 style={{ fontSize: '1.6rem', color: '#111827', marginBottom: '0.8rem', fontWeight: '800' }}>
              Your shopping bag is empty
            </h2>
            <p style={{ color: '#64748B', marginBottom: '2rem', maxWidth: '420px', margin: '0 auto 2rem auto', fontSize: '0.92rem' }}>
              Don't let your style wait! Explore our bestselling heavyweight oversized tees, luxury hoodies, and relaxed fit trousers.
            </p>
            <Link to="/shop" className="btn btn-primary" style={{ padding: '0.9rem 2.5rem', fontSize: '0.92rem', fontWeight: '800' }}>
              SHOP MEN'S COLLECTION
            </Link>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '3rem',
            alignItems: 'start',
            marginTop: '1.5rem',
          }}>
            {/* Left Column: Bag Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
                  Items in your bag are reserved when you confirm on WhatsApp
                </span>
                <button
                  onClick={clearCart}
                  style={{ background: 'none', border: 'none', color: '#DC2626', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '700' }}
                >
                  Clear Bag
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.variantId}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB',
                    padding: '1.25rem',
                    display: 'flex',
                    gap: '1.25rem',
                    position: 'relative',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: '90px',
                      height: '120px',
                      objectFit: 'cover',
                      borderRadius: '6px',
                      backgroundColor: '#F8F9FA',
                      flexShrink: 0,
                    }}
                  />

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Link
                          to={`/product/${item.slug || ''}`}
                          style={{
                            fontWeight: '800',
                            fontSize: '0.96rem',
                            color: '#111827',
                            textDecoration: 'none',
                            lineHeight: '1.3',
                          }}
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.variantId)}
                          style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '2px' }}
                          title="Remove from bag"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.5rem', fontSize: '0.82rem' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          backgroundColor: '#F1F5F9',
                          color: '#1E2238',
                          fontWeight: '700',
                        }}>
                          Size: {item.size}
                        </span>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          backgroundColor: '#F1F5F9',
                          color: '#64748B',
                        }}>
                          Color: {item.color}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {/* Quantity Stepper */}
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: '4px',
                      }}>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          style={{ padding: '0.4rem 0.65rem', background: 'none', border: 'none', color: '#1E2238', cursor: 'pointer' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ padding: '0.35rem 0.65rem', fontWeight: '800', color: '#111827', fontSize: '0.85rem' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          style={{ padding: '0.4rem 0.65rem', background: 'none', border: 'none', color: '#1E2238', cursor: 'pointer' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      {/* Price */}
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#111827' }}>
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </div>
                        {item.quantity > 1 && (
                          <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                            (₹{item.price} each)
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'flex-start' }}>
                      <button
                        onClick={() => handleMoveToWishlist(item)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--color-midnight-indigo)',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          cursor: 'pointer',
                        }}
                      >
                        <Heart size={14} />
                        <span>Move to Wishlist</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Column: TSS Order Summary Card */}
            <div style={{
              backgroundColor: '#F8F9FA',
              borderRadius: '10px',
              border: '1px solid #E5E7EB',
              padding: '1.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
            }}>
              <h3 style={{ fontSize: '1.15rem', color: '#111827', fontWeight: '900', borderBottom: '1px solid #E5E7EB', paddingBottom: '0.85rem' }}>
                BILLING DETAILS
              </h3>

              {/* Coupon Code Section */}
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#111827', marginBottom: '0.4rem' }}>
                  HAVE A COUPON CODE?
                </label>
                {appliedCoupon ? (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.9rem',
                    backgroundColor: '#ECFDF5',
                    border: '1px dashed #10B981',
                    borderRadius: '6px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Tag size={16} color="#10B981" />
                      <span style={{ fontWeight: '800', color: '#047857', fontSize: '0.88rem', fontFamily: 'monospace' }}>
                        {appliedCoupon.code}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#047857' }}>
                        (-₹{discountAmount})
                      </span>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      style={{ background: 'none', border: 'none', color: '#DC2626', cursor: 'pointer', padding: '2px' }}
                      title="Remove coupon"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      placeholder="e.g. TOGWAY10, FIRSTDROP"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      style={{
                        flex: 1,
                        padding: '0.6rem 0.8rem',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: '4px',
                        color: '#111827',
                        fontSize: '0.85rem',
                        textTransform: 'uppercase',
                        fontWeight: '700',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="btn btn-secondary"
                      style={{ padding: '0.6rem 1.15rem', fontSize: '0.8rem', fontWeight: '800' }}
                    >
                      {couponLoading ? 'Checking...' : 'Apply'}
                    </button>
                  </form>
                )}
                {couponError && (
                  <div style={{ fontSize: '0.75rem', color: '#DC2626', marginTop: '4px', fontWeight: '600' }}>
                    {couponError}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Bag Total</span>
                  <span style={{ color: '#111827', fontWeight: '600' }}>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {appliedCoupon && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A', fontWeight: '700' }}>
                    <span>Coupon Discount</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Delivery Fee</span>
                  {isEligibleForFreeShipping ? (
                    <span style={{ color: '#16A34A', fontWeight: '700' }}>FREE</span>
                  ) : (
                    <span style={{ color: '#111827' }}>₹99</span>
                  )}
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '1rem',
                  borderTop: '1px solid #E5E7EB',
                  fontSize: '1.15rem',
                  fontWeight: '900',
                  color: '#111827',
                }}>
                  <span>Total Amount</span>
                  <span style={{ color: 'var(--color-midnight-indigo)' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout on WhatsApp Button */}
              <button
                onClick={handleWhatsAppCheckout}
                className="btn btn-whatsapp"
                style={{
                  width: '100%',
                  padding: '1.05rem',
                  fontSize: '0.96rem',
                  fontWeight: '800',
                  letterSpacing: '0.04em',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.65rem',
                  borderRadius: '6px',
                  boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)',
                }}
              >
                <MessageCircle size={22} fill="#FFFFFF" />
                <span>PLACE ORDER ON WHATSAPP</span>
              </button>

              <div style={{ textAlign: 'center', fontSize: '0.78rem', color: '#64748B', lineHeight: '1.5' }}>
                Opens WhatsApp with your pre-filled cart. Send message to confirm size availability and delivery address.
              </div>

              {/* Safe & Trust Perks */}
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '6px',
                border: '1px solid #E5E7EB',
                padding: '0.85rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                fontSize: '0.78rem',
                color: '#64748B',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShieldCheck size={16} color="var(--color-midnight-indigo)" />
                  <span>100% Genuine TOGWAY Bio-Washed Apparel</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Truck size={16} color="var(--color-midnight-indigo)" />
                  <span>Express pan-India delivery via Delhivery & Bluedart</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <WhatsAppOrderModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        type="cart"
        cartItems={items}
        cartSubtotal={totalAmount}
      />
    </div>
  );
};
