import { apiRequest } from './api';
import { SAMPLE_PRODUCTS, SAMPLE_CATEGORIES } from './sampleData';

const PRODUCTS_KEY = 'togway_products';
const CATEGORIES_KEY = 'togway_categories';
const REMOVED_DEMO_SKUS = new Set([
  'TGW-SHT-001',
  'TGW-PNT-002',
  'TGW-HOD-003',
  'TGW-5SL-004',
  'TGW-FSL-005',
  'TGW-TRK-006',
  'TGW-ACC-007',
]);

const getStoredProducts = () => {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const filtered = parsed.filter((p) => !REMOVED_DEMO_SKUS.has(p.sku));
        let changed = filtered.length !== parsed.length;
        const existingSlugs = new Set(filtered.map((p) => p.slug));
        const missingDefaults = SAMPLE_PRODUCTS.filter((p) => !existingSlugs.has(p.slug));
        let updated = missingDefaults.length > 0 ? [...missingDefaults, ...filtered] : filtered;
        if (missingDefaults.length > 0) changed = true;

        // Upgrade sample star-checks shirt if it still has the old combined color string
        updated = updated.map((p) => {
          if (p.slug === 'imp-embroidery-star-checks' && (!Array.isArray(p.colorOptions) || p.colorOptions.length === 0)) {
            const sample = SAMPLE_PRODUCTS.find((sp) => sp.slug === 'imp-embroidery-star-checks');
            if (sample) {
              changed = true;
              return { ...p, colorOptions: sample.colorOptions, variants: sample.variants };
            }
          }
          return p;
        });

        if (changed) {
          localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
        }
        return updated;
      }
    }
  } catch (e) {
    // fallback
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(SAMPLE_PRODUCTS));
  return SAMPLE_PRODUCTS;
};

const saveStoredProducts = (products) => {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  } catch (e) {
    console.warn('LocalStorage save failed', e);
  }
};

const getStoredCategories = () => {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fallback
  }
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(SAMPLE_CATEGORIES));
  return SAMPLE_CATEGORIES;
};

