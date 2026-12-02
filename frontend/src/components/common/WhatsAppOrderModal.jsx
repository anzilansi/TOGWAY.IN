import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { orderService } from '../../services/orderService';
import { generateSingleProductMessage, generateCartOrderMessage, createWhatsAppUrl } from '../../utils/whatsapp';
import { getProductColorOptions, getColorImage, resolveVariant, toPublicImageUrl } from '../../utils/productColors';
import { MessageCircle, CheckCircle, AlertCircle, X, Plus, Minus } from 'lucide-react';

export const WhatsAppOrderModal = ({
  isOpen,
  onClose,
  type = 'single', // 'single' | 'cart'
  singleItemData = null, // { product, variant, quantity, selectedColor?, selectedSize?, selectedImage? }
  cartItems = [],
  cartSubtotal = 0,
  onSuccess = () => {},
}) => {
  const { settings } = useSettings();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  // Interactive color, size & quantity inside modal
  const [modalColor, setModalColor] = useState('');
  const [modalSize, setModalSize] = useState('');
  const [modalQuantity, setModalQuantity] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setSubmittedOrder(null);

    if (type === 'single' && singleItemData?.product) {
      const prod = singleItemData.product;
      const colorOpts = getProductColorOptions(prod);
      const initialColor =
        singleItemData.selectedColor
        || singleItemData.variant?.color
        || colorOpts[0]?.color
        || '';
      const initialSize =
        singleItemData.selectedSize
        || singleItemData.variant?.size
        || prod.variants?.find((v) => v.stockQuantity > 0)?.size
        || prod.variants?.[0]?.size
        || '';
      setModalColor(initialColor);
      setModalSize(initialSize);
      setModalQuantity(Math.max(1, Number(singleItemData.quantity || 1)));
    }
  }, [isOpen, type, singleItemData]);

  if (!isOpen) return null;

  const orderData = singleItemData;
  const activeProduct = type === 'single' ? orderData?.product : null;
  const colorOptions = activeProduct ? getProductColorOptions(activeProduct) : [];
  const uniqueSizes = activeProduct
    ? Array.from(new Set((activeProduct.variants || []).map((v) => v.size).filter(Boolean)))
    : [];

  const resolvedColor = modalColor || orderData?.selectedColor || orderData?.variant?.color || colorOptions[0]?.color || '';
  const resolvedSize = modalSize || orderData?.selectedSize || orderData?.variant?.size || uniqueSizes[0] || '';
  const resolvedVariant = activeProduct
    ? (resolveVariant(activeProduct, resolvedSize, resolvedColor) || orderData?.variant || null)
    : null;

  const activePhoto = activeProduct
    ? (getColorImage(activeProduct, resolvedColor) || orderData?.selectedImage || activeProduct.images?.[0] || './images/oversized_tshirt.jpg')
    : './images/oversized_tshirt.jpg';

  const unitPrice = activeProduct
    ? Number(activeProduct.salePrice && Number(activeProduct.salePrice) > 0 ? activeProduct.salePrice : activeProduct.regularPrice || 0)
    : 0;
  const totalPrice = unitPrice * modalQuantity;
  const currencySymbol = settings?.currencySymbol || '₹';

  const handleSubmitAndLaunchWhatsApp = async (e) => {
    e.preventDefault();
    setError(null);

    if (type === 'single') {
      if (!orderData?.product) {
        setError('Product information is missing. Please close and try again.');
        return;
      }
    } else if (!cartItems || cartItems.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setLoading(true);

    try {
      let orderItemsPayload = [];
      let messageText = '';

      if (type === 'single') {
        const product = orderData.product;
        const variant = resolvedVariant;
        if (variant && variant.stockQuantity !== undefined && variant.stockQuantity <= 0 && product.inStock === false) {
          throw new Error('This variant is out of stock.');
        }

        orderItemsPayload = [
          {
            variantId: variant?.id || product.id,
            quantity: modalQuantity,
          },
        ];
      } else {
        orderItemsPayload = cartItems.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        }));
      }

      const trimmedName = customerName.trim();
      const trimmedPhone = customerPhone.trim();
      const trimmedAddress = deliveryAddress.trim();

      // Record order in backend / local storage to get a unique order reference
      const orderPayload = {
        customerName: trimmedName || 'Guest Shopper',
        customerPhone: trimmedPhone || '',
        customerEmail: '',
        deliveryAddress: trimmedAddress || 'Will confirm via WhatsApp',
        orderNotes: orderNotes.trim() || '',
        items: orderItemsPayload,
      };

      const recordedOrder = await orderService.createOrder(orderPayload);
      setSubmittedOrder(recordedOrder);

      if (type === 'single') {
        const product = orderData.product;
        const variant = resolvedVariant;
        const productImageUrl = toPublicImageUrl(activePhoto);

        messageText = generateSingleProductMessage({
          storeName: settings?.storeName || 'TOG WAY – UNISEX CLOTHING STORE',
          productName: product.name,
          productId: variant?.sku || product.sku,
          size: resolvedSize || variant?.size || 'Standard',
          color: resolvedColor || variant?.color || 'Standard',
          quantity: modalQuantity,
          unitPrice,
          orderReference: recordedOrder.orderReference,
          productUrl: window.location.href,
          productImageUrl,
          customerName: trimmedName,
          customerPhone: trimmedPhone,
          deliveryAddress: trimmedAddress,
          currencySymbol,
        });
      } else {
        const normalizedCartItems = cartItems.map((item) => ({
          ...item,
          imageUrl: toPublicImageUrl(item.imageUrl || item.image),
        }));
        messageText = generateCartOrderMessage({
          storeName: settings?.storeName || 'TOG WAY – UNISEX CLOTHING STORE',
          items: normalizedCartItems,
          subtotal: cartSubtotal,
          orderReference: recordedOrder.orderReference,
          customerName: trimmedName,
          customerPhone: trimmedPhone,
          deliveryAddress: trimmedAddress,
          currencySymbol,
        });
      }

      const waUrl = createWhatsAppUrl(
        settings?.whatsappNumber || '9037432244',
        settings?.whatsappCountryCode || '91',
        messageText
      );

      window.open(waUrl, '_blank');
      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to initialize WhatsApp order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ padding: '1.75rem', maxWidth: '520px', borderRadius: '12px', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid #E5E7EB', paddingBottom: '0.9rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: 'rgba(37, 211, 102, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#25D366',
            }}>
              <MessageCircle size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#111827', fontWeight: '800' }}>
                Fast WhatsApp Checkout
              </h3>
              <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Direct concierge ordering</span>
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ color: '#64748B', background: 'none', border: 'none', cursor: 'pointer', padding: '0.4rem' }}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#FEF2F2',
            color: '#B91C1C',
            border: '1px solid #FECACA',
            padding: '0.8rem 1rem',
            borderRadius: '6px',
            marginBottom: '1.1rem',
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {submittedOrder ? (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: '#ECFDF5',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.2rem auto',
            }}>
              <CheckCircle size={36} />
            </div>

            <h4 style={{ color: '#111827', marginBottom: '0.5rem', fontSize: '1.3rem', fontWeight: '800' }}>
              Order Request Created!
            </h4>
            <p style={{ color: '#D97706', fontWeight: '800', fontSize: '1.05rem', marginBottom: '1.2rem' }}>
              Reference ID: {submittedOrder.orderReference}
            </p>

            <div style={{
              backgroundColor: '#F8F9FA',
              padding: '1.2rem',
              borderRadius: '8px',
              textAlign: 'left',
              marginBottom: '1.5rem',
              border: '1px solid #E5E7EB',
            }}>
              <p style={{ fontSize: '0.9rem', color: '#111827', fontWeight: '700', marginBottom: '0.4rem' }}>
                Next Step in WhatsApp:
              </p>
              <p style={{ fontSize: '0.88rem', color: '#64748B', lineHeight: '1.5' }}>
                WhatsApp should have opened with your pre-formatted order summary and product photo link. <strong>Tap SEND in WhatsApp</strong> so our store stylist can confirm stock availability and arrange express dispatch.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.9rem', borderRadius: '8px', fontWeight: '800' }}
            >
              Done &amp; Return to Store
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitAndLaunchWhatsApp}>
            {/* ORDER SUMMARY BOX */}
            <div style={{
              backgroundColor: '#F8F9FA',
              padding: '1rem 1.15rem',
              borderRadius: '8px',
              marginBottom: '1.25rem',
              border: '1px solid #E5E7EB',
            }}>
              <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.06em', marginBottom: '0.65rem' }}>
                ORDER SUMMARY:
              </div>

              {type === 'single' && activeProduct ? (
                <div style={{ display: 'flex', gap: '0.95rem', alignItems: 'center' }}>
                  <img
                    src={activePhoto}
                    alt={activeProduct.name}
                    style={{
                      width: '74px',
                      height: '92px',
                      objectFit: 'cover',
                      objectPosition: 'top center',
                      borderRadius: '6px',
                      flexShrink: 0,
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#FFFFFF',
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '800', color: '#111827', fontSize: '0.96rem', marginBottom: '0.3rem', lineHeight: '1.3' }}>
                      {activeProduct.name}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '0.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                      <span>Color: <strong style={{ color: '#111827' }}>{resolvedColor || 'Standard'}</strong></span>
                      <span>•</span>
                      <span>Size: <strong style={{ color: '#111827' }}>{resolvedSize || 'Standard'}</strong></span>
                      <span>•</span>
                      <span>Qty: <strong style={{ color: '#111827' }}>{modalQuantity}</strong></span>
                    </div>
                    <div style={{ fontWeight: '900', color: '#111827', fontSize: '1.15rem', marginTop: '0.2rem' }}>
                      {currencySymbol}{totalPrice.toLocaleString('en-IN')}
                      {modalQuantity > 1 && (
                        <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: '600', marginLeft: '0.4rem' }}>
                          ({currencySymbol}{unitPrice.toLocaleString('en-IN')} each)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : type === 'single' ? (
                <div style={{ fontSize: '0.86rem', color: '#B91C1C', fontWeight: '600' }}>
                  No product selected. Please close this modal and choose a product.
                </div>
              ) : null}

              {type === 'cart' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {cartItems.map((item) => (
                    <div key={item.variantId} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <img
                        src={item.image || './images/oversized_tshirt.jpg'}
                        alt={item.name}
                        style={{
                          width: '48px',
                          height: '60px',
                          objectFit: 'cover',
                          objectPosition: 'top center',
                          borderRadius: '4px',
                          border: '1px solid #E5E7EB',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#111827' }}>{item.name}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                          Color: {item.color} • Size: {item.size} • Qty: {item.quantity}
                        </div>
                      </div>
                      <div style={{ fontWeight: '800', color: '#111827', fontSize: '0.9rem' }}>
                        {currencySymbol}{(Number(item.price || item.unitPrice || 0) * item.quantity).toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', paddingTop: '0.5rem', borderTop: '1px solid #E5E7EB', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.88rem', color: '#475569', fontWeight: '700' }}>Total Value ({cartItems.length} item{cartItems.length > 1 ? 's' : ''}):</span>
                    <span style={{ fontWeight: '900', color: '#111827', fontSize: '1.15rem' }}>
                      {currencySymbol}{Number(cartSubtotal).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Color, Size & Quantity inside Modal for single product */}
            {type === 'single' && activeProduct && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.2rem' }}>
                {colorOptions.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#111827', marginBottom: '0.4rem' }}>
                      Select Color: <span style={{ color: '#475569', fontWeight: '600' }}>{resolvedColor}</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {colorOptions.map((c) => {
                        const isSelected = resolvedColor === c.color;
                        return (
                          <button
                            key={c.color}
                            type="button"
                            onClick={() => setModalColor(c.color)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              padding: '0.35rem 0.7rem',
                              borderRadius: '999px',
                              border: isSelected ? '2px solid #111827' : '1px solid #CBD5E1',
                              backgroundColor: isSelected ? '#F1F5F9' : '#FFFFFF',
                              color: '#111827',
                              fontSize: '0.78rem',
                              fontWeight: isSelected ? '800' : '600',
                              cursor: 'pointer',
                            }}
                          >
                            <span
                              style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                backgroundColor: c.colorHex || '#282B4A',
                                border: '1px solid rgba(0,0,0,0.2)',
                              }}
                            />
                            <span>{c.color}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                  {uniqueSizes.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#111827', marginBottom: '0.4rem' }}>
                        Select Size:
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {uniqueSizes.map((sz) => {
                          const isSelected = resolvedSize === sz;
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setModalSize(sz)}
                              style={{
                                minWidth: '34px',
                                height: '30px',
                                padding: '0 0.55rem',
                                borderRadius: '5px',
                                border: isSelected ? '1.5px solid #111827' : '1px solid #CBD5E1',
                                backgroundColor: isSelected ? '#111827' : '#FFFFFF',
                                color: isSelected ? '#FFFFFF' : '#111827',
                                fontSize: '0.78rem',
                                fontWeight: '800',
                                cursor: 'pointer',
                              }}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#111827', marginBottom: '0.4rem' }}>
                      Quantity:
                    </div>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid #CBD5E1',
                      borderRadius: '5px',
                      backgroundColor: '#FFFFFF',
                    }}>
                      <button
                        type="button"
                        onClick={() => setModalQuantity((q) => Math.max(1, q - 1))}
                        style={{ padding: '0.3rem 0.55rem', background: 'none', border: 'none', color: '#111827', cursor: 'pointer' }}
                      >
                        <Minus size={13} />
                      </button>
                      <span style={{ padding: '0 0.65rem', fontSize: '0.85rem', fontWeight: '800', color: '#111827' }}>
                        {modalQuantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setModalQuantity((q) => q + 1)}
                        style={{ padding: '0.3rem 0.55rem', background: 'none', border: 'none', color: '#111827', cursor: 'pointer' }}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Customer Info */}
            <div className="form-group">
              <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>Your Name (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Rohit Sharma"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>WhatsApp Mobile Number</label>
              <input
                type="tel"
                className="form-input"
                placeholder="e.g., 9037432244"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>Delivery City / Address (Optional)</label>
              <textarea
                className="form-textarea"
                style={{ minHeight: '65px' }}
                placeholder="e.g., Kochi, Kerala - PIN 682016"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />
            </div>

            <div style={{
              fontSize: '0.82rem',
              color: '#64748B',
              marginBottom: '1.25rem',
              lineHeight: '1.5',
            }}>
              🔒 Clicking below records your order securely in our database and opens WhatsApp directly to chat with <strong>+91 {settings?.whatsappNumber || '9037432244'}</strong>.
            </div>

            <button
              type="submit"
              disabled={loading || (type === 'single' && !activeProduct)}
              className="btn btn-whatsapp"
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: '1rem',
                fontWeight: '800',
                letterSpacing: '0.04em',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
              }}
            >
              <MessageCircle size={22} />
              {loading ? 'Preparing WhatsApp Order...' : 'CONTINUE TO WHATSAPP'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
