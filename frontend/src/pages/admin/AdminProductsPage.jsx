import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { productService } from '../../services/productService';
import { uploadImage } from '../../services/api';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  Package,
  Layers,
  AlertCircle,
  ExternalLink,
  Upload,
  Image as ImageIcon,
  Star,
  Sparkles,
  RefreshCw,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const STORE_CATEGORIES = [
  { id: 1, name: 'SHIRTS', slug: 'shirts' },
  { id: 2, name: 'PANTS', slug: 'pants' },
  { id: 3, name: 'HOODIES', slug: 'hoodies' },
  { id: 4, name: '5-SLEEVE', slug: 'five-sleeve' },
  { id: 5, name: 'FULL SLEEVE', slug: 'full-sleeve' },
  { id: 6, name: 'TRACK PANTS', slug: 'track-pants' },
  { id: 7, name: 'ACCESSORIES', slug: 'accessories' },
];

const PRESET_STORE_PHOTOS = [
  { label: 'Oversized Tee', url: './images/oversized_tshirt.jpg' },
  { label: 'Minimal Shirt', url: './images/minimal_shirt.jpg' },
  { label: 'Relaxed Trousers', url: './images/relaxed_trousers.jpg' },
  { label: 'Streetwear Hoodie', url: './images/streetwear_hoodie.jpg' },
  { label: 'Unisex Jacket', url: './images/unisex_jacket.jpg' },
  { label: 'Hero Drop Banner', url: './images/hero_banner.jpg' },
];

