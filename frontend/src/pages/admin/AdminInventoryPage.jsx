import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { inventoryService } from '../../services/inventoryService';
import { productService } from '../../services/productService';
import {
  Boxes,
  ArrowDownCircle,
  ArrowUpCircle,
  AlertTriangle,
  AlertOctagon,
  History,
  Filter,
  CheckCircle,
  X,
  Search,
  Plus,
  Minus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const TRANSACTION_TYPES = [
  { key: 'ALL', label: 'All Transactions' },
  { key: 'STOCK_IN', label: 'Stock In' },
  { key: 'STOCK_OUT', label: 'Stock Out' },
  { key: 'ORDER_DEDUCTION', label: 'Order Deductions' },
  { key: 'ORDER_CANCELLED_RESTORE', label: 'Restorations' },
  { key: 'MANUAL_ADJUSTMENT', label: 'Manual Adjustments' },
];

export const AdminInventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [lowStockVariants, setLowStockVariants] = useState([]);
  const [outOfStockVariants, setOutOfStockVariants] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [page, setPage] = useState(0);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Stock Adjustment Modal
  const [modalMode, setModalMode] = useState(null); // 'STOCK_IN' or 'STOCK_OUT'
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [modalError, setModalError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, lowRes, outRes, txRes] = await Promise.all([
        productService.getAdminProducts({ size: 100 }),
        inventoryService.getLowStock(),
        inventoryService.getOutOfStock(),
        inventoryService.getTransactions({
          type: typeFilter === 'ALL' ? undefined : typeFilter,
          page,
          size: 15,
        }),
      ]);

      setProducts(prodRes.content || []);
      setLowStockVariants(lowRes || []);
      setOutOfStockVariants(outRes || []);
      setTransactions(txRes.content || []);
      setTotalPages(txRes.totalPages || 0);
      setTotalTransactions(txRes.totalElements || 0);
    } catch (e) {
      console.error('Failed to load inventory data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [typeFilter, page]);

  const openAdjustmentModal = (mode, variant = null, product = null) => {
    setModalMode(mode);
    setQuantity(1);
    setReason('');
    setReferenceId('');
    setModalError(null);

    if (product && variant) {
      setSelectedProductId(String(product.id));
      setSelectedVariantId(String(variant.id));
    } else if (products.length > 0) {
      const firstProd = products[0];
      setSelectedProductId(String(firstProd.id));
      if (firstProd.variants && firstProd.variants.length > 0) {
        setSelectedVariantId(String(firstProd.variants[0].id));
      } else {
        setSelectedVariantId('');
      }
    } else {
      setSelectedProductId('');
      setSelectedVariantId('');
    }
  };

  const handleProductChange = (prodId) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => String(p.id) === String(prodId));
    if (prod && prod.variants && prod.variants.length > 0) {
      setSelectedVariantId(String(prod.variants[0].id));
    } else {
      setSelectedVariantId('');
    }
  };

  const currentSelectedProduct = products.find((p) => String(p.id) === String(selectedProductId));
  const currentSelectedVariant = currentSelectedProduct?.variants?.find((v) => String(v.id) === String(selectedVariantId));

  const handleAdjustmentSubmit = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!selectedVariantId) {
      setModalError('Please select a size/color variant.');
      return;
    }

    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) {
      setModalError('Quantity must be greater than zero.');
      return;
    }

    if (modalMode === 'STOCK_OUT') {
      const available = currentSelectedVariant ? currentSelectedVariant.stockQuantity : 0;
      if (qty > available) {
        setModalError(`Cannot stock out ${qty} units. Current stock is only ${available}.`);
        return;
      }
    }

    if (!reason.trim()) {
      setModalError('Reason or reference note is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        variantId: Number(selectedVariantId),
        adjustmentType: modalMode,
        quantity: qty,
        reason: reason.trim(),
        referenceId: referenceId.trim() || undefined,
      };

      if (modalMode === 'STOCK_IN') {
        await inventoryService.stockIn(payload);
      } else {
        await inventoryService.stockOut(payload);
      }

      setModalMode(null);
      await loadData();
    } catch (err) {
      setModalError(err.message || 'Inventory adjustment failed');
    } finally {
      setSubmitting(false);
    }
  };

  const renderBadge = (type) => {
    switch (type) {
      case 'STOCK_IN':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }}>
            <ArrowDownCircle size={12} /> Stock In
          </span>
        );
      case 'STOCK_OUT':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700', backgroundColor: 'rgba(249, 115, 22, 0.15)', color: '#FB923C' }}>
            <ArrowUpCircle size={12} /> Stock Out
          </span>
        );
      case 'ORDER_DEDUCTION':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700', backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#C084FC' }}>
            <Minus size={12} /> Order Deducted
          </span>
        );
      case 'ORDER_CANCELLED_RESTORE':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38BDF8' }}>
            <RefreshCw size={12} /> Restored from Cancel
          </span>
        );
      default:
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700', backgroundColor: 'rgba(165, 167, 203, 0.15)', color: 'var(--color-muted-lavender)' }}>
            Manual
          </span>
        );
    }
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem', color: 'var(--color-vanilla-cream)' }}>Inventory Management</h1>
          <p style={{ color: 'var(--color-muted-lavender)' }}>
            Real-time stock tracking per size/color, stock-in receiving, stock-out damage write-offs, and complete audit history.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={() => openAdjustmentModal('STOCK_IN')}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <ArrowDownCircle size={18} />
            <span>Stock-In (Receive)</span>
          </button>
          <button
            onClick={() => openAdjustmentModal('STOCK_OUT')}
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
          >
            <ArrowUpCircle size={18} />
            <span>Stock-Out (Adjust)</span>
          </button>
        </div>
      </div>

      {/* Stock Health Overview Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem',
      }}>
        <div style={{
          backgroundColor: 'var(--color-midnight-indigo)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-sm)',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--color-warning-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-warning)',
          }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-vanilla-cream)' }}>
              {lowStockVariants.length}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-muted-lavender)' }}>
              Low Stock Variants (&le; threshold)
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'var(--color-midnight-indigo)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-sm)',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--color-danger-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-danger)',
          }}>
            <AlertOctagon size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-vanilla-cream)' }}>
              {outOfStockVariants.length}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-muted-lavender)' }}>
              Completely Out of Stock
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History Section */}
      <div style={{
        backgroundColor: 'var(--color-midnight-indigo)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
      }}>
        {/* Filter Bar */}
        <div style={{
          padding: '1.25rem',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={18} color="var(--color-accent-gold)" />
            <span style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)', fontSize: '1rem' }}>
              Inventory Transaction Audit Log
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {TRANSACTION_TYPES.map((t) => {
              const active = typeFilter === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => { setTypeFilter(t.key); setPage(0); }}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.78rem',
                    fontWeight: active ? '700' : '500',
                    border: '1px solid',
                    borderColor: active ? 'var(--color-vanilla-cream)' : 'var(--border-light)',
                    backgroundColor: active ? 'var(--color-vanilla-cream)' : 'var(--color-dark-indigo)',
                    color: active ? 'var(--color-dark-indigo)' : 'var(--color-muted-lavender)',
                    cursor: 'pointer',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
            Loading inventory transactions...
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ padding: '3.5rem', textAlign: 'center' }}>
            <Boxes size={40} color="var(--color-muted-lavender)" style={{ marginBottom: '0.8rem', opacity: 0.5 }} />
            <p style={{ color: 'var(--color-vanilla-cream)', fontWeight: '600' }}>No transactions recorded</p>
            <p style={{ color: 'var(--color-muted-lavender)', fontSize: '0.85rem' }}>
              Stock-ins, stock-outs, and order confirmations will be recorded here automatically.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-soft-indigo)', borderBottom: '1px solid var(--border-light)', color: 'var(--color-muted-lavender)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Date & Time</th>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Type</th>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Variant</th>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Quantity</th>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Stock Change</th>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Reason / Ref</th>
                  <th style={{ padding: '0.85rem 1.25rem' }}>Admin User</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const dateStr = tx.createdAt ? new Date(tx.createdAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }) : '—';

                  const isPositive = tx.transactionType === 'STOCK_IN' || tx.transactionType === 'ORDER_CANCELLED_RESTORE';

                  return (
                    <tr
                      key={tx.id}
                      style={{ borderBottom: '1px solid var(--border-light)' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(52, 55, 84, 0.4)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '0.85rem 1.25rem', color: 'var(--color-muted-lavender)', fontSize: '0.82rem' }}>
                        {dateStr}
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        {renderBadge(tx.transactionType)}
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <div style={{ fontWeight: '600', color: 'var(--color-vanilla-cream)' }}>
                          {tx.variant?.product?.name || `SKU: ${tx.variant?.sku || 'Variant #' + tx.variant?.id}`}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                          {tx.variant?.size} / {tx.variant?.color}
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <span style={{
                          fontWeight: '800',
                          fontSize: '0.95rem',
                          color: isPositive ? 'var(--color-success)' : 'var(--color-danger)',
                        }}>
                          {isPositive ? `+${tx.quantity}` : `-${tx.quantity}`}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', color: 'var(--color-vanilla-cream)' }}>
                        <span style={{ color: 'var(--color-muted-lavender)' }}>{tx.previousStock}</span>
                        <span style={{ margin: '0 0.35rem', color: 'var(--color-muted-lavender)' }}>&rarr;</span>
                        <strong>{tx.newStock}</strong>
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', maxWidth: '240px' }}>
                        <div style={{ color: 'var(--color-vanilla-cream)', fontSize: '0.85rem' }}>{tx.reason || '—'}</div>
                        {tx.referenceId && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-accent-gold)', fontFamily: 'monospace' }}>
                            Ref: {tx.referenceId}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '0.85rem 1.25rem', color: 'var(--color-muted-lavender)', fontSize: '0.82rem' }}>
                        {tx.createdBy || 'system'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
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
            <span>Showing page {page + 1} of {totalPages} ({totalTransactions} total entries)</span>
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

      {/* Stock In / Stock Out Modal */}
      {modalMode && (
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
            maxWidth: '540px',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-hover)',
          }}>
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--color-vanilla-cream)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {modalMode === 'STOCK_IN' ? (
                  <>
                    <ArrowDownCircle size={20} color="var(--color-success)" />
                    <span>Stock-In Receiving</span>
                  </>
                ) : (
                  <>
                    <ArrowUpCircle size={20} color="var(--color-danger)" />
                    <span>Stock-Out Adjustment</span>
                  </>
                )}
              </h2>
              <button
                onClick={() => setModalMode(null)}
                style={{ background: 'none', border: 'none', color: 'var(--color-muted-lavender)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAdjustmentSubmit} style={{ padding: '1.5rem' }}>
              {modalError && (
                <div style={{
                  padding: '0.75rem 1rem',
                  backgroundColor: 'var(--color-danger-bg)',
                  border: '1px solid var(--color-danger)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--color-danger)',
                  fontSize: '0.85rem',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}>
                  <AlertTriangle size={16} />
                  <span>{modalError}</span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                {/* Select Product */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    Select Apparel Product *
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductChange(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sku})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Variant */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    Select Size & Color Variant *
                  </label>
                  {currentSelectedProduct?.variants?.length ? (
                    <select
                      value={selectedVariantId}
                      onChange={(e) => setSelectedVariantId(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.9rem',
                        backgroundColor: 'var(--color-dark-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.9rem',
                      }}
                    >
                      {currentSelectedProduct.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                          Size: {v.size} | Color: {v.color} | Current Stock: {v.stockQuantity} units
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-dark-indigo)', borderRadius: 'var(--radius-sm)', color: 'var(--color-muted-lavender)', fontSize: '0.85rem' }}>
                      No variants exist for this product. Please add variants first in Products management.
                    </div>
                  )}
                </div>

                {/* Current Stock Banner */}
                {currentSelectedVariant && (
                  <div style={{
                    padding: '0.75rem 1rem',
                    backgroundColor: 'rgba(52, 55, 84, 0.5)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.85rem',
                  }}>
                    <span style={{ color: 'var(--color-muted-lavender)' }}>Current Stock for Selected Variant:</span>
                    <strong style={{ color: currentSelectedVariant.stockQuantity > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                      {currentSelectedVariant.stockQuantity} units
                    </strong>
                  </div>
                )}

                {/* Quantity */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    {modalMode === 'STOCK_IN' ? 'Quantity Received *' : 'Quantity to Remove *'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={modalMode === 'STOCK_OUT' && currentSelectedVariant ? currentSelectedVariant.stockQuantity : undefined}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                      fontWeight: '700',
                    }}
                  />
                </div>

                {/* Reason / Reference */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    Reason / Explanation *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={modalMode === 'STOCK_IN' ? 'e.g. Restocked batch from factory supplier' : 'e.g. Damaged package during inspection'}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    Supplier PO / Reference ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. PO-2026-0045"
                    value={referenceId}
                    onChange={(e) => setReferenceId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="btn btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={modalMode === 'STOCK_IN' ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={modalMode === 'STOCK_OUT' ? { backgroundColor: 'var(--color-danger)', color: '#FFF', borderColor: 'var(--color-danger)' } : {}}
                  disabled={submitting || !selectedVariantId}
                >
                  {submitting ? 'Updating Inventory...' : modalMode === 'STOCK_IN' ? 'Confirm Stock-In' : 'Confirm Stock-Out'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

