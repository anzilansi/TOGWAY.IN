import React from 'react';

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
  const h = height || (size * 1.0186);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="424.39 306.41 231.22 235.38"
      width={w}
      height={h}
      fill={color}
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
      aria-label="TOG WAY Emblem"
      {...props}
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M 556.40 353.27 L 556.30 417.31 L 523.30 417.75 L 523.30 353.27 L 470.14 353.18 C 456.14 354.22, 443.09 356.69, 428.44 360.10 L 428.39 310.41 C 443.62 314.03, 456.93 316.25, 471.75 317.22 L 609.75 317.19 L 651.61 310.53 L 651.54 360.15 C 636.49 356.56, 622.83 354.30, 608.36 353.16 Z M 556.00 519.99 L 539.96 537.79 L 523.59 520.26 L 523.69 429.84 L 556.34 429.83 Z M 501.90 501.00 L 470.22 470.02 L 470.16 429.87 L 502.12 429.79 Z M 608.05 469.99 L 576.57 501.24 L 576.06 429.81 L 607.95 429.84 Z M 502.05 373.60 L 502.09 417.75 L 469.38 417.78 L 469.34 373.63 Z M 576.03 374.02 L 608.69 374.02 L 608.69 417.35 L 576.03 417.35 Z" />
    </svg>
  );
};

export default TogwayEmblem;
