/**
 * Generates WhatsApp checkout URLs and formatted messages for single items or full cart.
 */

export const generateSingleProductMessage = ({
  storeName = 'TOGWAY UNISEX',
  productName,
  productId,
  size,
  color,
  quantity,
  unitPrice,
  orderReference,
  productUrl,
  productImageUrl,
  customerName,
  customerPhone,
  deliveryAddress,
  currencySymbol = '₹',
}) => {
  const qty = Number(quantity || 1);
  const price = Number(unitPrice || 0);
  const total = price * qty;

  let message = `Hello ${storeName}!\n\n` +
    `I would like to place an order:\n\n` +
    `*Ordered Item Details:*\n` +
    `• Product: ${productName}\n` +
    `• Product ID: ${productId || 'N/A'}\n` +
    `• Color: ${color || 'Standard'}\n` +
    `• Size: ${size || 'Standard'}\n` +
    `• Quantity: ${qty}\n` +
    `• Unit Price: ${currencySymbol}${price.toLocaleString('en-IN')}\n` +
    `• Total Price: ${currencySymbol}${total.toLocaleString('en-IN')}\n`;

  if (orderReference) {
    message += `• Order Reference: ${orderReference}\n`;
  }

  if (productImageUrl) {
    message += `\n📸 *Product Photo:* ${productImageUrl}\n`;
  }

  if (productUrl) {
    message += `🔗 *Product Link:* ${productUrl}\n`;
  }

  if (customerName || customerPhone || deliveryAddress) {
    message += `\n*Customer Details:*\n`;
    if (customerName) message += `• Name: ${customerName}\n`;
    if (customerPhone) message += `• Mobile: ${customerPhone}\n`;
    if (deliveryAddress) message += `• Delivery Address: ${deliveryAddress}\n`;
  }

  message += `\nPlease confirm availability and delivery details.`;

  return message;
};

export const generateCartOrderMessage = ({
  storeName = 'TOGWAY UNISEX',
  items = [],
  subtotal = 0,
  orderReference,
  customerName,
  customerPhone,
  deliveryAddress,
  currencySymbol = '₹',
}) => {
  let message = `Hello ${storeName}!\n\n` +
    `I would like to order the following items from my bag:\n\n`;

  items.forEach((item, index) => {
    const unitPrice = Number(item.unitPrice ?? item.price ?? 0);
    const qty = Number(item.quantity || 1);
    const itemTotal = unitPrice * qty;
    message += `${index + 1}. ${item.name} (${item.sku || 'TGW'})\n` +
      `   Color: ${item.color || 'Standard'} | Size: ${item.size || 'Standard'} | Qty: ${qty} × ${currencySymbol}${unitPrice.toLocaleString('en-IN')} = ${currencySymbol}${itemTotal.toLocaleString('en-IN')}\n`;
    if (item.imageUrl || item.image) {
      message += `   📸 Photo: ${item.imageUrl || item.image}\n`;
    }
  });

  message += `\nSubtotal: ${currencySymbol}${Number(subtotal).toLocaleString('en-IN')}\n` +
    `Shipping: ${subtotal >= 1999 ? 'Free (Eligible)' : 'Standard'}\n` +
    `Total: ${currencySymbol}${Number(subtotal).toLocaleString('en-IN')}\n`;

  if (orderReference) {
    message += `Order Reference: ${orderReference}\n`;
  }

  if (customerName || customerPhone || deliveryAddress) {
    message += `\n*Customer Details:*\n`;
    if (customerName) message += `• Name: ${customerName}\n`;
    if (customerPhone) message += `• Mobile: ${customerPhone}\n`;
    if (deliveryAddress) message += `• Delivery Address: ${deliveryAddress}\n`;
  }

  message += `\nPlease confirm availability and delivery details.`;

  return message;
};

export const createWhatsAppUrl = (phoneNumber, countryCode = '91', message) => {
  const cleanPhone = (phoneNumber || '9037432244').replace(/\D/g, '');
  const cleanCode = (countryCode || '91').replace(/\D/g, '');
  const fullPhone = cleanPhone.startsWith(cleanCode) ? cleanPhone : `${cleanCode}${cleanPhone}`;

  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
};
