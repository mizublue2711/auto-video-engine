import React from 'react';

export interface ObsidianGlassHudFrameProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'nav' | 'header' | 'aside';
  bracketSize?: number;
  bracketColor?: string;
  accentGlow?: boolean;
  blur?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const BLUR_CLASS: Record<NonNullable<ObsidianGlassHudFrameProps['blur']>, string> = {
  sm: 'backdrop-blur-md',
  md: 'backdrop-blur-xl',
  lg: 'backdrop-blur-2xl',
};

/**
 * Capital-Ready Primitive 01: ObsidianGlassHudFrame
 * Strict 0px border-radius frosted obsidian glass panel framed by 1px hairlines
 * and 4 crisp technical HUD corner brackets. Zero project IP.
 */
export const ObsidianGlassHudFrame: React.FC<ObsidianGlassHudFrameProps> = ({
  as: Tag = 'div',
  bracketSize = 10,
  bracketColor = 'rgba(255, 255, 255, 0.34)',
  accentGlow = false,
  blur = 'md',
  className = '',
  style,
  children,
  ...rest
}) => {
  const bracketStyle: React.CSSProperties = {
    width: `${bracketSize}px`,
    height: `${bracketSize}px`,
    borderColor: bracketColor,
  };

  return (
    <Tag
      className={`relative rounded-none border border-white/[0.08] bg-[#111114]/60 ${BLUR_CLASS[blur]} shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_22px_60px_-24px_rgba(0,0,0,0.78)] ${
        accentGlow ? 'ring-1 ring-[#5322FF]/35' : ''
      } ${className}`}
      style={style}
      {...rest}
    >
      {/* 4 Technical HUD Corner Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -left-px z-10 border-t border-l"
        style={bracketStyle}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -right-px z-10 border-t border-r"
        style={bracketStyle}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -left-px z-10 border-b border-l"
        style={bracketStyle}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -right-px z-10 border-b border-r"
        style={bracketStyle}
      />
      {children}
    </Tag>
  );
};