export const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(0);
  const [toastMessage, setToastMessage] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    regularPrice: '',
    salePrice: '',
    categoryId: '',
    description: '',
    images: ['./images/oversized_tshirt.jpg'],
    imageUrlInput: '',
    inStock: true,
    isFeatured: false,
    isNewArrival: false,
    isActive: true,
    colorOptions: [
      { color: 'Vanilla Cream', colorHex: '#EEEBDA', imageUrl: './images/oversized_tshirt.jpg' },
    ],
    variants: [
      { size: 'M', color: 'Vanilla Cream', colorHex: '#EEEBDA', stockQuantity: 15, lowStockThreshold: 5 },
      { size: 'L', color: 'Vanilla Cream', colorHex: '#EEEBDA', stockQuantity: 10, lowStockThreshold: 5 },
    ],
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        productService.getAdminProducts({
          keyword: search || undefined,
          categoryId: categoryFilter || undefined,
          page,
          size: 50,
        }),
        productService.getAllCategories(),
      ]);
      setProducts(prodRes.content || []);
      const resolvedCategories = STORE_CATEGORIES.map((sc) => {
        const backendMatch = (catRes || []).find(
          (c) =>
            c.slug === sc.slug
            || (c.name || '').toUpperCase() === sc.name
            || String(c.id) === String(sc.id)
        );
        return backendMatch ? { ...backendMatch, name: sc.name, slug: sc.slug } : sc;
      });
      setCategories(resolvedCategories);
    } catch (e) {
      console.error('Failed to load admin products', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, categoryFilter, page]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      sku: `TGW-${Math.floor(100 + Math.random() * 900)}`,
      regularPrice: '',
      salePrice: '',
      categoryId: '',
      description: '',
      images: ['./images/oversized_tshirt.jpg'],
      imageUrlInput: '',
      inStock: true,
      isFeatured: true,
      isNewArrival: true,
      isActive: true,
      colorOptions: [
        { color: 'Vanilla Cream', colorHex: '#EEEBDA', imageUrl: './images/oversized_tshirt.jpg' },
      ],
      variants: [
        { size: 'M', color: 'Vanilla Cream', colorHex: '#EEEBDA', stockQuantity: 15, lowStockThreshold: 5 },
        { size: 'L', color: 'Vanilla Cream', colorHex: '#EEEBDA', stockQuantity: 10, lowStockThreshold: 5 },
      ],
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    const totalVariantStock = p.variants?.reduce((sum, v) => sum + (v.stockQuantity || 0), 0) || 0;
    const isCurrentlyInStock = p.inStock !== false && (p.totalStock !== undefined ? p.totalStock > 0 : totalVariantStock > 0);
    const productImages = (p.images && p.images.length > 0) ? p.images : ['./images/oversized_tshirt.jpg'];

    let derivedColors = [];
    if (Array.isArray(p.colorOptions) && p.colorOptions.length > 0) {
      derivedColors = p.colorOptions.slice(0, 10).map((c, idx) => ({
        color: c.color || '',
        colorHex: c.colorHex || '#282B4A',
        imageUrl: c.imageUrl || productImages[idx] || productImages[0],
      }));
    } else if (Array.isArray(p.variants) && p.variants.length > 0) {
      const seen = new Map();
      p.variants.forEach((v) => {
        if (v.color && !seen.has(v.color) && seen.size < 10) {
          const idx = seen.size;
          seen.set(v.color, {
            color: v.color,
            colorHex: v.colorHex || '#282B4A',
            imageUrl: v.imageUrl || productImages[idx] || productImages[0],
          });
        }
      });
      derivedColors = Array.from(seen.values());
    }

    setFormData({
      name: p.name,
      sku: p.sku,
      regularPrice: p.regularPrice,
      salePrice: p.salePrice || '',
      categoryId: p.categoryId || (categories.length > 0 ? categories[0].id : ''),
      description: p.description || '',
      images: productImages,
      imageUrlInput: '',
      inStock: isCurrentlyInStock,
      isFeatured: !!p.isFeatured,
      isNewArrival: !!p.isNewArrival,
      isActive: p.isActive !== false,
      colorOptions: derivedColors,
      variants: p.variants?.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        colorHex: v.colorHex || '#282B4A',
        imageUrl: v.imageUrl || '',
        stockQuantity: v.stockQuantity,
        lowStockThreshold: v.lowStockThreshold || 5,
      })) || [],
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  // Quick 1-Click Inventory Status Toggle (In Stock / Out of Stock)
  const handleToggleStock = async (productId, currentInStock) => {
    const newStatus = !currentInStock;
    try {
      await productService.toggleProductStock(productId, newStatus);
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === productId) {
            const currentTotal = p.totalStock !== undefined ? p.totalStock : (
              p.variants?.reduce((s, v) => s + (v.stockQuantity || 0), 0) || 0
            );
            return {
              ...p,
              inStock: newStatus,
              totalStock: newStatus ? (currentTotal > 0 ? currentTotal : 20) : 0,
            };
          }
          return p;
        })
      );
      showToast(newStatus ? 'Product marked as IN STOCK' : 'Product marked as OUT OF STOCK');
    } catch (err) {
      console.error('Failed to toggle stock status:', err);
      alert('Failed to update stock status: ' + (err.message || 'Error'));
    }
  };

  // Multi-file upload for adding multiple photos at once
  const handleMultipleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImage(true);
    setFormError(null);
    try {
      const urls = await Promise.all(files.map((f) => uploadImage(f)));
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...urls],
      }));
      showToast(`Uploaded ${files.length} photo${files.length > 1 ? 's' : ''} successfully`);
    } catch (err) {
      setFormError('Image upload failed: ' + err.message);
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  // Replace a specific image at index with a new uploaded file
  const handleReplaceImage = async (index, file) => {
    if (!file) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const newUrl = await uploadImage(file);
      setFormData((prev) => {
        const updated = [...prev.images];
        updated[index] = newUrl;
        return { ...prev, images: updated };
      });
      showToast('Photo replaced successfully');
    } catch (err) {
      setFormError('Failed to replace photo: ' + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  // Add preset store photo
  const handleAddPresetImage = (url) => {
    if (!formData.images.includes(url)) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, url],
      }));
      showToast('Added photo from collection presets');
    }
  };

  const handleAddImageUrl = () => {
    const url = formData.imageUrlInput.trim();
    if (url) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, url],
        imageUrlInput: '',
      }));
      showToast('Added photo URL to gallery');
    }
  };

  const handleRemoveImage = (index) => {
    if (formData.images.length <= 1) {
      setFormError('Each product must keep at least 1 photo.');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSetPrimaryImage = (index) => {
    setFormData((prev) => {
      const target = prev.images[index];
      const rest = prev.images.filter((_, i) => i !== index);
      return {
        ...prev,
        images: [target, ...rest],
      };
    });
    showToast('Cover photo updated');
  };

  const addColorOption = () => {
    setFormData((prev) => {
      const current = prev.colorOptions || [];
      if (current.length >= 10) return prev;
      const defaultImg = prev.images[current.length] || prev.images[0] || './images/oversized_tshirt.jpg';
      return {
        ...prev,
        colorOptions: [
          ...current,
          { color: '', colorHex: '#282B4A', imageUrl: defaultImg },
        ],
      };
    });
  };

  const removeColorOption = (index) => {
    setFormData((prev) => ({
      ...prev,
      colorOptions: (prev.colorOptions || []).filter((_, i) => i !== index),
    }));
  };

  const handleColorOptionChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...(prev.colorOptions || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, colorOptions: updated };
    });
  };

  const handleColorOptionImageUpload = async (index, file) => {
    if (!file) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const url = await uploadImage(file);
      setFormData((prev) => {
        const updatedColors = [...(prev.colorOptions || [])];
        updatedColors[index] = { ...updatedColors[index], imageUrl: url };
        const updatedImages = prev.images.includes(url) ? prev.images : [...prev.images, url];
        return { ...prev, colorOptions: updatedColors, images: updatedImages };
      });
      showToast('Color variant photo uploaded');
    } catch (err) {
      setFormError('Failed to upload color photo: ' + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const addVariantRow = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { size: 'XL', color: 'Vanilla Cream', colorHex: '#EEEBDA', stockQuantity: 5, lowStockThreshold: 4 },
      ],
    }));
  };

  const removeVariantRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.variants];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, variants: updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    if (!formData.categoryId) {
      setFormError('Please select a category (SHIRTS, PANTS, HOODIES, 5-SLEEVE, FULL SLEEVE, TRACK PANTS, or ACCESSORIES).');
      setSubmitting(false);
      return;
    }

    if (formData.images.length === 0) {
      setFormError('Please add at least one product photo.');
      setSubmitting(false);
      return;
    }

    try {
      const selectedCat = categories.find((c) => String(c.id) === String(formData.categoryId));
      const cleanedColorOptions = (formData.colorOptions || [])
        .filter((c) => c && c.color && c.color.trim())
        .slice(0, 10)
        .map((c) => ({
          color: c.color.trim(),
          colorHex: c.colorHex || '#282B4A',
          imageUrl: c.imageUrl || formData.images[0] || './images/oversized_tshirt.jpg',
        }));

      const mergedImages = [...formData.images];
      cleanedColorOptions.forEach((c) => {
        if (c.imageUrl && !mergedImages.includes(c.imageUrl)) {
          mergedImages.push(c.imageUrl);
        }
      });

      const colorImageMap = new Map(cleanedColorOptions.map((c) => [c.color.toLowerCase(), c.imageUrl]));

      const payload = {
        name: formData.name,
        sku: formData.sku,
        regularPrice: Number(formData.regularPrice),
        salePrice: formData.salePrice ? Number(formData.salePrice) : null,
        categoryId: formData.categoryId ? Number(formData.categoryId) : null,
        categoryName: selectedCat?.name || '',
        categorySlug: selectedCat?.slug || '',
        description: formData.description,
        images: mergedImages,
        colorOptions: cleanedColorOptions,
        inStock: formData.inStock !== false,
        isFeatured: formData.isFeatured,
        isNewArrival: formData.isNewArrival,
        isActive: formData.isActive,
        variants: formData.variants.map((v) => ({
          id: v.id,
          size: v.size,
          color: v.color,
          colorHex: v.colorHex || '#282B4A',
          imageUrl: colorImageMap.get((v.color || '').trim().toLowerCase()) || v.imageUrl || '',
          stockQuantity: formData.inStock === false ? 0 : Number(v.stockQuantity || 0),
          lowStockThreshold: Number(v.lowStockThreshold || 5),
        })),
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
        showToast('Product updated successfully');
      } else {
        await productService.createProduct(payload);
        showToast('New product created successfully');
      }

      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This will remove it from the customer store.`)) {
      try {
        await productService.deleteProduct(id);
        loadData();
      } catch (err) {
        alert(err.message || 'Failed to delete product');
      }
    }
  };

  return (
    <AdminLayout>
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          backgroundColor: '#0F172A',
          border: '1.5px solid var(--color-accent-gold)',
          color: 'var(--color-vanilla-cream)',
          padding: '0.85rem 1.4rem',
          borderRadius: '8px',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          fontWeight: '700',
          fontSize: '0.9rem',
        }}>
          <CheckCircle2 size={18} color="var(--color-accent-gold)" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem', color: 'var(--color-vanilla-cream)' }}>Product & Stock Management</h1>
          <p style={{ color: 'var(--color-muted-lavender)' }}>
            Add new styles, upload apparel photos, set regular/discount prices, and manage live stock quantities per size and color.
          </p>
        </div>

        <button onClick={openAddModal} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
        backgroundColor: 'var(--color-midnight-indigo)',
        padding: '1rem 1.25rem',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-light)',
      }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted-lavender)' }} />
          <input
            type="text"
            placeholder="Search by product name, SKU, or keywords..."
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem 0.65rem 2.5rem',
              backgroundColor: 'var(--color-dark-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-vanilla-cream)',
              fontSize: '0.9rem',
            }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(0);
          }}
          style={{
            padding: '0.65rem 1rem',
            backgroundColor: 'var(--color-dark-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-vanilla-cream)',
            fontSize: '0.9rem',
            minWidth: '200px',
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Quick Category Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button
          type="button"
          onClick={() => { setCategoryFilter(''); setPage(0); }}
          style={{
            padding: '0.45rem 0.9rem',
            borderRadius: '999px',
            fontSize: '0.78rem',
            fontWeight: '700',
            cursor: 'pointer',
            border: '1px solid',
            borderColor: !categoryFilter ? 'var(--color-accent-gold)' : 'var(--border-light)',
            backgroundColor: !categoryFilter ? 'rgba(251, 191, 36, 0.16)' : 'var(--color-midnight-indigo)',
            color: !categoryFilter ? 'var(--color-accent-gold)' : 'var(--color-muted-lavender)',
          }}
        >
          ALL PRODUCTS
        </button>
        {categories.map((c) => {
          const isActive = String(categoryFilter) === String(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => { setCategoryFilter(String(c.id)); setPage(0); }}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: '700',
                cursor: 'pointer',
                border: '1px solid',
                borderColor: isActive ? 'var(--color-accent-gold)' : 'var(--border-light)',
                backgroundColor: isActive ? 'rgba(251, 191, 36, 0.16)' : 'var(--color-midnight-indigo)',
                color: isActive ? 'var(--color-accent-gold)' : 'var(--color-muted-lavender)',
              }}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Products Table */}
      <div className="admin-table-wrap" style={{
        backgroundColor: 'var(--color-midnight-indigo)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-light)',
        overflowX: 'auto',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--color-soft-indigo)', color: 'var(--color-muted-lavender)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '1rem 1.25rem' }}>Product</th>
              <th style={{ padding: '1rem 1.25rem' }}>SKU</th>
              <th style={{ padding: '1rem 1.25rem' }}>Category</th>
              <th style={{ padding: '1rem 1.25rem' }}>Price (INR)</th>
              <th style={{ padding: '1rem 1.25rem' }}>Total Stock</th>
              <th style={{ padding: '1rem 1.25rem' }}>Availability</th>
              <th style={{ padding: '1rem 1.25rem' }}>Visibility</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
                  Loading catalog products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
                  No products found. Click "Add New Product" to create your first style.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const totalStock = p.totalStock !== undefined ? p.totalStock : (
                  p.variants?.reduce((sum, v) => sum + (v.stockQuantity || 0), 0) || 0
                );
                const isSoldOut = totalStock <= 0;
                const isLowStock = totalStock > 0 && totalStock <= 5;
                const img = (p.images && p.images.length > 0) ? p.images[0] : '/images/oversized_tshirt.jpg';

                return (
                  <tr
                    key={p.id}
                    style={{ borderBottom: '1px solid var(--border-light)', transition: 'background-color 0.2s' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(52, 55, 84, 0.4)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <img
                          src={img}
                          alt={p.name}
                          style={{ width: '46px', height: '60px', borderRadius: '4px', objectFit: 'cover', backgroundColor: 'var(--color-soft-indigo)' }}
                        />
                        <div>
                          <div style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)' }}>{p.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', marginTop: '2px' }}>
                            {p.isFeatured && <span style={{ color: 'var(--color-accent-gold)', marginRight: '8px' }}>★ Featured</span>}
                            {p.isNewArrival && <span style={{ color: 'var(--color-success)', marginRight: '8px' }}>● New Drop</span>}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: 'var(--color-muted-lavender)', fontFamily: 'monospace' }}>
                      {p.sku}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', color: 'var(--color-vanilla-cream)' }}>
                      {p.categoryName || 'Uncategorized'}
                    </td>

                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)' }}>
                        ₹{Number(p.salePrice || p.regularPrice).toLocaleString('en-IN')}
                      </div>
                      {p.salePrice && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)', textDecoration: 'line-through' }}>
                          ₹{Number(p.regularPrice).toLocaleString('en-IN')}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', fontWeight: '800', color: isSoldOut ? 'var(--color-danger)' : 'var(--color-vanilla-cream)' }}>
                      {totalStock} units
                    </td>

                    {/* Live Stock Availability Interactive 1-Click Toggle */}
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <button
                        type="button"
                        onClick={() => handleToggleStock(p.id, p.inStock !== false && !isSoldOut)}
                        title="Click to toggle between In Stock and Out of Stock"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.35rem 0.85rem',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.76rem',
                          fontWeight: '800',
                          letterSpacing: '0.03em',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          border: '1.5px solid',
                          backgroundColor: (p.inStock !== false && !isSoldOut)
                            ? 'rgba(34, 197, 94, 0.16)'
                            : 'rgba(239, 68, 68, 0.16)',
                          borderColor: (p.inStock !== false && !isSoldOut)
                            ? 'var(--color-success)'
                            : 'var(--color-danger)',
                          color: (p.inStock !== false && !isSoldOut)
                            ? 'var(--color-success)'
                            : 'var(--color-danger)',
                        }}
                      >
                        {p.inStock !== false && !isSoldOut ? (
                          <>
                            <Check size={13} strokeWidth={3} />
                            <span>IN STOCK</span>
                          </>
                        ) : (
                          <>
                            <X size={13} strokeWidth={3} />
                            <span>OUT OF STOCK</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td style={{ padding: '1rem 1.25rem' }}>
                      {p.isActive ? (
                        <span style={{ color: 'var(--color-success)', fontSize: '0.82rem', fontWeight: '600' }}>Live</span>
                      ) : (
                        <span style={{ color: 'var(--color-muted-lavender)', fontSize: '0.82rem' }}>Hidden</span>
                      )}
                    </td>

                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => openEditModal(p)}
                          style={{
                            padding: '0.45rem',
                            backgroundColor: 'var(--color-soft-indigo)',
                            border: '1px solid var(--border-light)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--color-vanilla-cream)',
                            cursor: 'pointer',
                          }}
                          title="Edit Style, Photos & Stock"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.name)}
                          style={{
                            padding: '0.45rem',
                            backgroundColor: 'var(--color-soft-indigo)',
                            border: '1px solid var(--border-light)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                          }}
                          title="Delete Product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Product Create & Edit Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(10, 12, 24, 0.8)',
          backdropFilter: 'blur(6px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}>
          <div className="admin-modal-card" style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            width: '100%',
            maxWidth: '840px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <h2 style={{ fontSize: '1.3rem', color: 'var(--color-vanilla-cream)' }}>
                {editingProduct ? 'Edit Product & Stock' : 'Add New Clothing Product'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--color-muted-lavender)', cursor: 'pointer' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="admin-modal-body" style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {formError && (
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
                  <AlertCircle size={16} />
                  <span>{formError}</span>
                </div>
              )}

              {/* 1. Basic Information */}
              <div>
                <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)', marginBottom: '0.85rem' }}>
                  Basic Product Info
                </h3>
                <div className="admin-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Heavyweight Oversized Tee"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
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
                      SKU / Product ID *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. TGW-TEE-001"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: 'var(--color-dark-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.9rem',
                        fontFamily: 'monospace',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                      Category * (Required)
                    </label>
                    <select
                      required
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: 'var(--color-dark-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.9rem',
                      }}
                    >
                      <option value="">-- Select Mandatory Category --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Selectable Category Buttons */}
                <div style={{ marginTop: '0.85rem' }}>
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-muted-lavender)', marginBottom: '0.45rem' }}>
                    Quick Select Category:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {categories.map((c) => {
                      const isSelected = String(formData.categoryId) === String(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, categoryId: String(c.id) })}
                          style={{
                            padding: '0.4rem 0.85rem',
                            borderRadius: '6px',
                            fontSize: '0.76rem',
                            fontWeight: '800',
                            cursor: 'pointer',
                            border: '1.5px solid',
                            borderColor: isSelected ? 'var(--color-accent-gold)' : 'var(--border-light)',
                            backgroundColor: isSelected ? 'rgba(251, 191, 36, 0.18)' : 'var(--color-dark-indigo)',
                            color: isSelected ? 'var(--color-accent-gold)' : 'var(--color-vanilla-cream)',
                          }}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 2. Pricing & Live Inventory Availability */}
              <div>
                <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)', marginBottom: '0.85rem' }}>
                  Pricing & Inventory Status
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                      Regular Price (MRP) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 1299"
                      value={formData.regularPrice}
                      onChange={(e) => setFormData({ ...formData, regularPrice: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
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
                      Sale / Discounted Price (Optional)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 899"
                      value={formData.salePrice}
                      onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: 'var(--color-dark-indigo)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-vanilla-cream)',
                        fontSize: '0.9rem',
                      }}
                    />
                  </div>
                </div>

                {/* Inventory Status Selector Box */}
                <div style={{
                  padding: '1rem 1.25rem',
                  backgroundColor: 'var(--color-dark-indigo)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--color-vanilla-cream)' }}>
                      Stock Availability Status
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                      Toggle whether this product is immediately purchasable or displays "SOLD OUT" badge.
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, inStock: true })}
                      style={{
                        padding: '0.45rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.82rem',
                        fontWeight: '800',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        border: '1.5px solid',
                        borderColor: formData.inStock ? 'var(--color-success)' : 'var(--border-light)',
                        backgroundColor: formData.inStock ? 'rgba(34, 197, 94, 0.2)' : 'transparent',
                        color: formData.inStock ? 'var(--color-success)' : 'var(--color-muted-lavender)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <Check size={14} strokeWidth={3} /> IN STOCK
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, inStock: false })}
                      style={{
                        padding: '0.45rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.82rem',
                        fontWeight: '800',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        border: '1.5px solid',
                        borderColor: !formData.inStock ? 'var(--color-danger)' : 'var(--border-light)',
                        backgroundColor: !formData.inStock ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
                        color: !formData.inStock ? 'var(--color-danger)' : 'var(--color-muted-lavender)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <X size={14} strokeWidth={3} /> OUT OF STOCK
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. Description */}
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  Description & Fabric Specifications
                </label>
                <textarea
                  rows={3}
                  placeholder="Engineered from 260 GSM combed cotton..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    backgroundColor: 'var(--color-dark-indigo)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--color-vanilla-cream)',
                    fontSize: '0.9rem',
                    resize: 'vertical',
                  }}
                />
              </div>

              {/* 4. Product Photos & Enhanced Multi-Image Manager */}
              <div style={{
                backgroundColor: 'var(--color-dark-indigo)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                padding: '1.25rem',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)', marginBottom: '0.2rem' }}>
                      Product Photos & Gallery ({formData.images.length})
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                      Upload multiple images from your PC, replace any individual shot, or pick presets.
                    </span>
                  </div>

                  {/* Multi-File Upload Button */}
                  <label style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.55rem 1.1rem',
                    backgroundColor: 'var(--color-vanilla-cream)',
                    color: 'var(--color-dark-indigo)',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: '800',
                    fontSize: '0.82rem',
                    cursor: uploadingImage ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}>
                    <Upload size={15} />
                    <span>{uploadingImage ? 'Uploading Photos...' : '+ Upload Photos from PC'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleMultipleFileUpload}
                      disabled={uploadingImage}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                {/* Quick Add Presets Library */}
                <div style={{
                  backgroundColor: 'var(--color-midnight-indigo)',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '1rem',
                  border: '1px dashed var(--border-light)',
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', fontWeight: '700', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    Quick-Add Store Collection Photos:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {PRESET_STORE_PHOTOS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => handleAddPresetImage(preset.url)}
                        style={{
                          padding: '0.3rem 0.65rem',
                          backgroundColor: 'var(--color-dark-indigo)',
                          border: '1px solid var(--border-light)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--color-vanilla-cream)',
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        <Plus size={12} /> {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paste URL row */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <input
                    type="text"
                    placeholder="Or paste an image URL (e.g. ./images/oversized_tshirt.jpg)"
                    value={formData.imageUrlInput}
                    onChange={(e) => setFormData({ ...formData, imageUrlInput: e.target.value })}
                    style={{
                      flex: 1,
                      padding: '0.55rem 0.85rem',
                      backgroundColor: 'var(--color-midnight-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="btn btn-secondary"
                    style={{ padding: '0.55rem 1rem', fontSize: '0.82rem' }}
                  >
                    Add URL
                  </button>
                </div>

                {/* Thumbnail Previews & Management */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '1rem' }}>
                  {formData.images.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        height: '170px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        border: idx === 0 ? '2.5px solid var(--color-accent-gold)' : '1px solid var(--border-light)',
                        backgroundColor: 'var(--color-midnight-indigo)',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                        <img src={imgUrl} alt={`Thumbnail ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />

                        {idx === 0 && (
                          <span style={{
                            position: 'absolute',
                            top: '4px',
                            left: '4px',
                            backgroundColor: 'var(--color-accent-gold)',
                            color: '#1a180f',
                            fontSize: '0.65rem',
                            fontWeight: '900',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            letterSpacing: '0.04em',
                          }}>
                            COVER
                          </span>
                        )}
                      </div>

                      {/* Controls on Thumbnail */}
                      <div style={{
                        backgroundColor: 'var(--color-dark-indigo)',
                        padding: '4px 6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderTop: '1px solid var(--border-light)',
                        gap: '4px',
                      }}>
                        {/* Replace Button */}
                        <label
                          title="Replace this photo"
                          style={{
                            background: 'none',
                            color: 'var(--color-muted-lavender)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            fontSize: '0.7rem',
                            padding: '2px 4px',
                          }}
                        >
                          <RefreshCw size={12} style={{ marginRight: '2px' }} /> Replace
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleReplaceImage(idx, file);
                              e.target.value = '';
                            }}
                          />
                        </label>

                        {/* Set Main Button */}
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(idx)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--color-accent-gold)',
                              fontSize: '0.7rem',
                              cursor: 'pointer',
                              fontWeight: '700',
                            }}
                            title="Set as Main Cover Photo"
                          >
                            Main
                          </button>
                        )}

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                            padding: '2px 4px',
                          }}
                          title="Remove Photo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4B. 3-Color Variant Swatches & Matching Photos */}
              <div style={{
                backgroundColor: 'var(--color-dark-indigo)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                padding: '1.25rem',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)' }}>
                      Color Variants &amp; Matching Photos (Up to 10 Colors)
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                      Assign up to 10 color swatches and upload or map each color&apos;s matching shirt/apparel photo.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={addColorOption}
                    disabled={(formData.colorOptions || []).length >= 10}
                    className="btn btn-secondary"
                    style={{
                      padding: '0.45rem 0.85rem',
                      fontSize: '0.8rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      opacity: (formData.colorOptions || []).length >= 10 ? 0.45 : 1,
                    }}
                  >
                    <Plus size={14} /> Add Color ({(formData.colorOptions || []).length}/10)
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {(formData.colorOptions || []).length === 0 ? (
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-muted-lavender)', padding: '0.5rem 0' }}>
                      No color variants added yet. Click &ldquo;Add Color&rdquo; to assign up to 10 colors with matching photos.
                    </div>
                  ) : (
                    (formData.colorOptions || []).map((c, idx) => (
                      <div
                        key={idx}
                        className="admin-color-row"
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '56px 1fr 56px 1fr 30px',
                          gap: '0.75rem',
                          alignItems: 'center',
                          backgroundColor: 'var(--color-midnight-indigo)',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '4px',
                          border: '1px solid var(--border-light)',
                        }}
                      >
                        <img
                          src={c.imageUrl || formData.images[0] || './images/oversized_tshirt.jpg'}
                          alt={c.color || `Color ${idx + 1}`}
                          style={{
                            width: '52px',
                            height: '66px',
                            objectFit: 'cover',
                            objectPosition: 'top center',
                            borderRadius: '4px',
                            border: '1px solid var(--border-light)',
                          }}
                        />

                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>
                            Color {idx + 1} Name
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Sky Blue"
                            value={c.color}
                            onChange={(e) => handleColorOptionChange(idx, 'color', e.target.value)}
                            style={{ width: '100%', padding: '0.4rem', backgroundColor: 'var(--color-dark-indigo)', border: '1px solid var(--border-light)', color: 'var(--color-vanilla-cream)', borderRadius: '3px', fontSize: '0.85rem' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>
                            Swatch
                          </label>
                          <input
                            type="color"
                            value={c.colorHex || '#282B4A'}
                            onChange={(e) => handleColorOptionChange(idx, 'colorHex', e.target.value)}
                            style={{ width: '100%', height: '32px', border: 'none', background: 'none', cursor: 'pointer' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>
                            Matching Photo
                          </label>
                          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                            <label
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                padding: '0.38rem 0.65rem',
                                backgroundColor: 'var(--color-soft-indigo)',
                                border: '1px solid var(--border-light)',
                                borderRadius: '3px',
                                color: 'var(--color-vanilla-cream)',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              <Upload size={12} /> Upload
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleColorOptionImageUpload(idx, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            <select
                              value={c.imageUrl || ''}
                              onChange={(e) => handleColorOptionChange(idx, 'imageUrl', e.target.value)}
                              style={{ flex: 1, minWidth: '100px', padding: '0.38rem', backgroundColor: 'var(--color-dark-indigo)', border: '1px solid var(--border-light)', color: 'var(--color-vanilla-cream)', borderRadius: '3px', fontSize: '0.75rem' }}
                            >
                              {formData.images.map((imgUrl, imgIdx) => (
                                <option key={imgIdx} value={imgUrl}>
                                  Gallery Photo #{imgIdx + 1}
                                </option>
                              ))}
                              {c.imageUrl && !formData.images.includes(c.imageUrl) && (
                                <option value={c.imageUrl}>Uploaded Photo</option>
                              )}
                            </select>
                          </div>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => removeColorOption(idx)}
                            style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', marginTop: '14px' }}
                            title="Remove Color"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* 5. Size, Color & Stock Quantities */}
              <div style={{
                backgroundColor: 'var(--color-dark-indigo)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                padding: '1.25rem',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '0.95rem', color: 'var(--color-vanilla-cream)' }}>
                      Sizes, Colors & Stock Quantities
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                      Manage stock levels separately for each size/color variant.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <Plus size={14} /> Add Variant
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {formData.variants.map((v, i) => {
                    const isSoldOut = Number(v.stockQuantity || 0) === 0;
                    return (
                      <div
                        key={i}
                        className="admin-variant-row"
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '90px 140px 60px 110px 100px 30px',
                          gap: '0.75rem',
                          alignItems: 'center',
                          backgroundColor: 'var(--color-midnight-indigo)',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '4px',
                          border: '1px solid var(--border-light)',
                        }}
                      >
                        {/* Size */}
                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>Size</label>
                          <input
                            type="text"
                            value={v.size}
                            onChange={(e) => handleVariantChange(i, 'size', e.target.value)}
                            style={{ width: '100%', padding: '0.4rem', backgroundColor: 'var(--color-dark-indigo)', border: '1px solid var(--border-light)', color: 'var(--color-vanilla-cream)', borderRadius: '3px', fontSize: '0.85rem' }}
                          />
                        </div>

                        {/* Color Name */}
                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>Color Name</label>
                          <input
                            type="text"
                            value={v.color}
                            onChange={(e) => handleVariantChange(i, 'color', e.target.value)}
                            style={{ width: '100%', padding: '0.4rem', backgroundColor: 'var(--color-dark-indigo)', border: '1px solid var(--border-light)', color: 'var(--color-vanilla-cream)', borderRadius: '3px', fontSize: '0.85rem' }}
                          />
                        </div>

                        {/* Color Hex */}
                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>Hex</label>
                          <input
                            type="color"
                            value={v.colorHex || '#282B4A'}
                            onChange={(e) => handleVariantChange(i, 'colorHex', e.target.value)}
                            style={{ width: '100%', height: '32px', border: 'none', background: 'none', cursor: 'pointer' }}
                          />
                        </div>

                        {/* Stock Quantity */}
                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>Stock Qty</label>
                          <input
                            type="number"
                            min="0"
                            value={v.stockQuantity}
                            onChange={(e) => handleVariantChange(i, 'stockQuantity', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '0.4rem',
                              backgroundColor: 'var(--color-dark-indigo)',
                              border: '1px solid',
                              borderColor: isSoldOut ? 'var(--color-danger)' : 'var(--border-light)',
                              color: isSoldOut ? 'var(--color-danger)' : 'var(--color-vanilla-cream)',
                              borderRadius: '3px',
                              fontSize: '0.85rem',
                              fontWeight: '700',
                            }}
                          />
                        </div>

                        {/* Status Preview */}
                        <div>
                          <label style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '2px' }}>Status</label>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: '800',
                            color: isSoldOut ? 'var(--color-danger)' : 'var(--color-success)',
                          }}>
                            {isSoldOut ? 'Sold Out' : 'In Stock'}
                          </span>
                        </div>

                        {/* Remove */}
                        <div>
                          <button
                            type="button"
                            onClick={() => removeVariantRow(i)}
                            style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', marginTop: '14px' }}
                            title="Remove Variant"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 6. Visibility & Badges */}
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', paddingTop: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-vanilla-cream)', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--color-vanilla-cream)' }}
                  />
                  <span>Active (Visible on Customer Website)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-vanilla-cream)', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--color-accent-gold)' }}
                  />
                  <span>Featured Collection (Shows in Bestsellers)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-vanilla-cream)', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.isNewArrival}
                    onChange={(e) => setFormData({ ...formData, isNewArrival: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--color-success)' }}
                  />
                  <span>New Arrival Drop</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem' }}>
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
                >
                  {submitting ? 'Saving Changes...' : editingProduct ? 'Save Product Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
