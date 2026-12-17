import React from 'react';

export interface FilmGrainOverlayProps {
  opacity?: number;
  disabled?: boolean;
  zIndex?: number;
}

/**
 * Capital-Ready Primitive 05: FilmGrainOverlay
 * Toggleable inline SVG fractal-noise atmospheric overlay. Zero external asset dependency, zero project IP.
 */
export const FilmGrainOverlay: React.FC<FilmGrainOverlayProps> = ({
  opacity = 0.035,
  disabled = false,
  zIndex = 105,
}) => {
  if (disabled) return null;

  return (
    <div
      aria-hidden="true"
      className="film-grain-layer pointer-events-none fixed inset-0 mix-blend-overlay"
      style={{ opacity, zIndex }}
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <filter id="obsidian-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#obsidian-film-grain)" />
      </svg>
    </div>
  );
};