const saveStoredCategories = (categories) => {
  try {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (e) {
    console.warn('LocalStorage save failed', e);
  }
};

export const productService = {
  // Public
  getPublicProducts: async (params = {}) => {
    try {
      const query = new URLSearchParams();
      if (params.categoryId) query.append('categoryId', params.categoryId);
      if (params.keyword) query.append('keyword', params.keyword);
      if (params.page !== undefined) query.append('page', params.page);
      if (params.size) query.append('size', params.size);
      if (params.sort) query.append('sort', params.sort);
      const res = await apiRequest(`/public/products?${query.toString()}`);
      if (res && res.content) return res;
    } catch (e) {
      // Fallback to local storage
    }

    let filtered = getStoredProducts().filter((p) => p.isActive !== false);
    if (params.categoryId) {
      filtered = filtered.filter((p) => p.categoryId === Number(params.categoryId));
    }
    if (params.keyword) {
      const kw = params.keyword.toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(kw) || (p.description && p.description.toLowerCase().includes(kw)));
    }
    return {
      content: filtered,
      totalPages: 1,
      totalElements: filtered.length,
    };
  },

  getProductBySlug: async (slug) => {
    try {
      const res = await apiRequest(`/public/products/${slug}`);
      if (res && res.id) return res;
    } catch (e) {
      // ignore
    }
    const products = getStoredProducts();
    const match = products.find((p) => p.slug === slug || String(p.id) === String(slug));
    if (match) return match;
    throw new Error('Product not found');
  },

  getFeaturedProducts: async () => {
    try {
      const res = await apiRequest('/public/products/featured');
      if (Array.isArray(res) && res.length > 0) return res;
    } catch (e) {
      // ignore
    }
    return getStoredProducts().filter((p) => p.isFeatured && p.isActive !== false);
  },

  getNewArrivals: async () => {
    try {
      const res = await apiRequest('/public/products/new-arrivals');
      if (Array.isArray(res) && res.length > 0) return res;
    } catch (e) {
      // ignore
    }
    return getStoredProducts().filter((p) => p.isNewArrival && p.isActive !== false);
  },

  getCategories: async () => {
    try {
      const res = await apiRequest('/public/categories');
      if (Array.isArray(res) && res.length > 0) return res;
    } catch (e) {
      // ignore
    }
    return getStoredCategories();
  },

  getStoreSettings: () => apiRequest('/public/settings'),

  // Admin
  getAdminProducts: async (params = {}) => {
    try {
      const query = new URLSearchParams();
      if (params.keyword) query.append('keyword', params.keyword);
      if (params.categoryId) query.append('categoryId', params.categoryId);
      if (params.isActive !== undefined) query.append('isActive', params.isActive);
      if (params.page !== undefined) query.append('page', params.page);
      if (params.size) query.append('size', params.size);
      const res = await apiRequest(`/admin/products?${query.toString()}`);
      if (res && res.content) return res;
    } catch (e) {
      // fallback
    }

    let list = getStoredProducts();
    if (params.keyword) {
      const kw = params.keyword.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(kw) || (p.sku && p.sku.toLowerCase().includes(kw)));
    }
    if (params.categoryId) {
      list = list.filter((p) => String(p.categoryId) === String(params.categoryId));
    }
    if (params.isActive !== undefined) {
      list = list.filter((p) => p.isActive === params.isActive);
    }
    return {
      content: list,
      totalPages: 1,
      totalElements: list.length,
    };
  },

  createProduct: async (data) => {
    let newProd = null;
    try {
      newProd = await apiRequest('/admin/products', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend unavailable, saving product locally:', e.message);
    }

    const currentList = getStoredProducts();
    if (!newProd) {
      const newId = Date.now();
      const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const cats = getStoredCategories();
      const cat = cats.find((c) => String(c.id) === String(data.categoryId));
      const totalStock = (data.variants || []).reduce((sum, v) => sum + (parseInt(v.stockQuantity, 10) || 0), 0);
      newProd = {
        ...data,
        id: newId,
        slug,
        categoryName: cat ? cat.name : (data.categoryName || 'SHIRTS'),
        categorySlug: cat ? cat.slug : (data.categorySlug || 'shirts'),
        totalStock,
        variants: (data.variants || []).map((v, i) => ({
          ...v,
          id: v.id || Date.now() + i,
          stockQuantity: parseInt(v.stockQuantity, 10) || 0,
        })),
      };
    }

    currentList.unshift(newProd);
    saveStoredProducts(currentList);
    return newProd;
  },

  updateProduct: async (id, data) => {
    let updatedProd = null;
    try {
      updatedProd = await apiRequest(`/admin/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend unavailable, updating product locally:', e.message);
    }

    const currentList = getStoredProducts();
    const idx = currentList.findIndex((p) => String(p.id) === String(id));
    if (idx !== -1) {
      const cats = getStoredCategories();
      const cat = cats.find((c) => String(c.id) === String(data.categoryId));
      const totalStock = (data.variants || []).reduce((sum, v) => sum + (parseInt(v.stockQuantity, 10) || 0), 0);
      const localMerged = {
        ...currentList[idx],
        ...data,
        id: Number(id),
        categoryName: cat ? cat.name : (data.categoryName || currentList[idx].categoryName),
        categorySlug: cat ? cat.slug : (data.categorySlug || currentList[idx].categorySlug),
        totalStock: data.variants ? totalStock : currentList[idx].totalStock,
        inStock: data.inStock !== undefined ? data.inStock : (currentList[idx].inStock !== undefined ? currentList[idx].inStock : true),
        variants: data.variants ? (data.variants || []).map((v, i) => ({
          ...v,
          id: v.id || Date.now() + i,
          stockQuantity: parseInt(v.stockQuantity, 10) || 0,
        })) : currentList[idx].variants,
      };

      // If marked inStock true and totalStock was 0, restore default stock
      if (data.inStock === true && (localMerged.totalStock === 0 || !localMerged.totalStock)) {
        localMerged.totalStock = 20;
        if (localMerged.variants && localMerged.variants.length > 0) {
          localMerged.variants = localMerged.variants.map((v) => ({
            ...v,
            stockQuantity: v.stockQuantity > 0 ? v.stockQuantity : 5,
          }));
          localMerged.totalStock = localMerged.variants.reduce((s, v) => s + v.stockQuantity, 0);
        }
      }

      currentList[idx] = updatedProd || localMerged;
      saveStoredProducts(currentList);
      return updatedProd || localMerged;
    }
    return updatedProd;
  },

  toggleProductStock: async (id, inStock) => {
    return productService.updateProduct(id, { inStock });
  },

  deleteProduct: async (id) => {
    try {
      await apiRequest(`/admin/products/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('Backend delete failed, removing locally:', e.message);
    }
    const currentList = getStoredProducts().filter((p) => String(p.id) !== String(id));
    saveStoredProducts(currentList);
    return true;
  },

  // Categories Admin
  getAllCategories: async () => {
    try {
      const res = await apiRequest('/admin/categories');
      if (Array.isArray(res) && res.length > 0) return res;
    } catch (e) {
      // fallback
    }
    return getStoredCategories();
  },

  createCategory: async (data) => {
    let newCat = null;
    try {
      newCat = await apiRequest('/admin/categories', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend category creation failed, saving locally:', e.message);
    }

    const cats = getStoredCategories();
    if (!newCat) {
      const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      newCat = { ...data, id: Date.now(), slug };
    }
    cats.push(newCat);
    saveStoredCategories(cats);
    return newCat;
  },

  updateCategory: async (id, data) => {
    let updatedCat = null;
    try {
      updatedCat = await apiRequest(`/admin/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend category update failed, updating locally:', e.message);
    }
    const cats = getStoredCategories();
    const idx = cats.findIndex((c) => String(c.id) === String(id));
    if (idx !== -1) {
      cats[idx] = updatedCat || { ...cats[idx], ...data, id: Number(id) };
      saveStoredCategories(cats);
      return cats[idx];
    }
    return updatedCat;
  },

  deleteCategory: async (id) => {
    try {
      await apiRequest(`/admin/categories/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('Backend category delete failed, deleting locally:', e.message);
    }
    const cats = getStoredCategories().filter((c) => String(c.id) !== String(id));
    saveStoredCategories(cats);
    return true;
  },
};
