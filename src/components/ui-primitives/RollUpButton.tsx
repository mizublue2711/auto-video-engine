import React from 'react';

export interface RollUpButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  target?: string;
  rel?: string;
  variant?: 'primary' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  brackets?: boolean;
  className?: string;
  title?: string;
}

const SIZE_CLASSES: Record<NonNullable<RollUpButtonProps['size']>, string> = {
  sm: 'h-9 px-3.5 text-[11px]',
  md: 'h-11 px-5 text-xs',
  lg: 'h-[54px] px-7 text-xs',
};

const VARIANT_CLASSES: Record<NonNullable<RollUpButtonProps['variant']>, string> = {
  primary: 'bg-[#F4F2EE] text-[#0A0A0B] border border-[#F4F2EE] hover:text-[#F4F2EE] hover:border-[#5322FF]',
  ghost: 'bg-[#111114]/65 text-[#F4F2EE] border border-white/[0.14] hover:border-[#5322FF] hover:text-[#F4F2EE] backdrop-blur-xl',
  accent: 'bg-[#5322FF] text-[#F4F2EE] border border-[#5322FF] hover:border-[#F4F2EE]',
};

/**
 * Capital-Ready Primitive 03: RollUpButton
 * Strict 0px radius CTA button with dual-layer vertical text roll and #5322FF hover fill sweep.
 * Zero project IP.
 */
export const RollUpButton: React.FC<RollUpButtonProps> = ({
  label,
  href,
  onClick,
  target,
  rel,
  variant = 'primary',
  size = 'md',
  icon,
  brackets = false,
  className = '',
  title,
}) => {
  const baseClasses = `btn-roll inline-flex items-center justify-center gap-2 font-mono font-semibold uppercase tracking-[0.09em] whitespace-nowrap shrink-0 cursor-pointer select-none ${
    SIZE_CLASSES[size]
  } ${VARIANT_CLASSES[variant]} ${brackets ? 'hud-brackets' : ''} ${className}`;

  const content = (
    <>
      <span aria-hidden="true" className="btn-roll__fill" />
      <span className="btn-roll__viewport">
        <span className="btn-roll__track">
          <span>{label}</span>
          <span aria-hidden="true">{label}</span>
        </span>
      </span>
      {icon && <span className="relative z-[1] flex items-center">{icon}</span>}
    </>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={baseClasses} title={title}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={baseClasses} title={title}>
      {content}
    </button>
  );
};
