import React, { createContext, useContext, useState } from 'react';

const TryOnContext = createContext(null);
const TRYON_PHOTO_KEY = 'togway_tryon_customer_photo';

export const TryOnProvider = ({ children }) => {
  const [isTryOnOpen, setIsTryOnOpen] = useState(false);
  const [initialProduct, setInitialProduct] = useState(null);
  const [initialColor, setInitialColor] = useState('');
  const [initialSize, setInitialSize] = useState('');
  const [customerPhoto, setCustomerPhoto] = useState(() => {
    try {
      return localStorage.getItem(TRYON_PHOTO_KEY) || '';
    } catch {
      return '';
    }
  });

  const openTryOn = (product = null, color = '', size = '') => {
    setInitialProduct(product);
    setInitialColor(color || '');
    setInitialSize(size || '');
    setIsTryOnOpen(true);
  };

  const closeTryOn = () => {
    setIsTryOnOpen(false);
  };

  const saveCustomerPhoto = (dataUrl) => {
    setCustomerPhoto(dataUrl);
    try {
      localStorage.setItem(TRYON_PHOTO_KEY, dataUrl);
    } catch (e) {
      console.warn('Could not persist try-on photo to localStorage:', e);
    }
  };

  const clearCustomerPhoto = () => {
    setCustomerPhoto('');
    try {
      localStorage.removeItem(TRYON_PHOTO_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <TryOnContext.Provider
      value={{
        isTryOnOpen,
        initialProduct,
        initialColor,
        initialSize,
        customerPhoto,
        openTryOn,
        closeTryOn,
        saveCustomerPhoto,
        clearCustomerPhoto,
      }}
    >
      {children}
    </TryOnContext.Provider>
  );
};

export const useTryOn = () => useContext(TryOnContext);
