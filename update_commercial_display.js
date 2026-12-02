const fs = require('fs');
const path = require('path');

// Read logo SVG paths
const logoSvg = fs.readFileSync('assets/togway_logo_black.svg', 'utf8');
const logoPathMatch = logoSvg.match(/d="([^"]+)"/);
const logoPathD = logoPathMatch ? logoPathMatch[1] : '';

// Helper for base64
function toBase64(filePath) {
  const fileData = fs.readFileSync(filePath);
  return `data:image/jpeg;base64,${fileData.toString('base64')}`;
}

const shirtB64 = toBase64('images/minimal_shirt.jpg');
const hoodieB64 = toBase64('images/streetwear_hoodie.jpg');
const trouserB64 = toBase64('images/relaxed_trousers.jpg');

// 3840 x 2160 (8K/4K display)
const width = 3840;
const height = 2160;

// The logo original bounds:
// minX: 175.94, minY: 302.41, w: 728.12, h: 455.91
// User request:
// "Reduce the size of the uploaded logo in the background so it is smaller, well-proportioned,
// and positioned neatly in an unobstructed area where the entire logo is 100% visible and not cut off or hidden behind the products.
// Enhance the color intensity, contrast, and visibility of the background logo so its colors appear slightly richer, clearer, and more prominent against the backdrop.
// Render both the brand name 'TOG WAY' and the subtitle 'UNISEX CLOTHING STORE' in solid, crisp black color (#000000) for maximum legibility,
// ensuring the text matches the exact font style, lettering, and typography shown in the uploaded signboard reference."

const logoTargetWidth = 620; // Refined, elegant, well-proportioned size
const logoScale = logoTargetWidth / 728.12;
const logoTargetHeight = 455.91 * logoScale; // ~388px
const logoCenterY = 360; // Center vertically in top wall (y: 160 to 550)
const logoX = (width - logoTargetWidth) / 2 - (175.94 * logoScale);
const logoY = (logoCenterY - logoTargetHeight / 2) - (302.41 * logoScale);

// Foreground products top coordinate:
// Starts at y = 880, leaving 330px of completely unobstructed, clean studio wall below the logo!
const prodY = 880;
const prodH = 1180;
const heroY = 830;
const heroH = 1240;

