import React from 'react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import { X, Heart, Trash2, ShoppingBag, MessageCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const WishlistDrawer = () => {
  const { wishlistItems, isWishlistOpen, closeWishlist, removeFromWishlist } = useWishlist();
  const { addItem, openCart } = useCart();
  const { settings } = useSettings();

  if (!isWishlistOpen) return null;

  const handleMoveToCart = (product) => {
    if (product.variants && product.variants.length > 0) {
      const firstAvailable = product.variants.find((v) => v.stockQuantity > 0) || product.variants[0];
      addItem(product, firstAvailable, 1);
      removeFromWishlist(product.id);
      closeWishlist();
      openCart();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(17, 24, 39, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
        }}
        onClick={closeWishlist}
      />

      {/* Drawer */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          maxWidth: '420px',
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
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #E5E7EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Heart size={20} color="#E11D48" fill="#E11D48" />
            <h3 style={{ fontSize: '1.15rem', color: '#111827', fontWeight: '800' }}>
              My Wishlist ({wishlistItems.length})
            </h3>
          </div>
          <button
            onClick={closeWishlist}
            style={{ color: '#64748B', padding: '0.4rem', cursor: 'pointer', background: 'none', border: 'none' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {wishlistItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#64748B' }}>
              <Heart size={48} style={{ opacity: 0.3, margin: '0 auto 1rem auto' }} />
              <p style={{ fontSize: '1rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>Your wishlist is empty</p>
              <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>Save styles you love by clicking the heart on product cards.</p>
              <button
                onClick={closeWishlist}
                className="btn btn-primary"
                style={{ padding: '0.65rem 1.5rem', fontSize: '0.85rem' }}
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            wishlistItems.map((product) => {
              const price = product.salePrice || product.regularPrice;
              const img = product.images?.[0] || './images/oversized_tshirt.jpg';

              return (
                <div
                  key={product.id}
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
                    src={img}
                    alt={product.name}
                    style={{
                      width: '74px',
                      height: '98px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      backgroundColor: '#E2E8F0',
                      flexShrink: 0,
                    }}
                  />

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={closeWishlist}
                          style={{
                            fontWeight: '700',
                            fontSize: '0.9rem',
                            color: '#111827',
                            textDecoration: 'none',
                            lineHeight: '1.3',
                          }}
                        >
                          {product.name}
                        </Link>
                        <button
                          onClick={() => removeFromWishlist(product.id)}
                          style={{ color: '#94A3B8', padding: '2px', cursor: 'pointer', background: 'none', border: 'none' }}
                          title="Remove from wishlist"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div style={{ fontSize: '0.95rem', fontWeight: '800', color: '#111827', marginTop: '0.35rem' }}>
                        ₹{Number(price).toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
                      <button
                        onClick={() => handleMoveToCart(product)}
                        className="btn btn-primary"
                        style={{
                          padding: '0.45rem 0.85rem',
                          fontSize: '0.78rem',
                          fontWeight: '800',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                        }}
                      >
                        <ShoppingBag size={14} />
                        <span>Move to Bag</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};
