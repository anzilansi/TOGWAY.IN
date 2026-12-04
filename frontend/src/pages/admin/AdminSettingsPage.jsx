import React, { useState, useEffect, useRef } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { settingsService } from '../../services/settingsService';
import { useSettings } from '../../context/SettingsContext';
import { uploadImage } from '../../services/api';
import {
  Settings,
  Save,
  CheckCircle,
  AlertCircle,
  Store,
  Phone,
  MessageCircle,
  Palette,
  Image as ImageIcon,
  Truck,
  Shield,
  Upload,
  Layers,
  Sparkles,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

const PRESET_MODEL_PHOTOS = [
  { label: 'Hero Editorial Model', url: './images/hero_banner.jpg' },
  { label: 'Oversized Tee Cream', url: './images/oversized_tshirt.jpg' },
  { label: 'Streetwear Hoodie Indigo', url: './images/streetwear_hoodie.jpg' },
  { label: 'Relaxed Trousers Beige', url: './images/relaxed_trousers.jpg' },
  { label: 'Contrast Utility Jacket', url: './images/unisex_jacket.jpg' },
  { label: 'Minimalist Resort Shirt', url: './images/minimal_shirt.jpg' },
];

export const AdminSettingsPage = () => {
  const { refreshSettings } = useSettings();
  const [formData, setFormData] = useState({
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
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // File input refs for image uploaders
  const logoFileRef = useRef(null);
  const heroFileRef = useRef(null);
  const secondaryFileRef = useRef(null);
  const tertiaryFileRef = useRef(null);
  const promoFileRef = useRef(null);
  const editorial1FileRef = useRef(null);
  const editorial2FileRef = useRef(null);
  const stylistFileRef = useRef(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const data = await settingsService.getSettings();
        if (data && data.storeName) {
          setFormData((prev) => ({
            ...prev,
            ...data,
          }));
        }
      } catch (e) {
        console.error('Failed to load settings', e);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileUpload = async (fieldName, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(fieldName);
    setErrorMsg(null);
    try {
      const url = await uploadImage(file);
      setFormData((prev) => ({
        ...prev,
        [fieldName]: url,
      }));
      setSuccessMsg(`Image uploaded successfully for ${fieldName}!`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg('Failed to upload image: ' + err.message);
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const setPresetPhoto = (fieldName, url) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: url,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const payload = {
        ...formData,
        lowStockThreshold: parseInt(formData.lowStockThreshold, 10) || 5,
      };
      await settingsService.updateSettings(payload);
      await refreshSettings();
      setSuccessMsg('Store settings and banners updated successfully! Homepage updated immediately.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update store settings');
    } finally {
      setSaving(false);
    }
  };

  const renderImageUploader = (fieldName, label, fileInputRef, currentUrl) => (
    <div style={{
      backgroundColor: 'var(--color-dark-indigo)',
      border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-sm)',
      padding: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.85rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-vanilla-cream)' }}>
          {label}
        </label>
        {uploadingField === fieldName && (
          <span style={{ fontSize: '0.75rem', color: 'var(--color-accent-gold)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <RefreshCw size={12} className="spin" /> Uploading...
          </span>
        )}
      </div>

      {/* Preview box */}
      <div style={{
        position: 'relative',
        height: '140px',
        backgroundColor: 'rgba(0,0,0,0.25)',
        borderRadius: '6px',
        overflow: 'hidden',
        border: '1px dashed var(--border-light)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {currentUrl ? (
            <img
            src={currentUrl}
            alt={label}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'block';
            }}
          />
        ) : null}
        <div style={{ display: currentUrl ? 'none' : 'block', textAlign: 'center', color: 'var(--color-muted-lavender)', fontSize: '0.8rem' }}>
          <ImageIcon size={28} style={{ opacity: 0.5, marginBottom: '0.3rem' }} />
          <div>No image set</div>
        </div>
      </div>

      {/* URL input and Upload button */}
      <div style={{ display: 'flex', gap: '0.65rem' }}>
        <input
          type="text"
          name={fieldName}
          placeholder="Image URL or relative path..."
          value={currentUrl || ''}
          onChange={handleChange}
          style={{
            flex: 1,
            padding: '0.65rem 0.8rem',
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-vanilla-cream)',
            fontSize: '0.85rem',
          }}
        />
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => handleFileUpload(fieldName, e)}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadingField === fieldName}
          className="btn btn-secondary"
          style={{
            padding: '0.65rem 1rem',
            fontSize: '0.8rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            whiteSpace: 'nowrap',
          }}
        >
          <Upload size={14} />
          <span>Upload</span>
        </button>
      </div>

      {/* Quick Model presets */}
      <div>
        <span style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', display: 'block', marginBottom: '0.35rem' }}>
          Or pick ready fashion model photo:
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {PRESET_MODEL_PHOTOS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setPresetPhoto(fieldName, preset.url)}
              style={{
                fontSize: '0.7rem',
                padding: '0.25rem 0.55rem',
                backgroundColor: currentUrl === preset.url ? 'var(--color-accent-gold)' : 'rgba(238, 235, 218, 0.08)',
                color: currentUrl === preset.url ? 'var(--color-dark-indigo)' : 'var(--color-vanilla-cream)',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: currentUrl === preset.url ? '700' : '400',
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem', color: 'var(--color-vanilla-cream)' }}>Store & Website Settings</h1>
          <p style={{ color: 'var(--color-muted-lavender)' }}>
            Full control over store branding, hero carousel banners, model photos, promotional showcases, and WhatsApp hotline.
          </p>
        </div>
      </div>

      {successMsg && (
        <div style={{
          padding: '1rem 1.25rem',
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

      {errorMsg && (
        <div style={{
          padding: '1rem 1.25rem',
          backgroundColor: 'var(--color-danger-bg)',
          border: '1px solid var(--color-danger)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--color-danger)',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          marginBottom: '1.5rem',
        }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--color-muted-lavender)' }}>
          Loading store settings...
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* 1. HOMEPAGE HERO CAROUSEL BANNERS & MODEL PHOTOS */}
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.75rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <ImageIcon size={22} color="var(--color-accent-gold)" />
              <div>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--color-vanilla-cream)', margin: 0 }}>
                  Homepage Hero Carousel Banners & Model Shoots
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', margin: '0.2rem 0 0 0' }}>
                  Manage the 3 rotating fashion banners on the customer homepage. Upload your own photography or select preset model looks.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {/* Slide 1 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--color-accent-gold)', letterSpacing: '0.05em' }}>
                  SLIDE 1 (MAIN HERO DROP)
                </span>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.25rem' }}>Headline</label>
                  <input
                    type="text"
                    name="heroHeadline"
                    value={formData.heroHeadline || ''}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.8rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.25rem' }}>Subtitle</label>
                  <input
                    type="text"
                    name="heroSubtitle"
                    value={formData.heroSubtitle || ''}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.8rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                </div>
                {renderImageUploader('heroBannerUrl', 'Static Hero Photo (Right Showcase)', heroFileRef, formData.heroBannerUrl)}
              </div>

              {/* Slide 2 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--color-accent-gold)', letterSpacing: '0.05em' }}>
                  SLIDE 2 (BESTSELLER OVERSIZED TEES)
                </span>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.25rem' }}>Headline</label>
                  <input
                    type="text"
                    name="secondaryHeadline"
                    value={formData.secondaryHeadline || ''}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.8rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.25rem' }}>Subtitle</label>
                  <input
                    type="text"
                    name="secondarySubtitle"
                    value={formData.secondarySubtitle || ''}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.8rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                </div>
                {renderImageUploader('secondaryBannerUrl', 'Slide 2 Banner Image', secondaryFileRef, formData.secondaryBannerUrl)}
              </div>

              {/* Slide 3 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--color-accent-gold)', letterSpacing: '0.05em' }}>
                  SLIDE 3 (STREETWEAR HOODIES & JACKETS)
                </span>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.25rem' }}>Headline</label>
                  <input
                    type="text"
                    name="tertiaryHeadline"
                    value={formData.tertiaryHeadline || ''}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.8rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginBottom: '0.25rem' }}>Subtitle</label>
                  <input
                    type="text"
                    name="tertiarySubtitle"
                    value={formData.tertiarySubtitle || ''}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.8rem',
                      backgroundColor: 'var(--color-dark-indigo)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--color-vanilla-cream)',
                      fontSize: '0.85rem',
                    }}
                  />
                </div>
                {renderImageUploader('tertiaryBannerUrl', 'Slide 3 Banner Image', tertiaryFileRef, formData.tertiaryBannerUrl)}
              </div>
            </div>
          </div>

          {/* 2. PROMOTIONAL SHOWCASE BANNER SECTION */}
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.75rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <Layers size={22} color="var(--color-accent-gold)" />
              <div>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--color-vanilla-cream)', margin: 0 }}>
                  Homepage Featured Editorial Banner
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', margin: '0.2rem 0 0 0' }}>
                  The large fashion showcase card placed between the category drops and new arrivals.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Editorial Card Headline
                  </label>
                  <input
                    type="text"
                    name="promoHeadline"
                    value={formData.promoHeadline || ''}
                    onChange={handleChange}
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
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.35rem' }}>
                    Editorial Card Subtitle / Description
                  </label>
                  <input
                    type="text"
                    name="promoSubtitle"
                    value={formData.promoSubtitle || ''}
                    onChange={handleChange}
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

              <div>
                {renderImageUploader('promoBannerUrl', 'Editorial Background Image', promoFileRef, formData.promoBannerUrl)}
              </div>
              <div>
                {renderImageUploader('editorialBanner1Url', 'Category Banner 1 (Hoodies & 5-Sleeve)', editorial1FileRef, formData.editorialBanner1Url)}
              </div>
              <div>
                {renderImageUploader('editorialBanner2Url', 'Category Banner 2 (Pants & Track Pants)', editorial2FileRef, formData.editorialBanner2Url)}
              </div>
              <div>
                {renderImageUploader('stylistBannerUrl', 'Personal Stylist Showcase Photo', stylistFileRef, formData.stylistBannerUrl)}
              </div>
            </div>
          </div>

          {/* 3. STORE BRANDING & LOGO */}
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.75rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <Store size={22} color="var(--color-accent-gold)" />
              <h2 style={{ fontSize: '1.25rem', color: 'var(--color-vanilla-cream)', margin: 0 }}>
                Store Brand Identity & Logo
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  Store Display Name *
                </label>
                <input
                  type="text"
                  name="storeName"
                  required
                  value={formData.storeName}
                  onChange={handleChange}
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
                  Top Announcement Bar Message
                </label>
                <input
                  type="text"
                  name="announcementBar"
                  value={formData.announcementBar || ''}
                  onChange={handleChange}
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

              <div style={{ gridColumn: '1 / -1' }}>
                {renderImageUploader('logoUrl', 'Custom Logo Image (Leave empty to use stylish TOGWAY UNISEX text monogram)', logoFileRef, formData.logoUrl)}
              </div>
            </div>
          </div>

          {/* 4. WHATSAPP ORDERING HOTLINE */}
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.75rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <MessageCircle size={22} color="var(--color-whatsapp)" />
              <div>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--color-vanilla-cream)', margin: 0 }}>
                  WhatsApp Direct Ordering Hotline
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', margin: '0.2rem 0 0 0' }}>
                  All product "Order Now" and bag checkout clicks automatically open WhatsApp to this number.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  WhatsApp Phone Number (India) *
                </label>
                <input
                  type="text"
                  name="whatsappNumber"
                  required
                  value={formData.whatsappNumber}
                  onChange={handleChange}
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
                <span style={{ fontSize: '0.75rem', color: 'var(--color-muted-lavender)', marginTop: '4px', display: 'block' }}>
                  Target link: https://wa.me/{formData.whatsappCountryCode || '91'}{formData.whatsappNumber}
                </span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  Country Dialing Code
                </label>
                <input
                  type="text"
                  name="whatsappCountryCode"
                  value={formData.whatsappCountryCode || '91'}
                  onChange={handleChange}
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
                  Customer Support Call Number
                </label>
                <input
                  type="text"
                  name="phoneNumber"
                  required
                  value={formData.phoneNumber}
                  onChange={handleChange}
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
                  Official Email Address
                </label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail || ''}
                  onChange={handleChange}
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

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  Physical Studio & Flagship Address
                </label>
                <textarea
                  rows={2}
                  name="storeAddress"
                  value={formData.storeAddress || ''}
                  onChange={handleChange}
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
          </div>

          {/* 5. INVENTORY & STORE POLICIES */}
          <div style={{
            backgroundColor: 'var(--color-midnight-indigo)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.75rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <Palette size={22} color="var(--color-accent-gold)" />
              <h2 style={{ fontSize: '1.25rem', color: 'var(--color-vanilla-cream)', margin: 0 }}>
                Inventory Rules & Brand Colors
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  Low Stock Alert Threshold *
                </label>
                <input
                  type="number"
                  name="lowStockThreshold"
                  min="1"
                  required
                  value={formData.lowStockThreshold}
                  onChange={handleChange}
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
                <span style={{ fontSize: '0.72rem', color: 'var(--color-muted-lavender)', marginTop: '4px', display: 'block' }}>
                  Items &le; this amount trigger "FEW LEFT" badge
                </span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  Currency Symbol
                </label>
                <input
                  type="text"
                  name="currencySymbol"
                  value={formData.currencySymbol || '₹'}
                  onChange={handleChange}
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
                  Primary Brand Color
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="color"
                    name="primaryColor"
                    value={formData.primaryColor || '#282B4A'}
                    onChange={handleChange}
                    style={{ width: '42px', height: '42px', border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    name="primaryColor"
                    value={formData.primaryColor || '#282B4A'}
                    onChange={handleChange}
                    style={{
                      flex: 1,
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
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-muted-lavender)', marginBottom: '0.4rem' }}>
                  Secondary Brand Color
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="color"
                    name="secondaryColor"
                    value={formData.secondaryColor || '#EEEBDA'}
                    onChange={handleChange}
                    style={{ width: '42px', height: '42px', border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    name="secondaryColor"
                    value={formData.secondaryColor || '#EEEBDA'}
                    onChange={handleChange}
                    style={{
                      flex: 1,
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
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', paddingBottom: '2rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
              style={{
                padding: '1rem 3rem',
                fontSize: '1.05rem',
                fontWeight: '800',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.75rem',
                boxShadow: '0 4px 20px rgba(226, 185, 111, 0.25)',
              }}
            >
              <Save size={20} />
              <span>{saving ? 'Saving Changes...' : 'Save All Website Changes'}</span>
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
};