const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <!-- 1. Studio Lighting Gradients -->
    <!-- Bright, clear, well-lit boutique wall -->
    <linearGradient id="wallLightGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF9F6" />
      <stop offset="35%" stop-color="#F5F3ED" />
      <stop offset="70%" stop-color="#ECE8DF" />
      <stop offset="100%" stop-color="#E2DDD2" />
    </linearGradient>

    <!-- Floor Perspective -->
    <linearGradient id="studioFloorGradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#D8D1C5" />
      <stop offset="50%" stop-color="#C8C0B2" />
      <stop offset="100%" stop-color="#B5AC9E" />
    </linearGradient>

    <!-- Warm Overhead Studio Spotlight -->
    <radialGradient id="wallSpotlight" cx="50%" cy="28%" r="60%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9" />
      <stop offset="30%" stop-color="#FFFDF9" stop-opacity="0.5" />
      <stop offset="70%" stop-color="#F5F2EA" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#DFD8CD" stop-opacity="0.3" />
    </radialGradient>

    <!-- Clean, Crisp Logo Wall Contrast Filter -->
    <filter id="crispWallMount" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000000" flood-opacity="0.15" />
      <feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-color="#000000" flood-opacity="0.1" />
    </filter>

    <!-- Multi-stage Realistic Soft Drop Shadow for Foreground Apparel -->
    <filter id="foregroundProductShadow" x="-25%" y="-20%" width="150%" height="150%">
      <feDropShadow dx="0" dy="28" stdDeviation="34" flood-color="#0F172A" flood-opacity="0.25" />
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#0F172A" flood-opacity="0.18" />
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.12" />
    </filter>

    <!-- Clip Paths for Bordered Clothing Items -->
    <clipPath id="clipShirt">
      <rect x="0" y="0" width="860" height="${prodH}" rx="28" ry="28" />
    </clipPath>
    <clipPath id="clipHoodie">
      <rect x="0" y="0" width="960" height="${heroH}" rx="32" ry="32" />
    </clipPath>
    <clipPath id="clipTrouser">
      <rect x="0" y="0" width="860" height="${prodH}" rx="28" ry="28" />
    </clipPath>
  </defs>

  <!-- 1. BRIGHT, WELL-LIT STUDIO / BOUTIQUE INTERIOR BACKGROUND -->
  <!-- Base Wall -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#wallLightGradient)" />

  <!-- Studio Floor Horizon Line -->
  <rect x="0" y="1680" width="${width}" height="480" fill="url(#studioFloorGradient)" />
  <line x1="0" y1="1680" x2="${width}" y2="1680" stroke="#CBC4B7" stroke-width="3" stroke-opacity="0.7" />

  <!-- Bright Ambient Spotlight Focus -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#wallSpotlight)" />

  <!-- Architectural Boutique Paneling Lines -->
  <line x1="680" y1="0" x2="680" y2="1680" stroke="#E5DFD4" stroke-width="2" stroke-dasharray="14, 10" opacity="0.6" />
  <line x1="3160" y1="0" x2="3160" y2="1680" stroke="#E5DFD4" stroke-width="2" stroke-dasharray="14, 10" opacity="0.6" />

  <!-- 2. BACKGROUND BRANDING: SCALED-DOWN, UNOBSTRUCTED, CRISP SOLID BLACK (#000000) -->
  <!-- 100% visible, completely above foreground products, exact vector paths matching signboard -->
  <g transform="matrix(${logoScale} 0 0 ${logoScale} ${logoX} ${logoY})" filter="url(#crispWallMount)">
    <path fill-rule="evenodd" clip-rule="evenodd" d="${logoPathD}" fill="#000000" />
  </g>

  <!-- Subtle Studio Wall Collection Label -->
  <text x="1920" y="650" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="24" font-weight="800" letter-spacing="12" fill="#475569" text-transform="uppercase">
    PREMIUM UNISEX COLLECTION • 8K STUDIO DISPLAY
  </text>

  <!-- 3. FOREGROUND CLOTHING ITEMS: POSITIONED PROMINENTLY WITH CRISP WELL-DEFINED BORDERS -->
  
  <!-- PRODUCT 1 (LEFT): TAILORED CASUAL SHIRT -->
  <g transform="translate(420, ${prodY})" filter="url(#foregroundProductShadow)">
    <g clip-path="url(#clipShirt)">
      <image href="${shirtB64}" x="-40" y="-10" width="940" height="1240" preserveAspectRatio="xMidYMid slice" />
      <rect x="0" y="${prodH - 240}" width="860" height="240" fill="linear-gradient(to top, rgba(15, 23, 42, 0.8), transparent)" />
      <text x="45" y="${prodH - 100}" font-family="'Plus Jakarta Sans', sans-serif" font-size="34" font-weight="900" fill="#FFFFFF" letter-spacing="1">
        TAILORED CASUAL SHIRT
      </text>
      <text x="45" y="${prodH - 55}" font-family="'Plus Jakarta Sans', sans-serif" font-size="22" font-weight="700" fill="#FDE68A" letter-spacing="4">
        100% COMBED COTTON
      </text>
    </g>

    <!-- CRISP, WELL-DEFINED OUTER BORDER -->
    <!-- 1. Outer dark separation hairline (ensures clean boundary against bright wall) -->
    <rect x="-3" y="-3" width="866" height="${prodH + 6}" rx="31" ry="31" fill="none" stroke="rgba(15, 23, 42, 0.25)" stroke-width="2.5" />
    <!-- 2. Pure crisp white border (separates cleanly without hiding scenery) -->
    <rect x="0" y="0" width="860" height="${prodH}" rx="28" ry="28" fill="none" stroke="#FFFFFF" stroke-width="8" />
    <!-- 3. Inner champagne gold accent hairline -->
    <rect x="4" y="4" width="852" height="${prodH - 8}" rx="24" ry="24" fill="none" stroke="rgba(212, 175, 55, 0.5)" stroke-width="2" />
  </g>

  <!-- PRODUCT 2 (CENTER): HEAVYWEIGHT UNISEX HOODIE (Hero Product) -->
  <g transform="translate(1440, ${heroY})" filter="url(#foregroundProductShadow)">
    <g clip-path="url(#clipHoodie)">
      <image href="${hoodieB64}" x="-40" y="-10" width="1040" height="1320" preserveAspectRatio="xMidYMid slice" />
      <rect x="0" y="${heroH - 260}" width="960" height="260" fill="linear-gradient(to top, rgba(15, 23, 42, 0.85), transparent)" />
      
      <!-- Bestseller Tag Badge -->
      <rect x="45" y="45" width="230" height="52" rx="10" fill="#111827" />
      <text x="160" y="79" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" letter-spacing="4">
        BESTSELLER
      </text>

      <text x="50" y="${heroH - 110}" font-family="'Plus Jakarta Sans', sans-serif" font-size="40" font-weight="900" fill="#FFFFFF" letter-spacing="1">
        HEAVYWEIGHT UNISEX HOODIE
      </text>
      <text x="50" y="${heroH - 60}" font-family="'Plus Jakarta Sans', sans-serif" font-size="24" font-weight="700" fill="#FDE68A" letter-spacing="4">
        380 GSM FLEECE • ARCHITECTURAL DRAPE
      </text>
    </g>

    <!-- CRISP, WELL-DEFINED OUTER BORDER (Hero Product) -->
    <!-- 1. Outer dark separation hairline -->
    <rect x="-4" y="-4" width="968" height="${heroH + 8}" rx="36" ry="36" fill="none" stroke="rgba(15, 23, 42, 0.3)" stroke-width="3" />
    <!-- 2. Pure crisp white border (10px) -->
    <rect x="0" y="0" width="960" height="${heroH}" rx="32" ry="32" fill="none" stroke="#FFFFFF" stroke-width="10" />
    <!-- 3. Inner champagne gold accent hairline -->
    <rect x="5" y="5" width="950" height="${heroH - 10}" rx="27" ry="27" fill="none" stroke="rgba(212, 175, 55, 0.7)" stroke-width="2.5" />
  </g>

  <!-- PRODUCT 3 (RIGHT): RELAXED PLEATED TROUSERS -->
  <g transform="translate(2560, ${prodY})" filter="url(#foregroundProductShadow)">
    <g clip-path="url(#clipTrouser)">
      <image href="${trouserB64}" x="-40" y="-10" width="940" height="1240" preserveAspectRatio="xMidYMid slice" />
      <rect x="0" y="${prodH - 240}" width="860" height="240" fill="linear-gradient(to top, rgba(15, 23, 42, 0.8), transparent)" />
      <text x="45" y="${prodH - 100}" font-family="'Plus Jakarta Sans', sans-serif" font-size="34" font-weight="900" fill="#FFFFFF" letter-spacing="1">
        RELAXED PLEATED TROUSERS
      </text>
      <text x="45" y="${prodH - 55}" font-family="'Plus Jakarta Sans', sans-serif" font-size="22" font-weight="700" fill="#FDE68A" letter-spacing="4">
        STRUCTURED TAILORED DRAPE
      </text>
    </g>

    <!-- CRISP, WELL-DEFINED OUTER BORDER -->
    <!-- 1. Outer dark separation hairline -->
    <rect x="-3" y="-3" width="866" height="${prodH + 6}" rx="31" ry="31" fill="none" stroke="rgba(15, 23, 42, 0.25)" stroke-width="2.5" />
    <!-- 2. Pure crisp white border -->
    <rect x="0" y="0" width="860" height="${prodH}" rx="28" ry="28" fill="none" stroke="#FFFFFF" stroke-width="8" />
    <!-- 3. Inner champagne gold accent hairline -->
    <rect x="4" y="4" width="852" height="${prodH - 8}" rx="24" ry="24" fill="none" stroke="rgba(212, 175, 55, 0.5)" stroke-width="2" />
  </g>

  <!-- Subtle Bottom Bar -->
  <text x="1920" y="2120" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="20" font-weight="700" letter-spacing="6" fill="#78716C" text-transform="uppercase">
    TOG WAY UNISEX CLOTHING STORE • COMMERCIAL FASHION DISPLAY
  </text>
</svg>`;

const dirs = ['images', 'frontend/public/images', 'public/images', 'assets'];
dirs.forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'togway_commercial_banner.svg'), bannerSvg);
});

console.log('Successfully updated togway_commercial_banner.svg! File length:', bannerSvg.length);
