import { apiRequest } from './api';

const TRANSACTIONS_KEY = 'togway_transactions';
const PRODUCTS_KEY = 'togway_products';

const getStoredTransactions = () => {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fallback
  }
  const sampleTx = [
    {
      id: 1,
      variantId: 1,
      productName: 'Heavyweight Oversized Unisex Tee',
      variantSku: 'TGW-TEE-001-CRM-S',
      variantDetails: 'S / Vanilla Cream',
      transactionType: 'STOCK_IN',
      quantityChange: 18,
      stockBefore: 0,
      stockAfter: 18,
      reason: 'Initial production batch arrival',
      referenceId: 'PO-2026-001',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 2,
      variantId: 7,
      productName: 'Midnight Indigo Streetwear Pullover Hoodie',
      variantSku: 'TGW-HOD-002-IND-M',
      variantDetails: 'M / Midnight Indigo',
      transactionType: 'STOCK_IN',
      quantityChange: 15,
      stockBefore: 0,
      stockAfter: 15,
      reason: 'Winter collection restock',
      referenceId: 'PO-2026-002',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(sampleTx));
  return sampleTx;
};

const saveStoredTransactions = (list) => {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('LocalStorage save failed', e);
  }
};

const updateProductVariantStock = (variantId, delta) => {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) return null;
    const products = JSON.parse(raw);
    let foundVariant = null;
    let foundProduct = null;
    let stockBefore = 0;
    let stockAfter = 0;

    for (const p of products) {
      if (p.variants) {
        const v = p.variants.find((item) => String(item.id) === String(variantId));
        if (v) {
          stockBefore = v.stockQuantity || 0;
          v.stockQuantity = Math.max(0, stockBefore + delta);
          stockAfter = v.stockQuantity;
          p.totalStock = p.variants.reduce((acc, curr) => acc + (curr.stockQuantity || 0), 0);
          foundVariant = v;
          foundProduct = p;
          break;
        }
      }
    }

    if (foundVariant) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
      return { foundProduct, foundVariant, stockBefore, stockAfter };
    }
  } catch (e) {
    console.warn('Stock update failed locally', e);
  }
  return null;
};

export const inventoryService = {
  stockIn: async (data) => {
    let result = null;
    try {
      result = await apiRequest('/admin/inventory/stock-in', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend unavailable, performing stock-in locally:', e.message);
    }

    // Local state sync
    const qty = parseInt(data.quantity, 10) || 1;
    const stockChange = updateProductVariantStock(data.variantId, qty);
    const txList = getStoredTransactions();
    const newTx = {
      id: Date.now(),
      variantId: data.variantId,
      productName: stockChange?.foundProduct?.name || 'Catalog Item',
      variantSku: stockChange?.foundVariant?.sku || 'SKU-TGW',
      variantDetails: stockChange?.foundVariant ? `${stockChange.foundVariant.size} / ${stockChange.foundVariant.color}` : 'Variant',
      transactionType: 'STOCK_IN',
      quantityChange: qty,
      stockBefore: stockChange?.stockBefore || 0,
      stockAfter: stockChange?.stockAfter || qty,
      reason: data.reason || 'Manual Stock In',
      referenceId: data.referenceId || `IN-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    txList.unshift(newTx);
    saveStoredTransactions(txList);

    return result || newTx;
  },

  stockOut: async (data) => {
    let result = null;
    try {
      result = await apiRequest('/admin/inventory/stock-out', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend unavailable, performing stock-out locally:', e.message);
    }

    const qty = parseInt(data.quantity, 10) || 1;
    const stockChange = updateProductVariantStock(data.variantId, -qty);
    const txList = getStoredTransactions();
    const newTx = {
      id: Date.now(),
      variantId: data.variantId,
      productName: stockChange?.foundProduct?.name || 'Catalog Item',
      variantSku: stockChange?.foundVariant?.sku || 'SKU-TGW',
      variantDetails: stockChange?.foundVariant ? `${stockChange.foundVariant.size} / ${stockChange.foundVariant.color}` : 'Variant',
      transactionType: 'STOCK_OUT',
      quantityChange: -qty,
      stockBefore: stockChange?.stockBefore || qty,
      stockAfter: stockChange?.stockAfter || 0,
      reason: data.reason || 'Manual Stock Out',
      referenceId: data.referenceId || `OUT-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    txList.unshift(newTx);
    saveStoredTransactions(txList);

    return result || newTx;
  },

  getTransactions: async (params = {}) => {
    try {
      const query = new URLSearchParams();
      if (params.type) query.append('type', params.type);
      if (params.variantId) query.append('variantId', params.variantId);
      if (params.page !== undefined) query.append('page', params.page);
      if (params.size) query.append('size', params.size);
      const res = await apiRequest(`/admin/inventory/transactions?${query.toString()}`);
      if (res && res.content) return res;
    } catch (e) {
      // fallback
    }

    let list = getStoredTransactions();
    if (params.type && params.type !== 'ALL') {
      list = list.filter((t) => t.transactionType === params.type);
    }
    if (params.variantId) {
      list = list.filter((t) => String(t.variantId) === String(params.variantId));
    }
    return {
      content: list,
      totalPages: 1,
      totalElements: list.length,
    };
  },

  getLowStock: async () => {
    try {
      const res = await apiRequest('/admin/inventory/low-stock');
      if (Array.isArray(res)) return res;
    } catch (e) {
      // fallback
    }

    try {
      const raw = localStorage.getItem(PRODUCTS_KEY);
      if (!raw) return [];
      const products = JSON.parse(raw);
      const lowVariants = [];
      for (const p of products) {
        if (p.variants) {
          for (const v of p.variants) {
            const threshold = v.lowStockThreshold || 5;
            if (v.stockQuantity > 0 && v.stockQuantity <= threshold) {
              lowVariants.push({
                ...v,
                productName: p.name,
                productId: p.id,
              });
            }
          }
        }
      }
      return lowVariants;
    } catch (e) {
      return [];
    }
  },

  getOutOfStock: async () => {
    try {
      const res = await apiRequest('/admin/inventory/out-of-stock');
      if (Array.isArray(res)) return res;
    } catch (e) {
      // fallback
    }

    try {
      const raw = localStorage.getItem(PRODUCTS_KEY);
      if (!raw) return [];
      const products = JSON.parse(raw);
      const outVariants = [];
      for (const p of products) {
        if (p.variants) {
          for (const v of p.variants) {
            if ((v.stockQuantity || 0) <= 0) {
              outVariants.push({
                ...v,
                productName: p.name,
                productId: p.id,
              });
            }
          }
        }
      }
      return outVariants;
    } catch (e) {
      return [];
    }
  },
};
