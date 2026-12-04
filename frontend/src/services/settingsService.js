import { apiRequest } from './api';

const SETTINGS_KEY = 'togway_settings';

const DEFAULT_SETTINGS = {
  storeName: 'TOGWAY UNISEX',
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

export const settingsService = {
  getSettings: async () => {
    try {
      const data = await apiRequest('/public/settings');
      if (data && data.storeName) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
        return data;
      }
    } catch (e) {
      // Fallback to local storage or defaults
    }

    try {
      const cached = localStorage.getItem(SETTINGS_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        const merged = { ...DEFAULT_SETTINGS, ...parsed };
        if (!parsed.storeAddress || parsed.storeAddress.includes('Ernakulam') || parsed.storeAddress.includes('MG Road')) {
          merged.storeAddress = DEFAULT_SETTINGS.storeAddress;
        }
        if (!parsed.contactEmail || parsed.contactEmail === 'support@togwayunisex.com') {
          merged.contactEmail = DEFAULT_SETTINGS.contactEmail;
        }
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      // ignore
    }

    return DEFAULT_SETTINGS;
  },

  updateSettings: async (data) => {
    const merged = { ...DEFAULT_SETTINGS, ...data };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }

    try {
      const res = await apiRequest('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(merged),
      });
      if (res) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(res));
        return res;
      }
    } catch (e) {
      console.warn('Backend update failed, saved to local cache:', e.message);
    }

    return merged;
  },
};
