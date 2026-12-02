const fs = require('fs');
const path = require('path');

const streamText = fs.readFileSync('stream_2.txt', 'utf8');
const tokens = streamText.trim().split(/\s+/);

let stack = [];
let paths = [];

let currentMatrixStack = [
  [1, 0, 0, 1, 0, 0] // identity
];

function multiply(m1, m2) {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
  ];
}

function transformPoint(x, y, mat) {
  const px = mat[0] * x + mat[2] * y + mat[4];
  const py = mat[1] * x + mat[3] * y + mat[5];
  return [px, 1080 - py];
}

let currentCommands = [];

for (let i = 0; i < tokens.length; i++) {
  const t = tokens[i];
  if (t === 'q') {
    currentMatrixStack.push([...currentMatrixStack[currentMatrixStack.length - 1]]);
  } else if (t === 'Q') {
    if (currentMatrixStack.length > 1) {
      currentMatrixStack.pop();
    }
  } else if (t === 'cm') {
    const f = parseFloat(stack.pop());
    const e = parseFloat(stack.pop());
    const d = parseFloat(stack.pop());
    const c = parseFloat(stack.pop());
    const b = parseFloat(stack.pop());
    const a = parseFloat(stack.pop());
    const cm = [a, b, c, d, e, f];
    const top = currentMatrixStack[currentMatrixStack.length - 1];
    currentMatrixStack[currentMatrixStack.length - 1] = multiply(top, cm);
  } else if (t === 'rg') {
    stack.pop(); stack.pop(); stack.pop();
  } else if (t === 'm') {
    const y = parseFloat(stack.pop());
    const x = parseFloat(stack.pop());
    currentCommands.push({ op: 'M', pts: [x, y] });
  } else if (t === 'l') {
    const y = parseFloat(stack.pop());
    const x = parseFloat(stack.pop());
    currentCommands.push({ op: 'L', pts: [x, y] });
  } else if (t === 'c') {
    const y3 = parseFloat(stack.pop());
    const x3 = parseFloat(stack.pop());
    const y2 = parseFloat(stack.pop());
    const x2 = parseFloat(stack.pop());
    const y1 = parseFloat(stack.pop());
    const x1 = parseFloat(stack.pop());
    currentCommands.push({ op: 'C', pts: [x1, y1, x2, y2, x3, y3] });
  } else if (t === 'h') {
    currentCommands.push({ op: 'Z', pts: [] });
  } else if (t === 're') {
    const h = parseFloat(stack.pop());
    const w = parseFloat(stack.pop());
    const y = parseFloat(stack.pop());
    const x = parseFloat(stack.pop());
    currentCommands.push({ op: 'M', pts: [x, y] });
    currentCommands.push({ op: 'L', pts: [x + w, y] });
    currentCommands.push({ op: 'L', pts: [x + w, y + h] });
    currentCommands.push({ op: 'L', pts: [x, y + h] });
    currentCommands.push({ op: 'Z', pts: [] });
  } else if (t === 'f' || t === 'f*') {
    if (currentCommands.length > 0) {
      const mat = currentMatrixStack[currentMatrixStack.length - 1];
      let d = '';
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      
      for (const cmd of currentCommands) {
        if (cmd.op === 'M') {
          const [sx, sy] = transformPoint(cmd.pts[0], cmd.pts[1], mat);
          d += `M ${sx.toFixed(2)} ${sy.toFixed(2)} `;
          minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
          minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
        } else if (cmd.op === 'L') {
          const [sx, sy] = transformPoint(cmd.pts[0], cmd.pts[1], mat);
          d += `L ${sx.toFixed(2)} ${sy.toFixed(2)} `;
          minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
          minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
        } else if (cmd.op === 'C') {
          const [cx1, cy1] = transformPoint(cmd.pts[0], cmd.pts[1], mat);
          const [cx2, cy2] = transformPoint(cmd.pts[2], cmd.pts[3], mat);
          const [sx, sy] = transformPoint(cmd.pts[4], cmd.pts[5], mat);
          d += `C ${cx1.toFixed(2)} ${cy1.toFixed(2)}, ${cx2.toFixed(2)} ${cy2.toFixed(2)}, ${sx.toFixed(2)} ${sy.toFixed(2)} `;
          minX = Math.min(minX, cx1, cx2, sx); maxX = Math.max(maxX, cx1, cx2, sx);
          minY = Math.min(minY, cy1, cy2, sy); maxY = Math.max(maxY, cy1, cy2, sy);
        } else if (cmd.op === 'Z') {
          d += 'Z ';
        }
      }
      
      let type = 'unknown';
      if (minY < 550) {
        type = 'emblem';
      } else if (maxY < 710) {
        type = 'wordmark'; // TOG WAY
      } else {
        type = 'subtext'; // UNISEX CLOTHING STORE
      }

      paths.push({
        d: d.trim(),
        bbox: { minX, minY, maxX, maxY },
        type
      });
      currentCommands = [];
    }
  } else if (t === 'W' || t === 'n' || t === 'gs' || t === 'BDC' || t === 'EMC') {
    if (t === 'n') {
      currentCommands = [];
    }
    stack = [];
  } else {
    stack.push(t);
  }
}

