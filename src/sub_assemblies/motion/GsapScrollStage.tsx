import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export type GsapStageMode = 'intro-pin' | 'section-reveal' | 'scrub-layers' | 'progress-only';

export interface GsapScrollStageProps {
  children: React.ReactNode;
  mode?: GsapStageMode;
  progress?: number; // 0.0 -> 1.0 (nếu truyền sẽ chạy chế độ paused timeline + tl.seek)
  pin?: boolean; // Mặc định: true với 'intro-pin'
  scrub?: boolean | number; // Mặc định: 0.6
  start?: string; // Mặc định: 'top top'
  end?: string; // Mặc định: '+=150%'
  reducedMotion?: boolean; // Công tắc tắt chuyển động
  showMotionToggle?: boolean; // Mặc định: false
  syncHashReset?: boolean; // Tự động ctx.revert() & refresh khi đổi #hash
  resetKey?: string | number; // Key phụ để ép dọn dẹp & re-mount context
  onProgressChange?: (progress: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

interface StageTargets {
  hero: HTMLElement[];
  layers: HTMLElement[];
  copy: HTMLElement[];
  fallback: HTMLElement[];
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

let scrollTriggerRegistered = false;

function ensureScrollTriggerRegistered(): void {
  if (typeof window !== 'undefined' && !scrollTriggerRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    scrollTriggerRegistered = true;
  }
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function collectScopedTargets(
  containerEl: HTMLDivElement,
  contentEl: HTMLDivElement | null
): StageTargets {
  const hero = Array.from(
    containerEl.querySelectorAll<HTMLElement>('[data-gsap-stage="hero"]')
  );
  const layers = Array.from(
    containerEl.querySelectorAll<HTMLElement>('[data-gsap-stage="layer"]')
  );
  const copy = Array.from(
    containerEl.querySelectorAll<HTMLElement>('[data-gsap-stage="copy"]')
  );

  const hasTaggedTargets =
    hero.length > 0 || layers.length > 0 || copy.length > 0;

  const fallback =
    !hasTaggedTargets && contentEl
      ? Array.from(contentEl.children).filter(
          (node): node is HTMLElement => node instanceof HTMLElement
        )
      : [];

  return { hero, layers, copy, fallback };
}

function parseDepthFactor(element: HTMLElement, index: number): number {
  const raw = element.getAttribute('data-gsap-depth');
  if (raw !== null) {
    const parsed = Number.parseFloat(raw);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  const direction = index % 2 === 0 ? 1 : -1;
  return direction * (12 + (index + 1) * 7);
}

function populateStageTimeline(
  tl: gsap.core.Timeline,
  mode: GsapStageMode,
  targets: StageTargets
): void {
  if (mode === 'progress-only') {
    return;
  }

  const { hero, layers, copy, fallback } = targets;

  if (mode === 'intro-pin') {
    if (hero.length > 0) {
      tl.fromTo(
        hero,
        { scale: 0.9, opacity: 0.25, yPercent: 8 },
        { scale: 1, opacity: 1, yPercent: 0, duration: 0.55, ease: 'power2.out' },
        0
      );
    }

    if (layers.length > 0) {
      tl.fromTo(
        layers,
        {
          yPercent: (idx: number) => 16 + idx * 8,
          scale: 0.96,
          opacity: 0,
        },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
        },
        0.12
      );
    }

    if (copy.length > 0) {
      tl.fromTo(
        copy,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.07,
          ease: 'power3.out',
        },
        0.3
      );
    }

    if (fallback.length > 0) {
      tl.fromTo(
        fallback,
        { scale: 0.94, y: 24, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power2.out',
        },
        0
      );
    }

    return;
  }

  if (mode === 'section-reveal') {
    const orderedTargets =
      fallback.length > 0 ? fallback : [...hero, ...layers, ...copy];

    if (orderedTargets.length > 0) {
      tl.fromTo(
        orderedTargets,
        { y: 32, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
        },
        0
      );
    }

    return;
  }

  // mode === 'scrub-layers'
  if (hero.length > 0) {
    tl.fromTo(
      hero,
      { yPercent: -6, scale: 0.98 },
      { yPercent: 6, scale: 1.02, duration: 1, ease: 'none' },
      0
    );
  }

  if (layers.length > 0) {
    layers.forEach((layerEl, index) => {
      const shift = parseDepthFactor(layerEl, index);
      tl.fromTo(
        layerEl,
        { yPercent: -shift },
        { yPercent: shift, duration: 1, ease: 'none' },
        0
      );
    });
  }

  if (copy.length > 0) {
    tl.fromTo(
      copy,
      { yPercent: 10, opacity: 0.85 },
      { yPercent: -10, opacity: 1, duration: 1, ease: 'none' },
      0
    );
  }

  if (fallback.length > 0) {
    fallback.forEach((itemEl, index) => {
      const shift = parseDepthFactor(itemEl, index);
      tl.fromTo(
        itemEl,
        { yPercent: -shift * 0.65 },
        { yPercent: shift * 0.65, duration: 1, ease: 'none' },
        0
      );
    });
  }
}

export const GsapScrollStage: React.FC<GsapScrollStageProps> = ({
  children,
  mode = 'intro-pin',
  progress,
  pin,
  scrub,
  start,
  end = '+=150%',
  reducedMotion,
  showMotionToggle = false,
  syncHashReset = true,
  resetKey,
  onProgressChange,
  className,
  style,
}) => {
  const rawId = useId();
  const stageId = `cap-stage-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const onProgressChangeRef = useRef<((value: number) => void) | undefined>(
    onProgressChange
  );
  onProgressChangeRef.current = onProgressChange;

  const isDeterministic =
    typeof progress === 'number' && Number.isFinite(progress);

  const latestProgressRef = useRef<number>(
    isDeterministic ? clampProgress(progress) : 0
  );
  if (isDeterministic) {
    latestProgressRef.current = clampProgress(progress);
  }

  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(
    () => {
      if (typeof window === 'undefined' || !window.matchMedia) {
        return false;
      }
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  );

  const [userMotionOverride, setUserMotionOverride] = useState<boolean | null>(
    null
  );
  const [hashCycle, setHashCycle] = useState<number>(0);

  // Sync system prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemReducedMotion(event.matches);
    };

    setSystemReducedMotion(mediaQuery.matches);

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMediaChange);
      return () => {
        mediaQuery.removeEventListener('change', handleMediaChange);
      };
    }

    mediaQuery.addListener(handleMediaChange);
    return () => {
      mediaQuery.removeListener(handleMediaChange);
    };
  }, []);

  // Reset user override when external reducedMotion prop updates
  useEffect(() => {
    setUserMotionOverride(null);
  }, [reducedMotion]);

  // Listen to #hash navigation to cleanly revert & rebuild local GSAP context
  useEffect(() => {
    if (!syncHashReset || typeof window === 'undefined') {
      return;
    }

    const handleHashChange = () => {
      setHashCycle((prev) => prev + 1);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [syncHashReset]);

  const baseReducedMotion = Boolean(reducedMotion) || systemReducedMotion;
  const effectiveReducedMotion =
    userMotionOverride !== null ? userMotionOverride : baseReducedMotion;

  const resolvedPin =
    !isDeterministic &&
    !effectiveReducedMotion &&
    (pin !== undefined ? pin : mode === 'intro-pin');

  const resolvedStart =
    start !== undefined
      ? start
      : mode === 'section-reveal'
        ? 'top 80%'
        : 'top top';

  const resolvedScrub: boolean | number =
    scrub !== undefined ? scrub : mode === 'section-reveal' ? false : 0.6;

  // Primary GSAP Lifecycle Setup (Strictly Container-Scoped & Cleanup-Safe)
  useIsomorphicLayoutEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl) {
      return;
    }

    if (effectiveReducedMotion) {
      timelineRef.current = null;
      onProgressChangeRef.current?.(
        isDeterministic ? latestProgressRef.current : 1
      );
      return;
    }

    let rafId: number | null = null;
    const localTriggers: ScrollTrigger[] = [];

    const ctx = gsap.context(() => {
      const targets = collectScopedTargets(containerEl, contentRef.current);
      const tl = gsap.timeline({ paused: true });

      populateStageTimeline(tl, mode, targets);
      timelineRef.current = tl;

      if (isDeterministic) {
        const initialProgress = latestProgressRef.current;
        const duration = tl.duration();
        if (duration > 0) {
          tl.seek(initialProgress * duration);
        }
        onProgressChangeRef.current?.(initialProgress);
        return;
      }

      ensureScrollTriggerRegistered();

      if (resolvedScrub === false) {
        tl.eventCallback('onUpdate', () => {
          onProgressChangeRef.current?.(clampProgress(tl.progress()));
        });
      }

      const localTrigger = ScrollTrigger.create({
        trigger: containerEl,
        animation: mode === 'progress-only' ? undefined : tl,
        start: resolvedStart,
        end,
        pin: resolvedPin,
        pinSpacing: resolvedPin,
        scrub: resolvedScrub,
        toggleActions:
          resolvedScrub === false ? 'play none none reverse' : undefined,
        invalidateOnRefresh: true,
        anticipatePin: resolvedPin ? 1 : 0,
        onUpdate: (self) => {
          if (resolvedScrub !== false) {
            onProgressChangeRef.current?.(clampProgress(self.progress));
          }
        },
      });

      localTriggers.push(localTrigger);

      if (typeof window !== 'undefined') {
        rafId = window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      }
    }, containerRef);

    return () => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(rafId);
      }
      localTriggers.forEach((triggerInstance) => {
        triggerInstance.kill();
      });
      timelineRef.current = null;
      ctx.revert();
    };
  }, [
    mode,
    isDeterministic,
    resolvedPin,
    resolvedScrub,
    resolvedStart,
    end,
    effectiveReducedMotion,
    resetKey,
    hashCycle,
  ]);

  // Deterministic Remotion Seek Sync (Zero Context Rebuild Per Frame)
  useIsomorphicLayoutEffect(() => {
    if (!isDeterministic) {
      return;
    }

    const clamped = clampProgress(progress as number);
    latestProgressRef.current = clamped;

    if (effectiveReducedMotion) {
      onProgressChangeRef.current?.(clamped);
      return;
    }

    const tl = timelineRef.current;
    if (tl) {
      const duration = tl.duration();
      if (duration > 0) {
        tl.seek(clamped * duration);
      }
    }

    onProgressChangeRef.current?.(clamped);
  }, [progress, isDeterministic, effectiveReducedMotion]);

  const handleToggleReducedMotion = useCallback(() => {
    setUserMotionOverride((prev) => {
      const current = prev !== null ? prev : baseReducedMotion;
      return !current;
    });
  }, [baseReducedMotion]);

  const rootStyle: React.CSSProperties = {
    position: 'relative',
    isolation: 'isolate',
    overflow: 'clip',
    backgroundColor: 'var(--cap-bg, #070708)',
    color: 'var(--cap-text, #f5f5f7)',
    borderRadius: 'var(--cap-radius, 16px)',
    border: '1px solid var(--cap-border, rgba(255, 255, 255, 0.12))',
    ...style,
  };

  const toggleButtonStyle: React.CSSProperties = {
    position: 'absolute',
    top: '14px',
    right: '14px',
    zIndex: 'var(--cap-z-overlay, 20)' as React.CSSProperties['zIndex'],
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '7px 12px',
    borderRadius: '9999px',
    border: `1px solid ${
      effectiveReducedMotion
        ? 'var(--cap-border, rgba(255, 255, 255, 0.12))'
        : 'var(--cap-accent, #5322ff)'
    }`,
    backgroundColor: effectiveReducedMotion
      ? 'var(--cap-surface, #101014)'
      : 'var(--cap-accent-soft, rgba(83, 34, 255, 0.22))',
    color: effectiveReducedMotion
      ? 'var(--cap-text-muted, rgba(245, 245, 247, 0.68))'
      : 'var(--cap-text, #f5f5f7)',
    fontSize: '12px',
    fontWeight: 500,
    lineHeight: 1,
    letterSpacing: '0.02em',
    cursor: 'pointer',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  };

  const statusDotStyle: React.CSSProperties = {
    width: '7px',
    height: '7px',
    borderRadius: '9999px',
    backgroundColor: effectiveReducedMotion
      ? 'var(--cap-text-muted, rgba(245, 245, 247, 0.68))'
      : 'var(--cap-accent, #5322ff)',
    flexShrink: 0,
  };

  return (
    <div
      ref={containerRef}
      className={className}
      style={rootStyle}
      data-cap-stage-id={stageId}
      data-cap-stage-mode={mode}
      data-cap-deterministic={isDeterministic ? 'true' : 'false'}
      data-cap-reduced-motion={effectiveReducedMotion ? 'true' : 'false'}
    >
      <style>{`
        [data-cap-stage-id="${stageId}"][data-cap-reduced-motion="true"] [data-gsap-stage],
        [data-cap-stage-id="${stageId}"][data-cap-reduced-motion="true"] [data-cap-stage-content] > * {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
        }
        [data-cap-stage-id="${stageId}"] [data-cap-motion-toggle]:focus-visible {
          outline: 2px solid var(--cap-focus-ring, rgba(83, 34, 255, 0.65));
          outline-offset: 2px;
        }
      `}</style>

      {showMotionToggle && (
        <button
          type="button"
          data-cap-motion-toggle=""
          aria-pressed={effectiveReducedMotion}
          aria-label={
            effectiveReducedMotion
              ? 'Motion Reduced active. Activate kinetic motion'
              : 'Kinetic motion active. Enable Motion Reduced'
          }
          onClick={handleToggleReducedMotion}
          style={toggleButtonStyle}
        >
          <span aria-hidden="true" style={statusDotStyle} />
          <span>
            {effectiveReducedMotion ? 'Motion Reduced' : 'Kinetic Motion'}
          </span>
        </button>
      )}

      <div
        ref={contentRef}
        data-cap-stage-content=""
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

GsapScrollStage.displayName = 'GsapScrollStage';

export default GsapScrollStage;