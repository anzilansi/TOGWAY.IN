import React, { createContext, useContext, useState, useEffect } from 'react';
import { getColorImage } from '../utils/productColors';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('togway_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartAlert, setCartAlert] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('togway_cart', JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [items]);

  const showAlert = (message, type = 'warning') => {
    setCartAlert({ message, type });
    setTimeout(() => setCartAlert(null), 3500);
  };

  const addItem = (product, variant, quantity = 1, colorOverride = null, imageOverride = null) => {
    if (!variant || variant.stockQuantity <= 0) {
      showAlert(`Sorry, this variant is currently out of stock.`, 'danger');
      return false;
    }

    const resolvedColor = colorOverride || variant.color || 'Standard';
    const availableStock = variant.stockQuantity;
    const existingIndex = items.findIndex((i) => i.variantId === variant.id && i.color === resolvedColor);

    const unitPrice = Number(product.salePrice && Number(product.salePrice) > 0 ? product.salePrice : product.regularPrice);
    const mainImage = imageOverride || getColorImage(product, resolvedColor) || (product.images && product.images.length > 0 ? product.images[0] : './images/oversized_tshirt.jpg');

    if (existingIndex > -1) {
      const existing = items[existingIndex];
      const proposedQty = existing.quantity + quantity;

      if (proposedQty > availableStock) {
        showAlert(`Only ${availableStock} units available for ${variant.size} / ${resolvedColor}.`, 'warning');
        return false;
      }

      const updated = [...items];
      updated[existingIndex] = {
        ...existing,
        quantity: proposedQty,
        maxStock: availableStock,
        image: mainImage,
      };
      setItems(updated);
    } else {
      if (quantity > availableStock) {
        showAlert(`Only ${availableStock} units available in stock.`, 'warning');
        return false;
      }

      setItems([
        ...items,
        {
          variantId: variant.id,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          size: variant.size,
          color: resolvedColor,
          colorHex: variant.colorHex,
          sku: variant.sku,
          unitPrice,
          quantity,
          maxStock: availableStock,
          image: mainImage,
        },
      ]);
    }

    setIsCartOpen(true);
    return true;
  };

  const updateQuantity = (variantId, newQty) => {
    if (newQty <= 0) {
      removeItem(variantId);
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.variantId === variantId) {
          if (newQty > item.maxStock) {
            showAlert(`Cannot exceed available stock (${item.maxStock} units).`, 'warning');
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const removeItem = (variantId) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        isCartOpen,
        cartAlert,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