console.log('Classified paths:');
console.log('Emblem:', paths.filter(p => p.type === 'emblem').length);
console.log('Wordmark (TOG WAY):', paths.filter(p => p.type === 'wordmark').length);
console.log('Subtext (UNISEX CLOTHING STORE):', paths.filter(p => p.type === 'subtext').length);

// Calculate exact bounding boxes
function getBBox(list) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  list.forEach(p => {
    minX = Math.min(minX, p.bbox.minX);
    maxX = Math.max(maxX, p.bbox.maxX);
    minY = Math.min(minY, p.bbox.minY);
    maxY = Math.max(maxY, p.bbox.maxY);
  });
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

const emblemBBox = getBBox(paths.filter(p => p.type === 'emblem'));
const wordmarkBBox = getBBox(paths.filter(p => p.type === 'wordmark'));
const subtextBBox = getBBox(paths.filter(p => p.type === 'subtext'));
const fullBBox = getBBox(paths);

console.log('Emblem BBox:', emblemBBox);
console.log('Wordmark BBox:', wordmarkBBox);
console.log('Subtext BBox:', subtextBBox);
console.log('Full BBox:', fullBBox);

// 1. EMBLEM SVG (The geometric 'T' shield)
// Shift emblem so origin is (0,0) or fit in viewBox
const ePad = 4;
const eViewBox = `${(emblemBBox.minX - ePad).toFixed(2)} ${(emblemBBox.minY - ePad).toFixed(2)} ${(emblemBBox.w + ePad * 2).toFixed(2)} ${(emblemBBox.h + ePad * 2).toFixed(2)}`;
const emblemD = paths.filter(p => p.type === 'emblem').map(p => p.d).join(' ');

// 2. FULL STACKED LOGO (Emblem + TOG WAY + UNISEX CLOTHING STORE)
const fPad = 8;
const fViewBox = `${(fullBBox.minX - fPad).toFixed(2)} ${(fullBBox.minY - fPad).toFixed(2)} ${(fullBBox.w + fPad * 2).toFixed(2)} ${(fullBBox.h + fPad * 2).toFixed(2)}`;
const fullD = paths.map(p => p.d).join(' ');

// 3. HORIZONTAL LOGO (Emblem on left, TOG WAY + UNISEX CLOTHING STORE on right)
// Let's create a combined viewBox for horizontal layout:
// Emblem width ~ 223, height ~ 227.
// Typography width ~ 712, height ~ 170.
// If we place Emblem on left, scale it or keep same scale, and place typography next to it!
// Let's calculate horizontal positions:
// Emblem is centered at x=540 in original (x: 428 to 651).
// Wordmark is x: 184 to 896 (centered around 540).
// Subtext is x: 336 to 744 (centered around 540).
// In horizontal layout, let's keep the natural stacked logo as the primary mark because it looks incredible and distinct, and also generate a horizontal layout.

// Write standalone SVG files
function createSvgFile(viewBox, pathD, fill = 'currentColor') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="${fill}">
  <path fill-rule="evenodd" clip-rule="evenodd" d="${pathD}" />
