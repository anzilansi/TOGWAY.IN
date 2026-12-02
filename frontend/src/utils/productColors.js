/**
 * Shared helpers for 3-color variant selection, image mapping, and public URLs.
 */

const DEFAULT_FALLBACK_IMAGE = './images/oversized_tshirt.jpg';

export const getProductColorOptions = (product) => {
  if (!product) return [];

  const gallery = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : [DEFAULT_FALLBACK_IMAGE];

  if (Array.isArray(product.colorOptions) && product.colorOptions.length > 0) {
    return product.colorOptions
      .filter((c) => c && c.color && c.color.trim())
      .slice(0, 10)
      .map((c, idx) => ({
        color: c.color.trim(),
        colorHex: c.colorHex || '#282B4A',
        imageUrl: c.imageUrl || gallery[idx] || gallery[0] || DEFAULT_FALLBACK_IMAGE,
      }));
  }

  const seen = new Map();
  const variants = Array.isArray(product.variants) ? product.variants : [];
  for (const v of variants) {
    if (!v?.color) continue;
    const key = v.color.trim();
    if (!seen.has(key)) {
      const idx = seen.size;
      seen.set(key, {
        color: key,
        colorHex: v.colorHex || '#282B4A',
        imageUrl: v.imageUrl || gallery[idx] || gallery[0] || DEFAULT_FALLBACK_IMAGE,
      });
    }
    if (seen.size >= 10) break;
  }

  return Array.from(seen.values());
};

export const getColorImage = (product, selectedColor) => {
  const gallery = Array.isArray(product?.images) && product.images.length > 0
    ? product.images
    : [DEFAULT_FALLBACK_IMAGE];

  if (selectedColor) {
    const colorOpts = getProductColorOptions(product);
    const match = colorOpts.find((c) => c.color === selectedColor);
    if (match?.imageUrl) return match.imageUrl;

    const variantMatch = (product?.variants || []).find(
      (v) => v.color === selectedColor && v.imageUrl
    );
    if (variantMatch?.imageUrl) return variantMatch.imageUrl;
  }

  return gallery[0] || DEFAULT_FALLBACK_IMAGE;
};

export const resolveVariant = (product, selectedSize, selectedColor) => {
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  if (variants.length === 0) return null;

  return (
    variants.find((v) => v.size === selectedSize && v.color === selectedColor && v.stockQuantity > 0)
    || variants.find((v) => v.size === selectedSize && v.color === selectedColor)
    || variants.find((v) => v.size === selectedSize && v.stockQuantity > 0)
    || variants.find((v) => v.size === selectedSize)
    || variants.find((v) => v.color === selectedColor && v.stockQuantity > 0)
    || variants.find((v) => v.color === selectedColor)
    || variants.find((v) => v.stockQuantity > 0)
    || variants[0]
  );
};

export const toPublicImageUrl = (imagePath) => {
  if (!imagePath) return '';
  const trimmed = String(imagePath).trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const cleanPath = trimmed.replace(/^\.?\//, '');
  const basePath = window.location.pathname && window.location.pathname !== '/'
    ? window.location.pathname.replace(/\/[^/]*$/, '')
    : '';
  return `${window.location.origin}${basePath}/${cleanPath}`;
};
