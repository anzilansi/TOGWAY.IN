import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { discountService } from '../../services/discountService';
import {
  Tag,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Percent,
  DollarSign,
  X,
  Check,
  Calendar,
} from 'lucide-react';

export const AdminDiscountsPage = () => {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: '',
    minimumPurchase: '',
    maxDiscountAmount: '',
    expiresAt: '',
    usageLimit: '',
    isActive: true,
  });

  const loadDiscounts = async () => {
    setLoading(true);
    try {
      const data = await discountService.getAllDiscounts();
      setDiscounts(data || []);
    } catch (e) {
      console.error('Failed to load discounts', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiscounts();
  }, []);

  const openCreateModal = () => {
    setEditingDiscount(null);
    setFormData({
      code: '',
      description: '',
      discountType: 'PERCENTAGE',
      discountValue: '',
      minimumPurchase: '0',
      maxDiscountAmount: '',
      expiresAt: '',
      usageLimit: '',
      isActive: true,
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (d) => {
    setEditingDiscount(d);
    setFormData({
      code: d.code,
      description: d.description || '',
      discountType: d.discountType || 'PERCENTAGE',
      discountValue: d.discountValue || '',
      minimumPurchase: d.minimumPurchase || '0',
      maxDiscountAmount: d.maxDiscountAmount || '',
      expiresAt: d.expiresAt ? d.expiresAt.substring(0, 16) : '',
      usageLimit: d.usageLimit || '',
      isActive: d.isActive !== false,
    });
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    const payload = {
      code: formData.code.trim().toUpperCase(),
      description: formData.description.trim(),
      discountType: formData.discountType,
      discountValue: parseFloat(formData.discountValue),
      minimumPurchase: formData.minimumPurchase ? parseFloat(formData.minimumPurchase) : 0,
      maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
      expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : null,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit, 10) : null,
      isActive: formData.isActive,
    };

    try {
      if (editingDiscount) {
        await discountService.updateDiscount(editingDiscount.id, payload);
        setSuccessMsg(`Coupon ${payload.code} updated successfully!`);
      } else {
        await discountService.createDiscount(payload);
        setSuccessMsg(`Coupon ${payload.code} created successfully!`);
      }
      setIsModalOpen(false);
      await loadDiscounts();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await discountService.toggleDiscountActive(id);
      await loadDiscounts();
    } catch (err) {
      alert('Failed to toggle status: ' + err.message);
    }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Are you sure you want to permanently delete coupon "${code}"?`)) return;
    try {
      await discountService.deleteDiscount(id);
      setSuccessMsg(`Coupon "${code}" deleted.`);
      await loadDiscounts();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      alert('Failed to delete coupon: ' + err.message);
    }
  };

  const filteredDiscounts = discounts.filter((d) => {
    const matchesSearch =
      d.code.toLowerCase().includes(search.toLowerCase()) ||
      (d.description && d.description.toLowerCase().includes(search.toLowerCase()));

    if (statusFilter === 'ACTIVE') return matchesSearch && d.isActive;
    if (statusFilter === 'INACTIVE') return matchesSearch && !d.isActive;
    return matchesSearch;
  });

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem', color: 'var(--color-vanilla-cream)' }}>
            Discounts & Promotional Offers
          </h1>
          <p style={{ color: 'var(--color-muted-lavender)' }}>
            Manage discount coupon codes, flash percentage sales, cart minimums, and special checkout promotions.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="btn btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.4rem' }}
        >
          <Plus size={18} />
          <span>Create Coupon Code</span>
        </button>
      </div>

      {successMsg && (
        <div style={{
          padding: '0.9rem 1.25rem',
          backgroundColor: 'var(--color-success-bg)',
          border: '1px solid var(--color-success)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--color-success)',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          marginBottom: '1.5rem',
        }}>
          <CheckCircle size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '380px' }}>
          <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted-lavender)' }} />
          <input
            type="text"
            placeholder="Search coupon code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 1rem 0.65rem 2.6rem',
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-vanilla-cream)',
              fontSize: '0.85rem',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['ALL', 'ACTIVE', 'INACTIVE'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.8rem',
                fontWeight: '700',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: statusFilter === status ? 'var(--color-accent-gold)' : 'var(--color-midnight-indigo)',
                color: statusFilter === status ? 'var(--color-dark-indigo)' : 'var(--color-muted-lavender)',
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{
        backgroundColor: 'var(--color-midnight-indigo)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
      }}>
        {loading ? (
          <div style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
            Loading discount coupons...
          </div>
        ) : filteredDiscounts.length === 0 ? (
          <div style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
            <Tag size={36} style={{ opacity: 0.4, marginBottom: '0.6rem' }} />
            <div>No discount coupons found. Click "Create Coupon Code" above to add one.</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--color-muted-lavender)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Coupon Code</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Discount Offer</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Min Purchase</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Expires</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Status</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDiscounts.map((d) => (
                  <tr key={d.id} style={{ borderBottom: '1px solid rgba(238, 235, 218, 0.05)' }}>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--color-dark-indigo)', padding: '0.3rem 0.65rem', borderRadius: '4px', border: '1px dashed var(--color-accent-gold)' }}>
                        <Tag size={13} color="var(--color-accent-gold)" />
                        <span style={{ fontFamily: 'monospace', fontWeight: '800', color: 'var(--color-accent-gold)', letterSpacing: '0.08em' }}>
                          {d.code}
                        </span>
                      </div>
                      {d.description && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', marginTop: '0.35rem' }}>
                          {d.description}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '1rem 1.25rem' }}>
                      <span style={{ fontWeight: '800', color: 'var(--color-vanilla-cream)' }}>
                        {d.discountType === 'PERCENTAGE' ? `${d.discountValue}% OFF` : `₹${d.discountValue} FLAT OFF`}
                      </span>
                      {d.maxDiscountAmount && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)' }}>
                          Max cap: ₹{d.maxDiscountAmount}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: 'var(--color-vanilla-cream)' }}>
                      {Number(d.minimumPurchase) > 0 ? `₹${d.minimumPurchase}` : 'No minimum'}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: 'var(--color-muted-lavender)', fontSize: '0.8rem' }}>
                      {d.expiresAt ? new Date(d.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Never'}
                    </td>

                    <td style={{ padding: '1rem 1.25rem' }}>
                      <button
                        onClick={() => handleToggle(d.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '12px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          backgroundColor: d.isActive ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                          color: d.isActive ? 'var(--color-success)' : 'var(--color-danger)',
                        }}
                      >
                        {d.isActive ? <Check size={12} /> : <X size={12} />}
                        <span>{d.isActive ? 'Active' : 'Disabled'}</span>
                      </button>
                    </td>

                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => openEditModal(d)}
                          style={{
                            padding: '0.45rem',
                            backgroundColor: 'rgba(238, 235, 218, 0.08)',
                            border: 'none',
                            borderRadius: '4px',
                            color: 'var(--color-vanilla-cream)',
                            cursor: 'pointer',
                          }}
                          title="Edit Coupon"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(d.id, d.code)}
                          style={{
                            padding: '0.45rem',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            border: 'none',
                            borderRadius: '4px',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                          }}
                          title="Delete Coupon"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem',
        }}>
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            width: '100%',
            maxWidth: '540px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Tag size={20} color="var(--color-accent-gold)" />
                <h2 style={{ fontSize: '1.3rem', color: 'var(--color-vanilla-cream)', margin: 0 }}>
                  {editingDiscount ? 'Edit Discount Coupon' : 'Create Discount Coupon'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--color-muted-lavender)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {errorMsg && (
              <div style={{
                padding: '0.85rem 1rem',
                backgroundColor: 'var(--color-danger-bg)',
                color: 'var(--color-danger)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.25rem',
                fontSize: '0.85rem',
              }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                  Coupon Code * (e.g. TOGWAY10)
                </label>
                <input
                  type="text"
                  name="code"
                  required
                  placeholder="e.g. TOGWAY10"
                  value={formData.code}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'var(--color-dark-indigo)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--color-accent-gold)',
                    fontFamily: 'monospace',
                    fontWeight: '800',
                    fontSize: '0.95rem',
                    textTransform: 'uppercase',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                  Description / Customer Headline
                </label>
                <input
                  type="text"
                  name="description"
                  placeholder="e.g. 10% off on all streetwear orders above ₹1,499"
                  value={formData.description}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'var(--color-dark-indigo)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--color-vanilla-cream)',
                    fontSize: '0.9rem',
                  }}
                />
              </div>

              <div className="admin-two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Discount Type *
                  </label>
                  <select
                    name="discountType"
                    value={formData.discountType}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Discount Value * ({formData.discountType === 'PERCENTAGE' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="discountValue"
                    required
                    placeholder={formData.discountType === 'PERCENTAGE' ? 'e.g. 10' : 'e.g. 300'}
                    value={formData.discountValue}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>
              </div>

              <div className="admin-two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Min Purchase (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="minimumPurchase"
                    placeholder="e.g. 1499"
                    value={formData.minimumPurchase}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="maxDiscountAmount"
                    placeholder="Optional cap (e.g. 500)"
                    value={formData.maxDiscountAmount}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>
              </div>

              <div className="admin-two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Expiration Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    name="expiresAt"
                    value={formData.expiresAt}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Usage Limit (Count)
                  </label>
                  <input
                    type="number"
                    name="usageLimit"
                    placeholder="e.g. 100 uses"
                    value={formData.usageLimit}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', paddingTop: '0.5rem' }}>
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="isActive" style={{ fontSize: '0.88rem', color: 'var(--color-vanilla-cream)', cursor: 'pointer' }}>
                  Enable this coupon code immediately for customers
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ padding: '0.75rem 1.4rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ padding: '0.75rem 1.8rem' }}
                >
                  {submitting ? 'Saving...' : editingDiscount ? 'Update Coupon' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