</svg>`;
}

const emblemSvgBlack = createSvgFile(eViewBox, emblemD, '#111827');
const emblemSvgCurrent = createSvgFile(eViewBox, emblemD, 'currentColor');
const emblemSvgWhite = createSvgFile(eViewBox, emblemD, '#FFFFFF');

const logoSvgBlack = createSvgFile(fViewBox, fullD, '#111827');
const logoSvgCurrent = createSvgFile(fViewBox, fullD, 'currentColor');
const logoSvgWhite = createSvgFile(fViewBox, fullD, '#FFFFFF');

const dirs = [
  'frontend/public/images',
  'public/images',
  'assets',
  'images'
];

dirs.forEach(d => {
  if (!fs.existsSync(d)) {
    fs.mkdirSync(d, { recursive: true });
  }
  fs.writeFileSync(path.join(d, 'togway_emblem.svg'), emblemSvgCurrent);
  fs.writeFileSync(path.join(d, 'togway_emblem_black.svg'), emblemSvgBlack);
  fs.writeFileSync(path.join(d, 'togway_emblem_white.svg'), emblemSvgWhite);
  fs.writeFileSync(path.join(d, 'togway_logo.svg'), logoSvgCurrent);
  fs.writeFileSync(path.join(d, 'togway_logo_black.svg'), logoSvgBlack);
  fs.writeFileSync(path.join(d, 'togway_logo_white.svg'), logoSvgWhite);
});

// Write React Components
const emblemComponent = `import React from 'react';

/**
 * TOG WAY Geometric 'T' Shield Emblem
 * Official vector emblem extracted from brand signboard/PDF.
 */
export const TogwayEmblem = ({
  size = 40,
  width,
  height,
  color = 'currentColor',
  className = '',
  style = {},
  ...props
}) => {
  const w = width || size;
  const h = height || (size * ${(emblemBBox.h / emblemBBox.w).toFixed(4)});

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${eViewBox}"
      width={w}
      height={h}
      fill={color}
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
      aria-label="TOG WAY Emblem"
      {...props}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="${emblemD}" />
    </svg>
  );
};

export default TogwayEmblem;
`;

const logoComponent = `import React from 'react';

/**
 * TOG WAY Official Logo (Shield Emblem + TOG WAY + UNISEX CLOTHING STORE)
 * 100% Vector SVG, responsive, transparent background.
 */
export const TogwayLogo = ({
  height = 54,
  width,
  color = 'currentColor',
  className = '',
  style = {},
  ...props
}) => {
  const h = height;
  const w = width || (height * ${(fullBBox.w / fullBBox.h).toFixed(4)});

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${fViewBox}"
      width={w}
      height={h}
      fill={color}
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
      aria-label="TOG WAY - Unisex Clothing Store"
      {...props}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="${fullD}" />
    </svg>
  );
};

export default TogwayLogo;
`;

// Also let's create a Brand Watermark component for the background
const watermarkComponent = `import React from 'react';
import { TogwayEmblem } from './TogwayEmblem';

/**
 * Fixed subtle background watermark featuring the geometric 'T' shield emblem.
 * Positioned fixed in background, non-intrusive 5-7% opacity, pointer-events none.
 */
export const BackgroundWatermark = ({ opacity = 0.055, color = '#111827' }) => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          width: 'clamp(320px, 48vw, 640px)',
          maxWidth: '90vw',
          opacity: opacity,
          transition: 'opacity 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'translateY(-2%)',
        }}
      >
        <TogwayEmblem
          width="100%"
          height="auto"
          color={color}
          style={{ width: '100%', height: 'auto', filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.02))' }}
        />
      </div>
    </div>
  );
};

export default BackgroundWatermark;
`;

fs.writeFileSync('frontend/src/components/common/TogwayEmblem.jsx', emblemComponent);
fs.writeFileSync('frontend/src/components/common/TogwayLogo.jsx', logoComponent);
fs.writeFileSync('frontend/src/components/common/BackgroundWatermark.jsx', watermarkComponent);

console.log('All brand assets and React components generated successfully!');
