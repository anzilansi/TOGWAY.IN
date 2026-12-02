import { apiRequest } from './api';

const DISCOUNTS_KEY = 'togway_discounts';

const SAMPLE_DISCOUNTS = [
  {
    id: 1,
    code: 'TOGWAY10',
    description: '10% off on all orders above ₹1,499',
    discountType: 'PERCENTAGE',
    discountValue: 10.0,
    minimumPurchase: 1499.0,
    maxDiscountAmount: 500.0,
    expiresAt: '2026-12-31T23:59:59',
    usageLimit: 100,
    usageCount: 14,
    isActive: true,
  },
  {
    id: 2,
    code: 'FIRSTDROP',
    description: 'Flat ₹300 off on first order above ₹1,999',
    discountType: 'FIXED',
    discountValue: 300.0,
    minimumPurchase: 1999.0,
    maxDiscountAmount: null,
    expiresAt: '2026-12-31T23:59:59',
    usageLimit: 50,
    usageCount: 8,
    isActive: true,
  },
  {
    id: 3,
    code: 'STREET15',
    description: '15% off on orders above ₹2,499',
    discountType: 'PERCENTAGE',
    discountValue: 15.0,
    minimumPurchase: 2499.0,
    maxDiscountAmount: 800.0,
    expiresAt: '2026-12-31T23:59:59',
    usageLimit: 200,
    usageCount: 22,
    isActive: true,
  },
];

const getStoredDiscounts = () => {
  try {
    const raw = localStorage.getItem(DISCOUNTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fallback
  }
  localStorage.setItem(DISCOUNTS_KEY, JSON.stringify(SAMPLE_DISCOUNTS));
  return SAMPLE_DISCOUNTS;
};

const saveStoredDiscounts = (list) => {
  try {
    localStorage.setItem(DISCOUNTS_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('LocalStorage save failed', e);
  }
};

export const discountService = {
  // Admin APIs
  getAllDiscounts: async () => {
    try {
      const res = await apiRequest('/admin/discounts');
      if (Array.isArray(res) && res.length > 0) {
        saveStoredDiscounts(res);
        return res;
      }
    } catch (e) {
      // fallback
    }
    return getStoredDiscounts();
  },

  createDiscount: async (data) => {
    let created = null;
    try {
      created = await apiRequest('/admin/discounts', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend discount create failed, saving locally:', e.message);
    }

    const list = getStoredDiscounts();
    if (!created) {
      created = {
        ...data,
        id: Date.now(),
        code: data.code.trim().toUpperCase(),
        usageCount: 0,
        isActive: data.isActive !== false,
        createdAt: new Date().toISOString(),
      };
    }
    list.unshift(created);
    saveStoredDiscounts(list);
    return created;
  },

  updateDiscount: async (id, data) => {
    let updated = null;
    try {
      updated = await apiRequest(`/admin/discounts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend discount update failed, saving locally:', e.message);
    }

    const list = getStoredDiscounts();
    const idx = list.findIndex((d) => String(d.id) === String(id));
    if (idx !== -1) {
      list[idx] = updated || { ...list[idx], ...data, id: Number(id) };
      saveStoredDiscounts(list);
      return list[idx];
    }
    return updated;
  },

  toggleDiscountActive: async (id) => {
    let updated = null;
    try {
      updated = await apiRequest(`/admin/discounts/${id}/toggle`, {
        method: 'PATCH',
      });
    } catch (e) {
      console.warn('Backend toggle failed, saving locally:', e.message);
    }

    const list = getStoredDiscounts();
    const idx = list.findIndex((d) => String(d.id) === String(id));
    if (idx !== -1) {
      list[idx].isActive = !list[idx].isActive;
      saveStoredDiscounts(list);
      return updated || list[idx];
    }
    return updated;
  },

  deleteDiscount: async (id) => {
    try {
      await apiRequest(`/admin/discounts/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('Backend delete failed, removing locally:', e.message);
    }
    const list = getStoredDiscounts().filter((d) => String(d.id) !== String(id));
    saveStoredDiscounts(list);
    return true;
  },

  // Public APIs
  getActiveDiscounts: async () => {
    try {
      const res = await apiRequest('/public/discounts/active');
      if (Array.isArray(res) && res.length > 0) return res;
    } catch (e) {
      // fallback
    }
    return getStoredDiscounts().filter((d) => d.isActive);
  },

  validateDiscount: async (code, amount) => {
    try {
      const res = await apiRequest(`/public/discounts/validate?code=${encodeURIComponent(code)}&amount=${amount}`, {
        method: 'POST',
      });
      if (res) return res;
    } catch (e) {
      // fallback
    }

    // Local validation fallback
    const list = getStoredDiscounts();
    const cleanCode = (code || '').trim().toUpperCase();
    const match = list.find((d) => d.code === cleanCode && d.isActive);

    if (!match) {
      return { valid: false, message: 'Invalid or inactive coupon code.' };
    }

    const numAmount = Number(amount) || 0;
    if (match.minimumPurchase && numAmount < Number(match.minimumPurchase)) {
      return {
        valid: false,
        message: `Minimum purchase of ₹${match.minimumPurchase} required to apply ${match.code}.`,
      };
    }

    let discountAmount = 0;
    if (match.discountType === 'PERCENTAGE') {
      discountAmount = Math.round((numAmount * (Number(match.discountValue) / 100)) * 100) / 100;
      if (match.maxDiscountAmount && discountAmount > Number(match.maxDiscountAmount)) {
        discountAmount = Number(match.maxDiscountAmount);
      }
    } else {
      discountAmount = Number(match.discountValue);
    }

    discountAmount = Math.min(discountAmount, numAmount);
    const finalTotal = Math.max(0, numAmount - discountAmount);

    return {
      valid: true,
      code: match.code,
      description: match.description,
      discountType: match.discountType,
      discountValue: match.discountValue,
      discountAmount,
      finalTotal,
      message: `Coupon ${match.code} applied! You saved ₹${discountAmount}.`,
    };
  },
};

