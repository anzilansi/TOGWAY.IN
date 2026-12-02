import React, { useState, useEffect } from 'react';

export const ImageGallery = ({ images = [], productName = 'Product', activeImage = null }) => {
  const displayImages = images && images.length > 0 ? images : ['./images/oversized_tshirt.jpg'];
  const [selectedImage, setSelectedImage] = useState(activeImage || displayImages[0]);

  useEffect(() => {
    if (activeImage) {
      setSelectedImage(activeImage);
    } else if (displayImages[0]) {
      setSelectedImage(displayImages[0]);
    }
  }, [activeImage, images]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Main Large Image */}
      <div style={{
        position: 'relative',
        aspectRatio: '3/4',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        backgroundColor: 'var(--color-soft-indigo)',
        border: '1px solid var(--border-light)',
      }}>
        <img
          src={selectedImage}
          alt={productName}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'opacity 0.2s ease',
          }}
        />
      </div>

      {/* Thumbnails (if multiple images) */}
      {displayImages.length > 1 && (
        <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedImage(img)}
              style={{
                width: '70px',
                height: '88px',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                border: selectedImage === img ? '2px solid var(--color-vanilla-cream)' : '1px solid var(--border-light)',
                opacity: selectedImage === img ? 1 : 0.6,
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}
            >
              <img src={img} alt={`Thumbnail ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
