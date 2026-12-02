import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { MessageCircle, Phone, Mail, MapPin, Send, CheckCircle, Clock, ShieldCheck, Truck, Sparkles } from 'lucide-react';

export const ContactPage = () => {
  const { settings } = useSettings();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const phone = settings?.phoneNumber || '9037432244';
  const whatsapp = settings?.whatsappNumber || '9037432244';
  const email = settings?.contactEmail || 'shereefmohmd2001@gmail.com';
  const address = settings?.storeAddress || 'TOGWAY UNISEX CLOTHING STORE, OPP GBHS WADAKKANCHERRY, THRISSUR, KERALA';
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setError('Please fill in your name, email, and message.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="contact-page" style={{ backgroundColor: 'transparent', minHeight: '85vh', paddingBottom: '6rem' }}>
      {/* Header Banner */}
      <div style={{
        backgroundColor: '#F8F9FA',
        borderBottom: '1px solid #E5E7EB',
        padding: '3rem 1.5rem',
        textAlign: 'center',
        marginBottom: '3.5rem',
      }}>
        <div className="container" style={{ maxWidth: '720px' }}>
          <span style={{
            fontSize: '0.8rem',
            color: '#64748B',
            fontWeight: '800',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: '0.6rem',
            display: 'inline-block',
          }}>
            CUSTOMER SUPPORT & STYLING ASSISTANCE
          </span>
          <h1 style={{
            fontSize: 'clamp(2rem, 4vw, 2.8rem)',
            fontWeight: '900',
            color: '#111827',
            marginBottom: '0.8rem',
            letterSpacing: '-0.02em',
          }}>
            Get In Touch
          </h1>
          <p style={{ color: '#64748B', fontSize: '1.05rem', lineHeight: '1.6' }}>
            Have a question regarding custom sizing, new drops, order status, or wholesale inquiries?
            Chat directly with our styling team via WhatsApp for instant support.
          </p>
        </div>
      </div>

      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '3rem',
          alignItems: 'start',
        }}>
          {/* Left Column: Direct WhatsApp & Store Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Direct WhatsApp Action Box */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #E5E7EB',
              borderRadius: '12px',
              padding: '2.5rem 2rem',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(37, 211, 102, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#25D366',
                  flexShrink: 0,
                }}>
                  <MessageCircle size={26} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#111827', fontWeight: '800' }}>Direct WhatsApp Desk</h3>
                  <span style={{ fontSize: '0.82rem', color: '#10B981', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }}></span>
                    Active Now • Direct Stylist Chat
                  </span>
                </div>
              </div>

              <p style={{ fontSize: '0.94rem', color: '#64748B', marginBottom: '1.8rem', lineHeight: '1.6' }}>
                Connect directly with our store team for real-time size recommendations, live product photos, order tracking, and express doorstep delivery.
              </p>

              <a
                href={`https://wa.me/91${whatsapp}?text=Hello%20TOGWAY%20UNISEX!%20I%20have%20an%20inquiry%20regarding%20products.`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp"
                style={{
                  width: '100%',
                  padding: '1rem',
                  fontSize: '0.95rem',
                  fontWeight: '800',
                  letterSpacing: '0.04em',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  borderRadius: '8px',
                }}
              >
                <MessageCircle size={20} />
                <span>CHAT ON WHATSAPP (+91 {whatsapp})</span>
              </a>
            </div>

            {/* Store Information Cards */}
            <div style={{
              backgroundColor: '#F8F9FA',
              border: '1px solid #E5E7EB',
              borderRadius: '12px',
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
            }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <Phone size={20} color="#111827" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontSize: '0.95rem', color: '#111827', fontWeight: '700', marginBottom: '0.2rem' }}>Direct Phone</h4>
                  <a href={`tel:${phone}`} style={{ color: '#64748B', fontSize: '0.92rem', textDecoration: 'none' }}>+91 {phone}</a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <Mail size={20} color="#111827" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontSize: '0.95rem', color: '#111827', fontWeight: '700', marginBottom: '0.2rem' }}>Customer Care Email</h4>
                  <a href={`mailto:${email}`} style={{ color: '#64748B', fontSize: '0.92rem', textDecoration: 'none' }}>{email}</a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <Clock size={20} color="#111827" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontSize: '0.95rem', color: '#111827', fontWeight: '700', marginBottom: '0.2rem' }}>Working Hours</h4>
                  <p style={{ color: '#64748B', fontSize: '0.92rem' }}>Monday – Sunday: 10:00 AM – 9:00 PM IST</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <MapPin size={20} color="#111827" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontSize: '0.95rem', color: '#111827', fontWeight: '700', marginBottom: '0.2rem' }}>Store Location</h4>
                  <a
                    href={mapsSearchUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#475569', fontSize: '0.92rem', lineHeight: '1.5', textDecoration: 'none', fontWeight: '600' }}
                  >
                    {address}
                  </a>
                </div>
              </div>
            </div>

            {/* Embedded Google Map */}
            <div style={{
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)',
              backgroundColor: '#FFFFFF',
            }}>
              <iframe
                title="TOGWAY UNISEX CLOTHING STORE Location"
                src={mapsEmbedUrl}
                width="100%"
                height="240"
                style={{ border: 0, display: 'block' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right Column: Contact Message Form */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #E5E7EB',
            borderRadius: '12px',
            padding: '2.5rem',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          }}>
            <h3 style={{ fontSize: '1.4rem', color: '#111827', fontWeight: '800', marginBottom: '0.5rem' }}>
              Send Us a Message
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.92rem', marginBottom: '2rem' }}>
              We normally respond to all written inquiries within 2-4 business hours.
            </p>

            {submitted ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem 1.5rem',
                backgroundColor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                borderRadius: '8px',
              }}>
                <CheckCircle size={44} color="#10B981" style={{ margin: '0 auto 1rem auto' }} />
                <h4 style={{ color: '#065F46', marginBottom: '0.5rem', fontSize: '1.25rem', fontWeight: '800' }}>
                  Inquiry Dispatched!
                </h4>
                <p style={{ color: '#047857', fontSize: '0.92rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                  Thank you for reaching out to TOGWAY UNISEX. Our concierge will review your message and connect with you shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="btn btn-secondary"
                  style={{ borderRadius: '6px', fontWeight: '700' }}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {error && (
                  <div style={{
                    backgroundColor: '#FEF2F2',
                    color: '#B91C1C',
                    border: '1px solid #FECACA',
                    padding: '0.85rem 1rem',
                    borderRadius: '6px',
                    marginBottom: '1.5rem',
                    fontSize: '0.88rem',
                  }}>
                    {error}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>Your Full Name *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g., Arjun Verma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>Email Address *</label>
                    <input
                      type="email"
                      required
                      className="form-input"
                      placeholder="e.g., arjun@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>WhatsApp Mobile Number</label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="e.g., 9037432244"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>Subject</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Sizing advice / Order status / Custom drop"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ color: '#111827', fontWeight: '700' }}>Your Message *</label>
                  <textarea
                    required
                    className="form-textarea"
                    placeholder="Tell us what you are looking for..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '1rem',
                    fontSize: '0.95rem',
                    fontWeight: '800',
                    letterSpacing: '0.04em',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <Send size={18} />
                  <span>DISPATCH MESSAGE</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
