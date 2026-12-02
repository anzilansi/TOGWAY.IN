const fs = require('fs');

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

// Transform point (x, y) by matrix M, and also flip Y for SVG (y_svg = 1080 - y_pdf)
function transformPoint(x, y, mat) {
  const px = mat[0] * x + mat[2] * y + mat[4];
  const py = mat[1] * x + mat[3] * y + mat[5];
  // SVG y flip with height 1080
  return [px, 1080 - py];
}

let currentCommands = []; // array of { op, coords }
let fillColor = '#000000';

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
    const b = parseFloat(stack.pop());
    const g = parseFloat(stack.pop());
    const r = parseFloat(stack.pop());
    fillColor = (r === 0 && g === 0 && b === 0) ? '#000000' : `rgb(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)})`;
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
      // Convert commands to transformed SVG path string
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
      
      paths.push({
        d: d.trim(),
        fill: fillColor,
        bbox: { minX, minY, maxX, maxY },
        isEmblem: minY < 550 // In SVG coordinates (0 at top), emblem is at top (y: 300 - 550)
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

console.log('Total paths found:', paths.length);
let emblemMinX = Infinity, emblemMinY = Infinity, emblemMaxX = -Infinity, emblemMaxY = -Infinity;
let fullMinX = Infinity, fullMinY = Infinity, fullMaxX = -Infinity, fullMaxY = -Infinity;

paths.forEach((p, idx) => {
  fullMinX = Math.min(fullMinX, p.bbox.minX);
  fullMaxX = Math.max(fullMaxX, p.bbox.maxX);
  fullMinY = Math.min(fullMinY, p.bbox.minY);
  fullMaxY = Math.max(fullMaxY, p.bbox.maxY);
  
  if (p.isEmblem) {
    emblemMinX = Math.min(emblemMinX, p.bbox.minX);
    emblemMaxX = Math.max(emblemMaxX, p.bbox.maxX);
    emblemMinY = Math.min(emblemMinY, p.bbox.minY);
    emblemMaxY = Math.max(emblemMaxY, p.bbox.maxY);
  }
  console.log(`Path ${idx}: isEmblem=${p.isEmblem}, bbox=[${p.bbox.minX.toFixed(1)}, ${p.bbox.minY.toFixed(1)}, ${p.bbox.maxX.toFixed(1)}, ${p.bbox.maxY.toFixed(1)}]`);
});

console.log('Emblem BBox:', { emblemMinX, emblemMinY, emblemMaxX, emblemMaxY, w: emblemMaxX - emblemMinX, h: emblemMaxY - emblemMinY });
console.log('Full BBox:', { fullMinX, fullMinY, fullMaxX, fullMaxY, w: fullMaxX - fullMinX, h: fullMaxY - fullMinY });

// 1. Generate Clean Shield Emblem SVG (viewBox fitted exactly with subtle padding)
const emblemPadding = 10;
const eW = (emblemMaxX - emblemMinX) + emblemPadding * 2;
const eH = (emblemMaxY - emblemMinY) + emblemPadding * 2;
const emblemPaths = paths.filter(p => p.isEmblem).map(p => `  <path d="${p.d}" />`).join('\n');

const emblemSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(emblemMinX - emblemPadding).toFixed(2)} ${(emblemMinY - emblemPadding).toFixed(2)} ${eW.toFixed(2)} ${eH.toFixed(2)}" fill="currentColor">
${emblemPaths}
</svg>`;

// 2. Generate Full Stacked Logo SVG (Emblem + TOG WAY + UNISEX CLOTHING STORE)
const fullPadding = 15;
const fW = (fullMaxX - fullMinX) + fullPadding * 2;
const fH = (fullMaxY - fullMinY) + fullPadding * 2;
const fullPaths = paths.map(p => `  <path d="${p.d}" />`).join('\n');

const fullLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(fullMinX - fullPadding).toFixed(2)} ${(fullMinY - fullPadding).toFixed(2)} ${fW.toFixed(2)} ${fH.toFixed(2)}" fill="currentColor">
${fullPaths}
</svg>`;

fs.writeFileSync('frontend/public/images/togway_emblem.svg', emblemSvg);
fs.writeFileSync('frontend/public/images/togway_logo.svg', fullLogoSvg);
// Also save to root public or assets for live server
fs.writeFileSync('public/images/togway_emblem.svg', emblemSvg, { flag: 'w' });
fs.writeFileSync('public/images/togway_logo.svg', fullLogoSvg, { flag: 'w' });
fs.writeFileSync('assets/togway_emblem.svg', emblemSvg);
fs.writeFileSync('assets/togway_logo.svg', fullLogoSvg);

console.log('Successfully written clean SVGs!');
