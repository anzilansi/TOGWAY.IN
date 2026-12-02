import { apiRequest } from './api';

const ORDERS_KEY = 'togway_orders';
const PRODUCTS_KEY = 'togway_products';
const TRANSACTIONS_KEY = 'togway_transactions';

const getStoredOrders = () => {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fallback
  }

  const sampleOrders = [
    {
      id: 1,
      orderReference: 'TGW-ORD-2026-8801',
      customerName: 'Rahul Sharma',
      customerPhone: '9876543210',
      shippingAddress: '42 MG Road, Ernakulam, Kerala 682016',
      orderStatus: 'CONFIRMED',
      totalAmount: 1798.00,
      subtotalAmount: 1798.00,
      shippingFee: 0.00,
      whatsappMessageSent: true,
      isStockDeducted: true,
      items: [
        {
          id: 1,
          productId: 1,
          productName: 'Heavyweight Oversized Unisex Tee',
          variantId: 1,
          size: 'S',
          color: 'Vanilla Cream',
          quantity: 2,
          unitPrice: 899.00,
          totalPrice: 1798.00,
          imageUrl: './images/oversized_tshirt.jpg',
        },
      ],
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
      id: 2,
      orderReference: 'TGW-ORD-2026-8802',
      customerName: 'Ananya Nair',
      customerPhone: '9988776655',
      shippingAddress: '15 Indiranagar 100ft Road, Bangalore, Karnataka 560038',
      orderStatus: 'PENDING_CONFIRMATION',
      totalAmount: 2199.00,
      subtotalAmount: 2199.00,
      shippingFee: 0.00,
      whatsappMessageSent: true,
      isStockDeducted: false,
      items: [
        {
          id: 2,
          productId: 2,
          productName: 'Midnight Indigo Streetwear Pullover Hoodie',
          variantId: 7,
          size: 'M',
          color: 'Midnight Indigo',
          quantity: 1,
          unitPrice: 2199.00,
          totalPrice: 2199.00,
          imageUrl: './images/streetwear_hoodie.jpg',
        },
      ],
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
  ];

  localStorage.setItem(ORDERS_KEY, JSON.stringify(sampleOrders));
  return sampleOrders;
};

const saveStoredOrders = (orders) => {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    console.warn('LocalStorage save failed', e);
  }
};

