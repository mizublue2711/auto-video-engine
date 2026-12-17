import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface GsapScrollStageProps {
  children: React.ReactNode;
  id?: string;
  refreshKey?: string | number;
  animation?: 'reveal' | 'stagger' | 'none';
  staggerSelector?: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Capital-Ready Primitive 04: GsapScrollStage
 * GSAP ScrollTrigger wrapper scoped via gsap.context() with clean revert & refresh on refreshKey changes.
 * Automatically bypasses motion when reducedMotion or html.is-reduced is active. Zero project IP.
 */
export const GsapScrollStage: React.FC<GsapScrollStageProps> = ({
  children,
  id,
  refreshKey,
  animation = 'reveal',
  staggerSelector = '[data-gsap-item]',
  reducedMotion = false,
  className = '',
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || animation === 'none') return;

    const isReduced =
      reducedMotion ||
      (typeof document !== 'undefined' && document.documentElement.classList.contains('is-reduced'));

    if (isReduced) return;

    const ctx = gsap.context(() => {
      if (animation === 'stagger') {
        const targets = el.querySelectorAll(staggerSelector);
        if (targets.length > 0) {
          gsap.fromTo(
            targets,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      } else {
        gsap.fromTo(
          el,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, el);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [animation, staggerSelector, refreshKey, reducedMotion]);

  return (
    <div ref={stageRef} id={id} className={className}>
      {children}
    </div>
  );
};
