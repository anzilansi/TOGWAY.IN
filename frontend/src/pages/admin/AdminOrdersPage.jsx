import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { orderService } from '../../services/orderService';
import { useSettings } from '../../context/SettingsContext';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Truck,
  Package,
  XCircle,
  Eye,
  MessageCircle,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

const STATUS_CONFIG = {
  PENDING_CONFIRMATION: {
    label: 'Pending Confirmation',
    color: 'var(--color-warning)',
    bg: 'var(--color-warning-bg)',
    icon: Clock,
  },
  CONFIRMED: {
    label: 'Confirmed',
    color: 'var(--color-success)',
    bg: 'var(--color-success-bg)',
    icon: CheckCircle,
  },
  PROCESSING: {
    label: 'Processing',
    color: '#818CF8',
    bg: 'rgba(129, 140, 248, 0.15)',
    icon: Package,
  },
  READY_FOR_DISPATCH: {
    label: 'Ready for Dispatch',
    color: 'var(--color-accent-gold)',
    bg: 'rgba(226, 185, 111, 0.15)',
    icon: Package,
  },
  SHIPPED: {
    label: 'Shipped',
    color: '#60A5FA',
    bg: 'rgba(96, 165, 250, 0.15)',
    icon: Truck,
  },
  DELIVERED: {
    label: 'Delivered',
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.15)',
    icon: CheckCircle,
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'var(--color-danger)',
    bg: 'var(--color-danger-bg)',
    icon: XCircle,
  },
};