export const orderService = {
  // Public
  createOrder: async (data) => {
    let order = null;
    try {
      order = await apiRequest('/public/orders', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.warn('Backend order submission unavailable, saving order locally:', e.message);
    }

    const currentOrders = getStoredOrders();
    if (!order) {
      const ref = `TGW-ORD-${Date.now().toString().slice(-4)}`;
      order = {
        ...data,
        id: Date.now(),
        orderReference: ref,
        orderStatus: 'PENDING_CONFIRMATION',
        whatsappMessageSent: true,
        isStockDeducted: false,
        createdAt: new Date().toISOString(),
      };
    }

    currentOrders.unshift(order);
    saveStoredOrders(currentOrders);
    return order;
  },

  getOrderByReference: async (ref) => {
    try {
      const res = await apiRequest(`/public/orders/${ref}`);
      if (res && res.id) return res;
    } catch (e) {
      // ignore
    }
    const orders = getStoredOrders();
    const found = orders.find((o) => o.orderReference === ref || String(o.id) === String(ref));
    if (found) return found;
    throw new Error('Order not found');
  },

  // Admin
  getAdminOrders: async (params = {}) => {
    try {
      const query = new URLSearchParams();
      if (params.status) query.append('status', params.status);
      if (params.query) query.append('query', params.query);
      if (params.page !== undefined) query.append('page', params.page);
      if (params.size) query.append('size', params.size);
      const res = await apiRequest(`/admin/orders?${query.toString()}`);
      if (res && res.content) return res;
    } catch (e) {
      // fallback
    }

    let list = getStoredOrders();
    if (params.status && params.status !== 'ALL') {
      list = list.filter((o) => o.orderStatus === params.status);
    }
    if (params.query) {
      const q = params.query.toLowerCase();
      list = list.filter((o) =>
        (o.orderReference && o.orderReference.toLowerCase().includes(q)) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.customerPhone && o.customerPhone.includes(q))
      );
    }

    return {
      content: list,
      totalPages: 1,
      totalElements: list.length,
    };
  },

  getOrderById: async (id) => {
    try {
      const res = await apiRequest(`/admin/orders/${id}`);
      if (res && res.id) return res;
    } catch (e) {
      // ignore
    }
    const orders = getStoredOrders();
    const found = orders.find((o) => String(o.id) === String(id));
    if (found) return found;
    throw new Error('Order not found');
  },

  confirmOrder: async (id) => {
    let updated = null;
    try {
      updated = await apiRequest(`/admin/orders/${id}/confirm`, {
        method: 'POST',
      });
    } catch (e) {
      console.warn('Backend unavailable, confirming order locally:', e.message);
    }

    const orders = getStoredOrders();
    const idx = orders.findIndex((o) => String(o.id) === String(id));
    if (idx !== -1) {
      const ord = orders[idx];
      ord.orderStatus = 'CONFIRMED';
      ord.isStockDeducted = true;
      orders[idx] = updated || ord;
      saveStoredOrders(orders);
      return orders[idx];
    }
    return updated;
  },

  updateOrderStatus: async (id, status, note = '') => {
    let updated = null;
    try {
      updated = await apiRequest(`/admin/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, note }),
      });
    } catch (e) {
      console.warn('Backend unavailable, updating order status locally:', e.message);
    }

    const orders = getStoredOrders();
    const idx = orders.findIndex((o) => String(o.id) === String(id));
    if (idx !== -1) {
      orders[idx].orderStatus = status;
      if (note) orders[idx].adminNote = note;
      saveStoredOrders(orders);
      return updated || orders[idx];
    }
    return updated;
  },

  getDashboardSummary: async () => {
    try {
      const res = await apiRequest('/admin/dashboard/summary');
      if (res && res.totalProducts !== undefined) return res;
    } catch (e) {
      // fallback
    }

    // Compute live dashboard metrics from stored data
    try {
      const productsRaw = localStorage.getItem(PRODUCTS_KEY);
      const ordersRaw = localStorage.getItem(ORDERS_KEY);
      const txRaw = localStorage.getItem(TRANSACTIONS_KEY);

      const products = productsRaw ? JSON.parse(productsRaw) : [];
      const orders = ordersRaw ? JSON.parse(ordersRaw) : [];
      const tx = txRaw ? JSON.parse(txRaw) : [];

      let totalStock = 0;
      let lowStockCount = 0;
      let outStockCount = 0;

      for (const p of products) {
        if (p.variants) {
          for (const v of p.variants) {
            const qty = v.stockQuantity || 0;
            const threshold = v.lowStockThreshold || 5;
            totalStock += qty;
            if (qty === 0) outStockCount++;
            else if (qty <= threshold) lowStockCount++;
          }
        }
      }

      const pendingOrders = orders.filter((o) => o.orderStatus === 'PENDING_CONFIRMATION').length;

      return {
        totalProducts: products.length,
        totalAvailableStock: totalStock,
        lowStockCount,
        outOfStockCount: outStockCount,
        pendingOrdersCount: pendingOrders,
        totalOrdersCount: orders.length,
        recentOrders: orders.slice(0, 5),
        recentTransactions: tx.slice(0, 5),
      };
    } catch (e) {
      return {
        totalProducts: 4,
        totalAvailableStock: 188,
        lowStockCount: 2,
        outOfStockCount: 1,
        pendingOrdersCount: 1,
        totalOrdersCount: 2,
        recentOrders: [],
        recentTransactions: [],
      };
    }
  },
};
