import React from 'react';
import { TogwayLogo } from './TogwayLogo';

/**
 * Fixed subtle background watermark featuring the official TOG WAY Logo lockup:
 * - Geometric shield/T-shaped emblem at top
 * - "TOG WAY" brand typography directly underneath
 * - "UNISEX CLOTHING STORE" subtitle directly underneath
 * Matches exact font style, weight, spacing, and visual hierarchy from Togway SignBoard.pdf.
 * Color: #000000 (crisp solid black matching reference logo image).
 * High-visibility watermark opacity (22%) for strong contrast and clear readability.
 */
export const BackgroundWatermark = ({ opacity = 0.35, color = '#1a1a2e' }) => {
  return (
    <div
      className="site-background-watermark"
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
          width: 'clamp(240px, 28vw, 400px)',
          maxWidth: '85vw',
          opacity: opacity,
          transition: 'all 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'translateY(-2%)',
          filter: 'drop-shadow(0 6px 20px rgba(0, 0, 0, 0.12))',
        }}
      >
        <TogwayLogo
          width="100%"
          height="auto"
          color={color}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
      </div>
    </div>
  );
};

export default BackgroundWatermark;