export const AdminOrdersPage = () => {
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);

  // Selected Order for Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAdminOrders({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        query: searchQuery.trim() || undefined,
        page,
        size: 15,
      });
      setOrders(res.content || []);
      setTotalPages(res.totalPages || 0);
      setTotalElements(res.totalElements || 0);
    } catch (e) {
      console.error('Failed to load orders', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    loadOrders();
  };

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.orderStatus);
    setStatusNote('');
    setActionError(null);
  };

  const handleConfirmOrder = async (orderId) => {
    if (!window.confirm('Confirm this order and deduct items from inventory?')) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const updated = await orderService.confirmOrder(orderId);
      setSelectedOrder(updated);
      await loadOrders();
    } catch (e) {
      setActionError(e.message || 'Failed to confirm order');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    if (newStatus === selectedOrder.orderStatus) {
      alert('Selected status is the same as current status.');
      return;
    }

    if (newStatus === 'CANCELLED' && selectedOrder.isStockDeducted) {
      if (!window.confirm('Cancelling will automatically restore the deducted stock back to inventory. Continue?')) {
        return;
      }
    }

    setActionLoading(true);
    setActionError(null);
    try {
      const updated = await orderService.updateOrderStatus(selectedOrder.id, newStatus, statusNote);
      setSelectedOrder(updated);
      await loadOrders();
    } catch (e) {
      setActionError(e.message || 'Failed to update order status');
    } finally {
      setActionLoading(false);
    }
  };

  const openCustomerWhatsApp = (order) => {
    if (!order.customerPhone) {
      alert('No customer phone number available for this order.');
      return;
    }
    const cleanPhone = order.customerPhone.replace(/[^0-9]/g, '');
    const phoneWithCode = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const text = encodeURIComponent(
      `Hello ${order.customerName || 'there'}! This is TOGWAY UNISEX regarding your order #${order.orderReference}. Status: ${STATUS_CONFIG[order.orderStatus]?.label || order.orderStatus}.`
    );
    window.open(`https://wa.me/${phoneWithCode}?text=${text}`, '_blank');
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem', color: 'var(--color-vanilla-cream)' }}>Orders</h1>
          <p style={{ color: 'var(--color-muted-lavender)' }}>
            Manage incoming WhatsApp customer orders, availability confirmation, stock deductions, and fulfillment.
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div style={{
        backgroundColor: 'var(--color-midnight-indigo)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
        padding: '1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          {['ALL', 'PENDING_CONFIRMATION', 'CONFIRMED', 'PROCESSING', 'READY_FOR_DISPATCH', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                onClick={() => { setStatusFilter(st); setPage(0); }}
                style={{
                  padding: '0.45rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.82rem',
                  fontWeight: active ? '700' : '500',
                  border: '1px solid',
                  borderColor: active ? 'var(--color-vanilla-cream)' : 'var(--border-light)',
                  backgroundColor: active ? 'var(--color-vanilla-cream)' : 'var(--color-dark-indigo)',
                  color: active ? 'var(--color-dark-indigo)' : 'var(--color-muted-lavender)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {st === 'ALL' ? 'All Orders' : STATUS_CONFIG[st]?.label || st}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', maxWidth: '500px' }}>
          <div style={{
            flex: 1,
            backgroundColor: 'var(--color-dark-indigo)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
            padding: '0.65rem 0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}>
            <Search size={16} color="var(--color-muted-lavender)" />
            <input
              type="text"
              placeholder="Search reference, customer name, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'none',
                border: 'none',
                outline: 'none',
                color: 'var(--color-vanilla-cream)',
                width: '100%',
                fontSize: '0.88rem',
              }}
            />
          </div>
          <button type="submit" className="btn btn-secondary" style={{ padding: '0.65rem 1.25rem' }}>
            Filter
          </button>
        </form>
      </div>

      {/* Orders Table */}
      <div style={{
        backgroundColor: 'var(--color-midnight-indigo)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
      }}>
        {loading ? (
          <div style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
            <ShoppingBag size={44} color="var(--color-muted-lavender)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p style={{ color: 'var(--color-vanilla-cream)', fontWeight: '600', marginBottom: '0.4rem' }}>No orders found</p>
            <p style={{ color: 'var(--color-muted-lavender)', fontSize: '0.88rem' }}>
              Orders requested through WhatsApp and web checkout will show here.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-soft-indigo)', borderBottom: '1px solid var(--border-light)', color: 'var(--color-muted-lavender)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Order Ref</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Customer</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Items</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Total Amount</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Stock Status</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Order Status</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const conf = STATUS_CONFIG[o.orderStatus] || STATUS_CONFIG.PENDING_CONFIRMATION;
                  const StatusIcon = conf.icon;
                  const dateStr = o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }) : '—';

                  return (
                    <tr
                      key={o.id}
                      style={{ borderBottom: '1px solid var(--border-light)', transition: 'background-color 0.2s ease' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(52, 55, 84, 0.4)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '1rem 1.25rem' }}>
                        <div style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)', fontFamily: 'monospace' }}>
                          #{o.orderReference}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', marginTop: '2px' }}>
                          {dateStr}
                        </div>
                      </td>

                      <td style={{ padding: '1rem 1.25rem' }}>
                        <div style={{ fontWeight: '600', color: 'var(--color-vanilla-cream)' }}>
                          {o.customerName || 'Guest Customer'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span>{o.customerPhone || 'No Phone'}</span>
                          {o.customerPhone && (
                            <button
                              onClick={() => openCustomerWhatsApp(o)}
                              style={{ background: 'none', border: 'none', color: 'var(--color-whatsapp)', cursor: 'pointer', display: 'inline-flex' }}
                              title="Chat on WhatsApp"
                            >
                              <MessageCircle size={14} />
                            </button>
                          )}
                        </div>
                      </td>

                      <td style={{ padding: '1rem 1.25rem', color: 'var(--color-vanilla-cream)' }}>
                        <span style={{ fontWeight: '700' }}>{o.items?.length || 0}</span> {o.items?.length === 1 ? 'item' : 'items'}
                      </td>

                      <td style={{ padding: '1rem 1.25rem' }}>
                        <div style={{ fontWeight: '700', color: 'var(--color-accent-gold)', fontSize: '1rem' }}>
                          ₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}
                        </div>
                      </td>

                      <td style={{ padding: '1rem 1.25rem' }}>
                        {o.isStockDeducted ? (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.2rem 0.55rem',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.72rem',
                            fontWeight: '600',
                            backgroundColor: 'var(--color-success-bg)',
                            color: 'var(--color-success)',
                          }}>
                            <CheckCircle size={11} /> Stock Committed
                          </span>
                        ) : (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.2rem 0.55rem',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.72rem',
                            fontWeight: '600',
                            backgroundColor: 'rgba(165, 167, 203, 0.15)',
                            color: 'var(--color-muted-lavender)',
                          }}>
                            Pending Deduction
                          </span>
                        )}
                      </td>

                      <td style={{ padding: '1rem 1.25rem' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.3rem 0.65rem',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          backgroundColor: conf.bg,
                          color: conf.color,
                        }}>
                          <StatusIcon size={13} />
                          {conf.label}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                        <button
                          onClick={() => handleOpenDetail(o)}
                          className="btn btn-secondary"
                          style={{
                            padding: '0.45rem 0.8rem',
                            fontSize: '0.82rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                          }}
                        >
                          <Eye size={14} />
                          <span>View & Update</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div style={{
            padding: '1rem 1.25rem',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.85rem',
            color: 'var(--color-muted-lavender)',
          }}>
            <span>Showing page {page + 1} of {totalPages} ({totalElements} total orders)</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                disabled={page <= 0}
                onClick={() => setPage(page - 1)}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', opacity: page <= 0 ? 0.5 : 1 }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => setPage(page + 1)}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', opacity: page >= totalPages - 1 ? 0.5 : 1 }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail & Management Modal */}
      {selectedOrder && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(10, 12, 24, 0.75)',
          backdropFilter: 'blur(6px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}>
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            width: '100%',
            maxWidth: '680px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-hover)',
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', color: 'var(--color-vanilla-cream)', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span>Order #{selectedOrder.orderReference}</span>
                </h2>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                style={{ background: 'none', border: 'none', color: 'var(--color-muted-lavender)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {actionError && (
                <div style={{
                  padding: '0.75rem 1rem',
                  backgroundColor: 'var(--color-danger-bg)',
                  border: '1px solid var(--color-danger)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--color-danger)',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}>
                  <AlertTriangle size={16} />
                  <span>{actionError}</span>
                </div>
              )}

              {/* Status Banner */}
              <div style={{
                padding: '1rem',
                backgroundColor: 'var(--color-dark-indigo)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.85rem',
              }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Current Fulfillment Status
                  </div>
                  <div style={{
                    marginTop: '4px',
                    fontSize: '1rem',
                    fontWeight: '700',
                    color: STATUS_CONFIG[selectedOrder.orderStatus]?.color || 'var(--color-vanilla-cream)',
                  }}>
                    {STATUS_CONFIG[selectedOrder.orderStatus]?.label || selectedOrder.orderStatus}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  {selectedOrder.customerPhone && (
                    <button
                      onClick={() => openCustomerWhatsApp(selectedOrder)}
                      className="btn btn-whatsapp"
                      style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
                    >
                      <MessageCircle size={15} />
                      <span>WhatsApp Customer</span>
                    </button>
                  )}

                  {selectedOrder.orderStatus === 'PENDING_CONFIRMATION' && (
                    <button
                      onClick={() => handleConfirmOrder(selectedOrder.id)}
                      disabled={actionLoading}
                      className="btn btn-primary"
                      style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}
                    >
                      <CheckCircle size={15} />
                      <span>{actionLoading ? 'Confirming...' : 'Confirm & Commit Stock'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Customer Information */}
              <div style={{
                backgroundColor: 'var(--color-dark-indigo)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                padding: '1.25rem',
              }}>
                <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)', marginBottom: '0.85rem' }}>
                  Customer Details
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem', fontSize: '0.88rem' }}>
                  <div>
                    <span style={{ color: 'var(--color-muted-lavender)', display: 'block', fontSize: '0.75rem' }}>Name</span>
                    <strong style={{ color: 'var(--color-vanilla-cream)' }}>{selectedOrder.customerName || 'N/A'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-muted-lavender)', display: 'block', fontSize: '0.75rem' }}>Phone</span>
                    <strong style={{ color: 'var(--color-vanilla-cream)' }}>{selectedOrder.customerPhone || 'N/A'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-muted-lavender)', display: 'block', fontSize: '0.75rem' }}>Email</span>
                    <strong style={{ color: 'var(--color-vanilla-cream)' }}>{selectedOrder.customerEmail || 'N/A'}</strong>
                  </div>
                </div>
                {selectedOrder.deliveryAddress && (
                  <div style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-light)', fontSize: '0.88rem' }}>
                    <span style={{ color: 'var(--color-muted-lavender)', display: 'block', fontSize: '0.75rem', marginBottom: '2px' }}>Delivery Address</span>
                    <div style={{ color: 'var(--color-vanilla-cream)' }}>{selectedOrder.deliveryAddress}</div>
                  </div>
                )}
                {selectedOrder.orderNotes && (
                  <div style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-light)', fontSize: '0.88rem' }}>
                    <span style={{ color: 'var(--color-muted-lavender)', display: 'block', fontSize: '0.75rem', marginBottom: '2px' }}>Customer Notes</span>
                    <div style={{ color: 'var(--color-vanilla-cream)', fontStyle: 'italic' }}>"{selectedOrder.orderNotes}"</div>
                  </div>
                )}
              </div>

              {/* Order Items Table */}
              <div>
                <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)', marginBottom: '0.75rem' }}>
                  Ordered Items ({selectedOrder.items?.length || 0})
                </h3>
                <div style={{
                  backgroundColor: 'var(--color-dark-indigo)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  overflow: 'hidden',
                }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--color-muted-lavender)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                        <th style={{ padding: '0.75rem 1rem' }}>Product</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Variant</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Price</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Qty</th>
                        <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items?.map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: '600', color: 'var(--color-vanilla-cream)' }}>
                            {item.productName}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', color: 'var(--color-muted-lavender)' }}>
                            {item.size} / {item.color}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', color: 'var(--color-vanilla-cream)' }}>
                            ₹{Number(item.unitPrice).toLocaleString('en-IN')}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', fontWeight: '700', color: 'var(--color-vanilla-cream)' }}>
                            {item.quantity}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: '700', color: 'var(--color-accent-gold)' }}>
                            ₹{Number(item.totalPrice).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{
                    padding: '0.85rem 1rem',
                    borderTop: '1px solid var(--border-light)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '1.5rem',
                  }}>
                    <span style={{ color: 'var(--color-muted-lavender)', fontSize: '0.85rem' }}>Total Payable:</span>
                    <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--color-vanilla-cream)' }}>
                      ₹{Number(selectedOrder.totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Update Control */}
              <div style={{
                backgroundColor: 'var(--color-dark-indigo)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                padding: '1.25rem',
              }}>
                <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)', marginBottom: '0.85rem' }}>
                  Update Order Status
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                      Change Status To
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: 'var(--color-midnight-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.88rem',
                      }}
                    >
                      {Object.keys(STATUS_CONFIG).map((st) => (
                        <option key={st} value={st}>
                          {STATUS_CONFIG[st].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                      Internal Note (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Courier tracking #AWB987213"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: 'var(--color-midnight-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.88rem',
                      }}
                    />
                  </div>

                  <button
                    onClick={handleUpdateStatus}
                    disabled={actionLoading || newStatus === selectedOrder.orderStatus}
                    className="btn btn-primary"
                    style={{
                      padding: '0.65rem 1.25rem',
                      opacity: (actionLoading || newStatus === selectedOrder.orderStatus) ? 0.6 : 1,
                    }}
                  >
                    {actionLoading ? 'Saving...' : 'Apply Status Change'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

