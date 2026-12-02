const fs = require('fs');
const path = require('path');

// 1. Read the logo SVG paths
const logoSvg = fs.readFileSync('assets/togway_logo_black.svg', 'utf8');
const logoPathMatch = logoSvg.match(/d="([^"]+)"/);
const logoPathD = logoPathMatch ? logoPathMatch[1] : '';

// 2. Read images as base64 for pure standalone self-contained high-res SVG
function toBase64(filePath) {
  const fileData = fs.readFileSync(filePath);
  return `data:image/jpeg;base64,${fileData.toString('base64')}`;
}

const shirtB64 = toBase64('images/minimal_shirt.jpg');
const hoodieB64 = toBase64('images/streetwear_hoodie.jpg');
const trouserB64 = toBase64('images/relaxed_trousers.jpg');
const heroB64 = toBase64('images/hero_banner.jpg');

// 3. Create a 3840 x 2160 (4K/8K commercial display) composition
const width = 3840;
const height = 2160;

// The logo viewBox is: 175.94 302.41 728.12 455.91
// We will place the logo prominently on the background boutique studio wall:
// Position: center x=1920, top y=180, scale so width is ~1200px
const logoTargetWidth = 960;
const logoScale = logoTargetWidth / 728.12;
const logoTargetHeight = 455.91 * logoScale;
const logoX = (width - logoTargetWidth) / 2 - (175.94 * logoScale);
const logoY = 160 - (302.41 * logoScale);

