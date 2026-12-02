import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import { WhatsAppOrderModal } from '../common/WhatsAppOrderModal';
import { X, Trash2, Plus, Minus, ShoppingBag, MessageCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CartDrawer = () => {
  const { items, isCartOpen, closeCart, updateQuantity, removeItem, clearCart, subtotal, cartAlert } = useCart();
  const { settings } = useSettings();
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  if (!isCartOpen && !isWhatsAppModalOpen) return null;

  return (
    <>
      {isCartOpen && (
        <>
          <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(17, 24, 39, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          animation: 'fadeIn 0.2s ease',
        }}
        onClick={closeCart}
      />

      <aside
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          maxWidth: '440px',
          backgroundColor: '#FFFFFF',
          borderLeft: '1px solid #E5E7EB',
          zIndex: 1001,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.15)',
          animation: 'slideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #E5E7EB',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShoppingBag size={20} color="var(--color-midnight-indigo)" />
            <h3 style={{ fontSize: '1.15rem', color: '#111827', fontWeight: '800' }}>
              Your Bag ({items.length})
            </h3>
          </div>
          <button
            onClick={closeCart}
            style={{
              padding: '0.4rem',
              color: '#64748B',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Close Bag"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free shipping alert banner */}
        <div style={{
          padding: '0.65rem 1.5rem',
          backgroundColor: '#F8F9FA',
          borderBottom: '1px solid #E5E7EB',
          fontSize: '0.78rem',
          color: '#475569',
          textAlign: 'center',
        }}>
          {subtotal >= 1999 ? (
            <span style={{ color: '#16A34A', fontWeight: '700' }}>🎉 You have unlocked Free Express Shipping!</span>
          ) : (
            <span>Add ₹{(1999 - subtotal).toLocaleString('en-IN')} more to get <strong>Free Express Delivery</strong></span>
          )}
        </div>

        {cartAlert && (
          <div style={{
            margin: '0.75rem 1.5rem 0 1.5rem',
            padding: '0.6rem 0.85rem',
            backgroundColor: '#FFFBEB',
            color: '#B45309',
            border: '1px solid #FCD34D',
            borderRadius: '4px',
            fontSize: '0.8rem',
            fontWeight: '600',
          }}>
            {cartAlert.message}
          </div>
        )}

        {/* Item List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#64748B' }}>
              <ShoppingBag size={48} style={{ opacity: 0.3, margin: '0 auto 1rem auto' }} />
              <p style={{ fontSize: '1rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>Your shopping bag is empty</p>
              <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>Add some oversized tees or hoodies to begin.</p>
              <button
                onClick={closeCart}
                className="btn btn-primary"
                style={{ padding: '0.65rem 1.5rem', fontSize: '0.85rem' }}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                style={{
                  display: 'flex',
                  gap: '1rem',
                  padding: '1rem',
                  backgroundColor: '#F8F9FA',
                  borderRadius: '6px',
                  border: '1px solid #E5E7EB',
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: '70px',
                    height: '92px',
                    objectFit: 'cover',
                    borderRadius: '4px',
                    backgroundColor: '#E2E8F0',
                    flexShrink: 0,
                  }}
                />

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 style={{ fontSize: '0.88rem', fontWeight: '700', color: '#111827', lineHeight: '1.3' }}>
                        {item.name}
                      </h4>
                      <button
                        onClick={() => removeItem(item.variantId)}
                        style={{ color: '#94A3B8', padding: '2px', cursor: 'pointer', background: 'none', border: 'none' }}
                        title="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.25rem' }}>
                      Size: <strong style={{ color: '#111827' }}>{item.size}</strong> • Color: {item.color}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                    {/* Stepper */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '4px',
                    }}>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        style={{ padding: '0.25rem 0.5rem', color: '#111827', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', fontWeight: '700', color: '#111827', minWidth: '24px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        style={{ padding: '0.25rem 0.5rem', color: '#111827', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Price */}
                    <div style={{ fontSize: '0.95rem', fontWeight: '800', color: '#111827' }}>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Actions */}
        {items.length > 0 && (
          <div style={{
            padding: '1.25rem 1.5rem',
            borderTop: '1px solid #E5E7EB',
            backgroundColor: '#F8F9FA',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: '#64748B', fontWeight: '600' }}>Subtotal:</span>
              <span style={{ fontSize: '1.25rem', fontWeight: '900', color: '#111827' }}>
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link
                to="/cart"
                onClick={closeCart}
                className="btn btn-secondary"
                style={{ flex: 1, padding: '0.75rem', fontSize: '0.82rem', fontWeight: '800' }}
              >
                View Full Bag
              </Link>

              <button
                onClick={() => {
                  closeCart();
                  setIsWhatsAppModalOpen(true);
                }}
                className="btn btn-whatsapp"
                style={{ flex: 1.3, padding: '0.75rem', fontSize: '0.82rem', fontWeight: '800' }}
              >
                <MessageCircle size={16} />
                <span>WhatsApp Order</span>
              </button>
            </div>
          </div>
        )}
      </aside>
        </>
      )}

      <WhatsAppOrderModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        type="cart"
        cartItems={items}
        cartSubtotal={subtotal}
      />

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
};
