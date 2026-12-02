const fs = require('fs');

function parsePdfStreamToSvg(streamText, width = 1080, height = 1080) {
  const tokens = streamText.trim().split(/\s+/);
  let stack = [];
  let svgElements = [];
  let emblemElements = [];
  let textElements = [];
  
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

  let currentPath = '';
  let fillColor = 'currentColor';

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
      currentPath += `M ${x} ${y} `;
    } else if (t === 'l') {
      const y = parseFloat(stack.pop());
      const x = parseFloat(stack.pop());
      currentPath += `L ${x} ${y} `;
    } else if (t === 'c') {
      const y3 = parseFloat(stack.pop());
      const x3 = parseFloat(stack.pop());
      const y2 = parseFloat(stack.pop());
      const x2 = parseFloat(stack.pop());
      const y1 = parseFloat(stack.pop());
      const x1 = parseFloat(stack.pop());
      currentPath += `C ${x1} ${y1}, ${x2} ${y2}, ${x3} ${y3} `;
    } else if (t === 'h') {
      currentPath += 'Z ';
    } else if (t === 're') {
      const h = parseFloat(stack.pop());
      const w = parseFloat(stack.pop());
      const y = parseFloat(stack.pop());
      const x = parseFloat(stack.pop());
      currentPath += `M ${x} ${y} h ${w} v ${h} h ${-w} Z `;
    } else if (t === 'f' || t === 'f*') {
      if (currentPath.trim()) {
        const mat = currentMatrixStack[currentMatrixStack.length - 1];
        const isIdentity = (mat[0] === 1 && mat[1] === 0 && mat[2] === 0 && mat[3] === 1 && mat[4] === 0 && mat[5] === 0);
        const transformAttr = isIdentity ? '' : ` transform="matrix(${mat.join(' ')})"`;
        const pathElem = `<path d="${currentPath.trim()}" fill="${fillColor}"${transformAttr} />`;
        svgElements.push(pathElem);
        
        // Let's also categorize based on Y position (emblem is at upper half in PDF y > 500)
        // mat[5] is the Y translation
        if (mat[5] > 500) {
          emblemElements.push(pathElem);
        } else {
          textElements.push(pathElem);
        }
        currentPath = '';
      }
    } else if (t === 'W' || t === 'n' || t === 'gs' || t === 'BDC' || t === 'EMC') {
      if (t === 'n') {
        currentPath = '';
      }
      stack = [];
    } else {
      stack.push(t);
    }
  }

  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
  <g transform="matrix(1 0 0 -1 0 ${height})">
    ${svgElements.join('\n    ')}
  </g>
</svg>`;

  const emblemSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
  <g transform="matrix(1 0 0 -1 0 ${height})">
    ${emblemElements.join('\n    ')}
  </g>
</svg>`;

  return { fullSvg, emblemSvg, svgElements, emblemElements, textElements };
}

const content = fs.readFileSync('stream_2.txt', 'utf8');
const result = parsePdfStreamToSvg(content, 1080, 1080);
fs.writeFileSync('togway_logo_raw.svg', result.fullSvg);
fs.writeFileSync('togway_emblem_raw.svg', result.emblemSvg);
console.log('Saved togway_logo_raw.svg and togway_emblem_raw.svg');
console.log('Total SVG elements:', result.svgElements.length);
console.log('Emblem elements:', result.emblemElements.length);
console.log('Text elements:', result.textElements.length);