const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <!-- Studio Lighting & Gradients -->
    <linearGradient id="wallGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F5F3EF" />
      <stop offset="30%" stop-color="#EFECE6" />
      <stop offset="70%" stop-color="#E5E0D8" />
      <stop offset="100%" stop-color="#DDD7CD" />
    </linearGradient>

    <!-- Floor / Podium Perspective Gradient -->
    <linearGradient id="floorGradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#D4CDC2" />
      <stop offset="50%" stop-color="#C5BCB0" />
      <stop offset="100%" stop-color="#B3A99B" />
    </linearGradient>

    <!-- Warm Spotlight Glow -->
    <radialGradient id="studioSpotlight" cx="50%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.75" />
      <stop offset="40%" stop-color="#FFFDF9" stop-opacity="0.35" />
      <stop offset="80%" stop-color="#F3EFE8" stop-opacity="0" />
      <stop offset="100%" stop-color="#E2DCD2" stop-opacity="0.25" />
    </radialGradient>

    <!-- Soft Depth Shadow for Clothing Frames -->
    <filter id="commercialShadow" x="-25%" y="-20%" width="150%" height="150%">
      <feDropShadow dx="0" dy="24" stdDeviation="36" flood-color="#141724" flood-opacity="0.22" />
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#141724" flood-opacity="0.15" />
    </filter>

    <!-- Wall Signage Ambient Occlusion Shadow -->
    <filter id="signageShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#282B4A" flood-opacity="0.18" />
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.12" />
    </filter>

    <!-- Clip Paths for Bordered Clothing Items -->
    <clipPath id="clipLeft">
      <rect x="0" y="0" width="860" height="1180" rx="28" ry="28" />
    </clipPath>
    <clipPath id="clipCenter">
      <rect x="0" y="0" width="940" height="1260" rx="32" ry="32" />
    </clipPath>
    <clipPath id="clipRight">
      <rect x="0" y="0" width="860" height="1180" rx="28" ry="28" />
    </clipPath>
  </defs>

  <!-- 1. BACKGROUND: STYLISH MODERN BOUTIQUE INTERIOR / AESTHETIC STUDIO WALL -->
  <!-- Base Wall -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#wallGradient)" />
  
  <!-- Architectural Subtle Boutique Depth (Soft ambient room lighting & subtle perspective) -->
  <rect x="0" y="1650" width="${width}" height="510" fill="url(#floorGradient)" />
  <line x1="0" y1="1650" x2="${width}" y2="1650" stroke="#CBC3B7" stroke-width="4" stroke-opacity="0.6" />

  <!-- Studio Spotlight Overlay -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#studioSpotlight)" />

  <!-- Architectural Boutique Paneling Lines (Minimalist Luxury Studio) -->
  <line x1="640" y1="0" x2="640" y2="1650" stroke="#E2DCD2" stroke-width="2" stroke-dasharray="16, 12" opacity="0.6" />
  <line x1="3200" y1="0" x2="3200" y2="1650" stroke="#E2DCD2" stroke-width="2" stroke-dasharray="16, 12" opacity="0.6" />

  <!-- 2. BRANDING: PROMINENT TOG WAY SIGNBOARD LOGO MOUNTED ON THE STUDIO WALL -->
  <g transform="matrix(${logoScale} 0 0 ${logoScale} ${logoX} ${logoY})" filter="url(#signageShadow)">
    <!-- 3D Layer Shadow Behind Text -->
    <path fill-rule="evenodd" clip-rule="evenodd" d="${logoPathD}" fill="#111827" />
  </g>

  <!-- Subtle Studio Wall Sign Accent Tagline -->
  <text x="1920" y="780" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="28" font-weight="700" letter-spacing="14" fill="#64748B" text-transform="uppercase">
    AUTUMN / WINTER COLLECTION • EST. 2026
  </text>

  <!-- 3. FOREGROUND: COMMERCIAL CLOTHING APPAREL DISPLAY WITH CRISP WELL-DEFINED BORDERS -->
  
  <!-- PRODUCT 1: LEFT - MINIMALIST SHIRT -->
  <g transform="translate(420, 780)" filter="url(#commercialShadow)">
    <!-- Clothing Image Container with Clip -->
    <g clip-path="url(#clipLeft)">
      <image href="${shirtB64}" x="-40" y="-10" width="940" height="1260" preserveAspectRatio="xMidYMid slice" />
      <!-- Subtle internal bottom lighting gradient for contrast -->
      <rect x="0" y="900" width="860" height="280" fill="linear-gradient(to top, rgba(15, 23, 42, 0.75), transparent)" />
      <!-- Product Tag in Frame -->
      <text x="40" y="1090" font-family="'Plus Jakarta Sans', sans-serif" font-size="34" font-weight="800" fill="#FFFFFF" letter-spacing="2">
        TAILORED CASUAL SHIRT
      </text>
      <text x="40" y="1135" font-family="'Plus Jakarta Sans', sans-serif" font-size="24" font-weight="600" fill="#E2E8F0" letter-spacing="4">
        100% BIO-WASHED COTTON
      </text>
    </g>

    <!-- CRISP, WELL-DEFINED OUTER BORDER (Multi-layer luxury finish) -->
    <!-- Outer fine shadow ring -->
    <rect x="-3" y="-3" width="866" height="1186" rx="31" ry="31" fill="none" stroke="rgba(17, 24, 39, 0.12)" stroke-width="2" />
    <!-- Crisp pure white border separating cleanly from background -->
    <rect x="0" y="0" width="860" height="1180" rx="28" ry="28" fill="none" stroke="#FFFFFF" stroke-width="8" />
    <!-- Inner champagne hairline accent -->
    <rect x="4" y="4" width="852" height="1172" rx="24" ry="24" fill="none" stroke="rgba(212, 175, 55, 0.4)" stroke-width="2" />
  </g>

  <!-- PRODUCT 2: CENTER - HERO STREETWEAR HOODIE (Prominently Elevated) -->
  <g transform="translate(1450, 720)" filter="url(#commercialShadow)">
    <!-- Clothing Image Container with Clip -->
    <g clip-path="url(#clipCenter)">
      <image href="${hoodieB64}" x="-50" y="-10" width="1040" height="1350" preserveAspectRatio="xMidYMid slice" />
      <!-- Subtle internal bottom lighting gradient for contrast -->
      <rect x="0" y="960" width="940" height="300" fill="linear-gradient(to top, rgba(15, 23, 42, 0.8), transparent)" />
      
      <!-- Bestseller Tag Badge -->
      <rect x="40" y="40" width="220" height="52" rx="8" fill="#111827" />
      <text x="150" y="74" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="20" font-weight="800" fill="#FFFFFF" letter-spacing="4">
        BESTSELLER
      </text>

      <!-- Product Title Overlay -->
      <text x="50" y="1160" font-family="'Plus Jakarta Sans', sans-serif" font-size="40" font-weight="900" fill="#FFFFFF" letter-spacing="2">
        HEAVYWEIGHT UNISEX HOODIE
      </text>
      <text x="50" y="1210" font-family="'Plus Jakarta Sans', sans-serif" font-size="26" font-weight="600" fill="#FDE68A" letter-spacing="4">
        380 GSM • ARCHITECTURAL DRAPE
      </text>
    </g>

    <!-- CRISP, WELL-DEFINED OUTER BORDER (Hero prominence) -->
    <!-- Outer fine separation ring -->
    <rect x="-4" y="-4" width="948" height="1268" rx="36" ry="36" fill="none" stroke="rgba(17, 24, 39, 0.18)" stroke-width="2" />
    <!-- Crisp pure white border separating cleanly from background without hiding scenery -->
    <rect x="0" y="0" width="940" height="1260" rx="32" ry="32" fill="none" stroke="#FFFFFF" stroke-width="10" />
    <!-- Inner premium gold accent hairline -->
    <rect x="5" y="5" width="930" height="1250" rx="27" ry="27" fill="none" stroke="rgba(212, 175, 55, 0.65)" stroke-width="3" />
  </g>

  <!-- PRODUCT 3: RIGHT - RELAXED TAILORED TROUSERS -->
  <g transform="translate(2560, 780)" filter="url(#commercialShadow)">
    <!-- Clothing Image Container with Clip -->
    <g clip-path="url(#clipRight)">
      <image href="${trouserB64}" x="-40" y="-10" width="940" height="1260" preserveAspectRatio="xMidYMid slice" />
      <!-- Subtle internal bottom lighting gradient for contrast -->
      <rect x="0" y="900" width="860" height="280" fill="linear-gradient(to top, rgba(15, 23, 42, 0.75), transparent)" />
      <!-- Product Tag in Frame -->
      <text x="40" y="1090" font-family="'Plus Jakarta Sans', sans-serif" font-size="34" font-weight="800" fill="#FFFFFF" letter-spacing="2">
        RELAXED PLEATED TROUSERS
      </text>
      <text x="40" y="1135" font-family="'Plus Jakarta Sans', sans-serif" font-size="24" font-weight="600" fill="#E2E8F0" letter-spacing="4">
        STRUCTURED TAILORED FIT
      </text>
    </g>

    <!-- CRISP, WELL-DEFINED OUTER BORDER -->
    <!-- Outer fine shadow ring -->
    <rect x="-3" y="-3" width="866" height="1186" rx="31" ry="31" fill="none" stroke="rgba(17, 24, 39, 0.12)" stroke-width="2" />
    <!-- Crisp pure white border separating cleanly from background -->
    <rect x="0" y="0" width="860" height="1180" rx="28" ry="28" fill="none" stroke="#FFFFFF" stroke-width="8" />
    <!-- Inner champagne hairline accent -->
    <rect x="4" y="4" width="852" height="1172" rx="24" ry="24" fill="none" stroke="rgba(212, 175, 55, 0.4)" stroke-width="2" />
  </g>

  <!-- Commercial Quality & Lighting Watermark Footer -->
  <text x="1920" y="2100" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="22" font-weight="700" letter-spacing="8" fill="#78716C" text-transform="uppercase">
    TOG WAY UNISEX CLOTHING STORE • COMMERCIAL EDITORIAL CAMPAIGN • HIGH RESOLUTION
  </text>
</svg>`;

// Save SVG in multiple project directories
const dirs = ['images', 'frontend/public/images', 'public/images', 'assets'];
dirs.forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'togway_commercial_banner.svg'), bannerSvg);
});

console.log('Saved togway_commercial_banner.svg (Length: ' + bannerSvg.length + ')');
