import React, { createContext, useContext, useState, useEffect } from 'react';
import { settingsService } from '../services/settingsService';

const SettingsContext = createContext(null);

const DEFAULT_SETTINGS = {
  storeName: 'TOG WAY',
  logoUrl: '',
  phoneNumber: '9037432244',
  whatsappNumber: '9037432244',
  whatsappCountryCode: '91',
  contactEmail: 'shereefmohmd2001@gmail.com',
  storeAddress: 'TOGWAY UNISEX CLOTHING STORE, OPP GBHS WADAKKANCHERRY, THRISSUR, KERALA',
  currencySymbol: '₹',
  lowStockThreshold: 5,
  heroHeadline: 'YOUR STYLE, OUR WAY.',
  heroSubtitle: 'Everyday unisex essentials crafted for effortless comfort and modern street style.',
  heroBannerUrl: './images/hero_genz_streetwear.jpg',
  secondaryHeadline: 'HEAVYWEIGHT OVERSIZED TEES',
  secondarySubtitle: '260+ GSM Bio-Washed Combed Cotton. Built to last.',
  secondaryBannerUrl: './images/oversized_tshirt.jpg',
  tertiaryHeadline: 'STREETWEAR LUXE HOODIES & JACKETS',
  tertiarySubtitle: 'Structured utility cuts with dropped shoulders and deep indigo tones.',
  tertiaryBannerUrl: './images/streetwear_hoodie.jpg',
  promoHeadline: 'THE STREETWEAR COLLECTIVE',
  promoSubtitle: 'Heavyweight French Terry Hoodies & Dropped-Shoulder Silhouettes',
  promoBannerUrl: './images/streetwear_hoodie.jpg',
  editorialBanner1Url: './images/streetwear_hoodie.jpg',
  editorialBanner2Url: './images/relaxed_trousers.jpg',
  stylistBannerUrl: './images/unisex_jacket.jpg',
  announcementBar: 'Free Shipping across India on orders over ₹1,999 | Direct WhatsApp Ordering',
  primaryColor: '#282B4A',
  secondaryColor: '#EEEBDA',
  instagramUrl: 'https://instagram.com/togwayunisex',
  facebookUrl: 'https://facebook.com/togwayunisex',
  deliveryInfo: 'Express pan-India delivery within 3-5 business days via Bluedart and Delhivery.',
  returnPolicy: 'Easy 7-day hassle-free exchange on unused clothing with original tags attached.',
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      const data = await settingsService.getSettings();
      if (data && data.storeName) {
        setSettings(data);
      }
    } catch (e) {
      console.warn('Using default store settings:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
