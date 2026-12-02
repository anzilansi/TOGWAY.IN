import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { productService } from '../../services/productService';
import { uploadImage } from '../../services/api';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  AlertCircle,
  Search,
  Eye,
  Upload,
  Image as ImageIcon,
  RefreshCw,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const PRESET_CATEGORY_IMAGES = [
  { label: 'Shirts', url: './images/minimal_shirt.jpg' },
  { label: 'Pants', url: './images/relaxed_trousers.jpg' },
  { label: 'Hoodies', url: './images/streetwear_hoodie.jpg' },
  { label: '5-Sleeve', url: './images/oversized_tshirt.jpg' },
  { label: 'Full Sleeve', url: './images/unisex_jacket.jpg' },
  { label: 'Accessories', url: './images/hero_banner.jpg' },
];

export const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [statusNotification, setStatusNotification] = useState(null);

  const initialFormState = {
    name: '',
    slug: '',
    description: '',
    imageUrl: './images/minimal_shirt.jpg',
    displayOrder: 1,
    isActive: true,
  };

  const [formData, setFormData] = useState(initialFormState);

  const showNotice = (msg) => {
    setStatusNotification(msg);
    setTimeout(() => setStatusNotification(null), 3500);
  };

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await productService.getAllCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to load categories', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      ...initialFormState,
      displayOrder: categories.length + 1,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      imageUrl: cat.imageUrl || './images/minimal_shirt.jpg',
      displayOrder: cat.displayOrder ?? 1,
      isActive: cat.isActive !== undefined ? cat.isActive : true,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleNameChange = (name) => {
    setFormData((prev) => {
      const slugAuto = (!editingCategory || !prev.slug)
        ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
        : prev.slug;
      return { ...prev, name, slug: slugAuto };
    });
  };

  // Image Upload Handler (Supports device upload with instant preview)
  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFormError(null);
    try {
      const url = await uploadImage(file);
      setFormData((prev) => ({ ...prev, imageUrl: url }));
      showNotice('Image uploaded successfully!');
    } catch (err) {
      setFormError('Image upload failed: ' + err.message);
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleToggleActive = async (cat) => {
    const updatedStatus = !cat.isActive;
    try {
      await productService.updateCategory(cat.id, { ...cat, isActive: updatedStatus });
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, isActive: updatedStatus } : c))
      );
      showNotice(`Category "${cat.name}" is now ${updatedStatus ? 'Active' : 'Hidden'}.`);
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        slug: formData.slug.trim() || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        displayOrder: Number(formData.displayOrder) || 1,
        imageUrl: formData.imageUrl || './images/minimal_shirt.jpg',
      };

      if (editingCategory) {
        await productService.updateCategory(editingCategory.id, payload);
        showNotice(`Category "${payload.name}" updated successfully.`);
      } else {
        await productService.createCategory(payload);
        showNotice(`Category "${payload.name}" created successfully.`);
      }

      setIsModalOpen(false);
      await loadCategories();
    } catch (err) {
      setFormError(err.message || 'Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"? It will be removed from the "Shop by Category" storefront.`)) {
      return;
    }

    try {
      await productService.deleteCategory(id);
      showNotice(`Category "${name}" deleted.`);
      await loadCategories();
    } catch (e) {
      alert(`Could not delete category: ${e.message}`);
    }
  };

  const filteredCategories = categories.filter((c) =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.slug || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      {/* Toast Notification */}
      {statusNotification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          backgroundColor: '#10B981',
          color: '#FFFFFF',
          padding: '0.85rem 1.4rem',
          borderRadius: '8px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          fontWeight: '700',
          fontSize: '0.9rem',
          animation: 'fadeIn 0.25s ease',
        }}>
          <Check size={18} />
          <span>{statusNotification}</span>
        </div>
      )}

      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem', color: 'var(--color-vanilla-cream)' }}>
            Category Management
          </h1>
          <p style={{ color: 'var(--color-muted-lavender)' }}>
            Manage the "Shop by Category" showcase, circular story icons, collections, and store navigation.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Plus size={18} />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Overview Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <div style={{
          backgroundColor: 'var(--color-midnight-indigo)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-sm)',
          padding: '1.25rem',
        }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
            Total Categories
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--color-vanilla-cream)', marginTop: '4px' }}>
            {categories.length}
          </div>
        </div>

        <div style={{
          backgroundColor: 'var(--color-midnight-indigo)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-sm)',
          padding: '1.25rem',
        }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-success)', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
            Active on Storefront
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--color-vanilla-cream)', marginTop: '4px' }}>
            {categories.filter((c) => c.isActive !== false).length}
          </div>
        </div>

        <div style={{
          backgroundColor: 'var(--color-midnight-indigo)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-sm)',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-accent-gold)', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
              Storefront Preview
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-muted-lavender)', marginTop: '4px' }}>
              Shop by Category Circles
            </div>
          </div>
          <Link
            to="/#shop-by-category"
            target="_blank"
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: '6px',
              backgroundColor: 'var(--color-soft-indigo)',
              color: 'var(--color-vanilla-cream)',
              textDecoration: 'none',
              fontSize: '0.78rem',
              fontWeight: '700',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <span>View Live</span>
            <ExternalLink size={13} />
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{
        backgroundColor: 'var(--color-midnight-indigo)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-light)',
        padding: '0.85rem 1rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        maxWidth: '420px',
      }}>
        <Search size={18} color="var(--color-muted-lavender)" />
        <input
          type="text"
          placeholder="Search categories by name or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            color: 'var(--color-vanilla-cream)',
            width: '100%',
            fontSize: '0.9rem',
          }}
        />
        {search && (
          <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: 'var(--color-muted-lavender)', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        )}
      </div>

      {/* Categories Table with Circular Storefront Previews */}
      <div style={{
        backgroundColor: 'var(--color-midnight-indigo)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
        overflowX: 'auto',
      }}>
        {loading ? (
          <div style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center' }}>
            <Layers size={42} color="var(--color-muted-lavender)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p style={{ color: 'var(--color-vanilla-cream)', fontWeight: '600', marginBottom: '0.5rem' }}>No categories found</p>
            <p style={{ color: 'var(--color-muted-lavender)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              Create your first product category to organize your apparel.
            </p>
            <button onClick={openCreateModal} className="btn btn-secondary">
              Create Category
            </button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-soft-indigo)', borderBottom: '1px solid var(--border-light)', color: 'var(--color-muted-lavender)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '1rem 1.25rem' }}>Storefront Bubble Icon</th>
                <th style={{ padding: '1rem 1.25rem' }}>Category Name</th>
                <th style={{ padding: '1rem 1.25rem' }}>Slug (URL)</th>
                <th style={{ padding: '1rem 1.25rem' }}>Display Order</th>
                <th style={{ padding: '1rem 1.25rem' }}>Status</th>
                <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((c) => (
                <tr
                  key={c.id}
                  style={{
                    borderBottom: '1px solid var(--border-light)',
                    transition: 'background-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(52, 55, 84, 0.4)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  {/* Category Circular Bubble Preview */}
                  <td style={{ padding: '0.85rem 1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: '2px solid #FFFFFF',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
                        backgroundColor: '#FFFFFF',
                        flexShrink: 0,
                      }}>
                        <img
                          src={c.imageUrl || './images/minimal_shirt.jpg'}
                          alt={c.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = './images/minimal_shirt.jpg'; }}
                        />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)' }}>
                        Circular Bubble
                      </span>
                    </div>
                  </td>

                  {/* Name & Description */}
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <div style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)', fontSize: '0.98rem' }}>
                      {c.name}
                    </div>
                    {c.description ? (
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)', maxWidth: '320px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '2px' }}>
                        {c.description}
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontStyle: 'italic', marginTop: '2px' }}>
                        No description provided
                      </div>
                    )}
                  </td>

                  {/* Slug */}
                  <td style={{ padding: '1rem 1.25rem', color: 'var(--color-muted-lavender)', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                    /shop?category={c.slug}
                  </td>

                  {/* Display Order */}
                  <td style={{ padding: '1rem 1.25rem', color: 'var(--color-vanilla-cream)', fontWeight: '700' }}>
                    #{c.displayOrder ?? 1}
                  </td>

                  {/* Active Toggle Status */}
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <button
                      onClick={() => handleToggleActive(c)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.3rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        backgroundColor: c.isActive !== false ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: c.isActive !== false ? '#10B981' : '#EF4444',
                        border: `1px solid ${c.isActive !== false ? '#10B981' : '#EF4444'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      title="Click to toggle active status"
                    >
                      {c.isActive !== false ? <Check size={12} /> : <X size={12} />}
                      <span>{c.isActive !== false ? 'Active' : 'Inactive'}</span>
                    </button>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => openEditModal(c)}
                        style={{
                          padding: '0.5rem 0.8rem',
                          backgroundColor: 'var(--color-soft-indigo)',
                          border: '1px solid var(--border-light)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--color-vanilla-cream)',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.8rem',
                          fontWeight: '600',
                        }}
                        title="Edit Category & Photo"
                      >
                        <Edit2 size={14} />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => handleDelete(c.id, c.name)}
                        style={{
                          padding: '0.5rem',
                          backgroundColor: 'rgba(239, 68, 68, 0.12)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--color-danger)',
                          cursor: 'pointer',
                        }}
                        title="Delete Category"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Modal with Rich Image Upload & Preset Picker */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(10, 12, 24, 0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
          overflowY: 'auto',
        }}>
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            width: '100%',
            maxWidth: '560px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          }}>
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'sticky',
              top: 0,
              backgroundColor: 'var(--color-midnight-indigo)',
              zIndex: 10,
            }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', color: 'var(--color-vanilla-cream)', fontWeight: '800' }}>
                  {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Add New Category'}
                </h2>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                  Updates the circular bubbles in the "Shop by Category" storefront section.
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--color-muted-lavender)', cursor: 'pointer' }}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
              {formError && (
                <div style={{
                  padding: '0.85rem 1rem',
                  backgroundColor: 'var(--color-danger-bg)',
                  border: '1px solid var(--color-danger)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--color-danger)',
                  fontSize: '0.88rem',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}>
                  <AlertCircle size={18} />
                  <span>{formError}</span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* 1. Category Profile Photo Section */}
                <div style={{
                  backgroundColor: 'var(--color-dark-indigo)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1.25rem',
                }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: 'var(--color-vanilla-cream)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Category Profile Photo (Circular Story Bubble)
                  </label>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1rem' }}>
                    {/* Live Circular Storefront Preview */}
                    <div style={{
                      width: '84px',
                      height: '84px',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      border: '3px solid #FFFFFF',
                      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
                      backgroundColor: '#FFFFFF',
                      flexShrink: 0,
                    }}>
                      <img
                        src={formData.imageUrl || './images/minimal_shirt.jpg'}
                        alt="Preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.currentTarget.src = './images/minimal_shirt.jpg'; }}
                      />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-vanilla-cream)', fontWeight: '700', marginBottom: '0.4rem' }}>
                        Live Storefront Preview
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', marginBottom: '0.75rem', lineHeight: '1.4' }}>
                        This photo is displayed in the circular "Shop by Category" stories on the homepage.
                      </div>

                      {/* File Upload Button */}
                      <label style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.5rem 0.9rem',
                        backgroundColor: 'var(--color-midnight-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        cursor: uploadingImage ? 'wait' : 'pointer',
                        transition: 'all 0.2s',
                      }}>
                        <Upload size={14} />
                        <span>{uploadingImage ? 'Processing...' : 'Upload from Device'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileUpload}
                          disabled={uploadingImage}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Quick Preset Library Picker */}
                  <div style={{ marginTop: '0.85rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', fontWeight: '700', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                      Or Pick From Store Apparel Library:
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {PRESET_CATEGORY_IMAGES.map((preset) => {
                        const isSelected = formData.imageUrl === preset.url;
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              padding: '0.35rem 0.65rem',
                              borderRadius: '6px',
                              backgroundColor: isSelected ? 'var(--color-vanilla-cream)' : 'var(--color-midnight-indigo)',
                              color: isSelected ? 'var(--color-dark-indigo)' : 'var(--color-muted-lavender)',
                              border: isSelected ? '1.5px solid var(--color-vanilla-cream)' : '1px solid var(--border-light)',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            <img src={preset.url} alt={preset.label} style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }} />
                            <span>{preset.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom URL Input */}
                  <div style={{ marginTop: '0.85rem' }}>
                    <input
                      type="text"
                      placeholder="Or enter custom image URL: e.g. ./images/minimal_shirt.jpg"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: 'var(--color-midnight-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.82rem',
                      }}
                    />
                  </div>
                </div>

                {/* 2. Category Name */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    Category Name * (e.g. Shirts, Pants, Hoodies, 5-Sleeve)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Shirts"
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                      fontWeight: '600',
                    }}
                  />
                </div>

                {/* 3. Slug (URL Filter Key) */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    Slug (URL Parameter Key)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. shirts"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                      fontFamily: 'monospace',
                    }}
                  />
                </div>

                {/* 4. Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                    Description (Shown on Shop banner and category filters)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief description of this clothing category..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.9rem',
                      resize: 'vertical',
                    }}
                  />
                </div>

                {/* 5. Display Order & Active Status */}
                <div className="admin-two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                      Display Order #
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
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
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                      Visibility Status
                    </label>
                    <select
                      value={formData.isActive ? 'true' : 'false'}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'true' })}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.9rem',
                        backgroundColor: 'var(--color-dark-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                      }}
                    >
                      <option value="true">Active (Visible)</option>
                      <option value="false">Inactive (Hidden)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div style={{
                marginTop: '1.75rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.75rem',
              }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  {submitting ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCategoriesPage;
