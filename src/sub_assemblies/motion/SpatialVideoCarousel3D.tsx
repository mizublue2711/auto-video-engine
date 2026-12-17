import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

export type CarouselAspectRatio = '16:9' | '9:16' | '1:1' | '4:5';
export type SpatialLayoutMode = 'coverflow' | 'orbit';

export interface SpatialOrbitConfig {
  enabled?: boolean;            // Enable continuous 360° auto-orbit
  speedDegPerSec?: number;      // Default: 15 (smooth exhibition pace)
  radiusPx?: number;            // 3D ring Z-radius (responsive-clamped on mobile)
  pauseOnHover?: boolean;       // Default: true (ease to pause on pointer hover/focus)
  snapOnSelect?: boolean;       // Default: true (smoothly rotate clicked card to front 0°)
  reducedMotion?: boolean;      // Stop auto-orbit when Motion: Reduced is active
}

export interface SpatialVideoCarouselItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  tag?: string;
  aspectRatio: CarouselAspectRatio;
  themeColor?: string;
  mediaType?: 'video' | 'player';
  videoSrc?: string;
  posterUrl?: string;
}

export interface SpatialVideoCarousel3DProps {
  items: SpatialVideoCarouselItem[];
  activeIndex?: number;
  defaultIndex?: number;
  progress?: number;
  onSelect?: (index: number, item: SpatialVideoCarouselItem) => void;
  renderPlayer?: (item: SpatialVideoCarouselItem, isActive: boolean) => React.ReactNode;
  renderOverlay?: (item: SpatialVideoCarouselItem, isActive: boolean) => React.ReactNode;
  syncHash?: boolean;
  loop?: boolean;
  perspectivePx?: number;
  stageHeightPx?: number;
  showControls?: boolean;
  layoutMode?: SpatialLayoutMode;
  orbitConfig?: SpatialOrbitConfig;
  orbitAngleDeg?: number;
  onOrbitAngleChange?: (angleDeg: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

const ASPECT_RATIO_VALUES: Record<CarouselAspectRatio, number> = {
  '16:9': 16 / 9,
  '9:16': 9 / 16,
  '1:1': 1,
  '4:5': 4 / 5,
};

const MAX_THEME_SHADOW_ALPHA = 0.14;
const DEFAULT_ACCENT_HEX = '#5322ff';
const MOTION_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';
const DRAG_ACTIVATION_THRESHOLD_PX = 8;
const FLICK_VELOCITY_THRESHOLD = 0.35; // px / ms

const DEFAULT_FALLBACK_ITEMS: SpatialVideoCarouselItem[] = [
  {
    id: 'spatial-item-01',
    slug: 'spatial-study-01',
    title: 'Spatial Frame 01',
    subtitle: 'Widescreen sequence placeholder',
    tag: '01 // 16:9',
    aspectRatio: '16:9',
    themeColor: '#5322ff',
    mediaType: 'video',
  },
  {
    id: 'spatial-item-02',
    slug: 'spatial-study-02',
    title: 'Spatial Frame 02',
    subtitle: 'Vertical reel placeholder',
    tag: '02 // 9:16',
    aspectRatio: '9:16',
    themeColor: '#22c55e',
    mediaType: 'video',
  },
  {
    id: 'spatial-item-03',
    slug: 'spatial-study-03',
    title: 'Spatial Frame 03',
    subtitle: 'Square composition placeholder',
    tag: '03 // 1:1',
    aspectRatio: '1:1',
    themeColor: '#38bdf8',
    mediaType: 'video',
  },
  {
    id: 'spatial-item-04',
    slug: 'spatial-study-04',
    title: 'Spatial Frame 04',
    subtitle: 'Editorial portrait placeholder',
    tag: '04 // 4:5',
    aspectRatio: '4:5',
    themeColor: '#f59e0b',
    mediaType: 'video',
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeIndex(index: number, count: number, loop: boolean): number {
  if (count <= 0) return 0;
  if (loop) {
    return ((index % count) + count) % count;
  }
  return clamp(index, 0, count - 1);
}

function getSignedOffset(
  itemIndex: number,
  virtualIndex: number,
  count: number,
  loop: boolean
): number {
  const rawDelta = itemIndex - virtualIndex;
  if (!loop || count <= 2) {
    return rawDelta;
  }
  const half = count / 2;
  return ((((rawDelta + half) % count) + count) % count) - half;
}

function parseHexToRgb(hex?: string): [number, number, number] {
  const fallback: [number, number, number] = [83, 34, 255];
  if (!hex || typeof hex !== 'string') return fallback;

  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return [r, g, b];
  }

  if (/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return [r, g, b];
  }

  return fallback;
}

function hexToRgba(hex: string | undefined, alpha: number): string {
  const [r, g, b] = parseHexToRgb(hex ?? DEFAULT_ACCENT_HEX);
  const safeAlpha = Number(clamp(alpha, 0, 1).toFixed(3));
  return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
}

function buildActiveCardShadow(themeColor?: string): string {
  const primaryGlow = hexToRgba(
    themeColor,
    Math.min(0.13, MAX_THEME_SHADOW_ALPHA)
  );
  const ambientGlow = hexToRgba(
    themeColor,
    Math.min(0.08, MAX_THEME_SHADOW_ALPHA)
  );
  return `0 28px 64px -14px ${primaryGlow}, 0 0 28px 0 ${ambientGlow}`;
}

function normalizeSignedDeg(deg: number): number {
  const wrapped = ((((deg + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 ? 180 : wrapped;
}

function computeCardDimensions(
  aspectRatio: CarouselAspectRatio,
  stageHeight: number,
  containerWidth: number,
  isOrbitMode = false
): { width: number; height: number } {
  const ratio = ASPECT_RATIO_VALUES[aspectRatio] ?? 16 / 9;
  const maxCardWidth = isOrbitMode
    ? Math.max(180, Math.min(containerWidth * 0.58, stageHeight * 1.48, 620))
    : Math.max(180, Math.min(containerWidth * 0.78, stageHeight * 1.72, 820));
  const maxCardHeight = Math.max(180, stageHeight);

  let height = maxCardHeight;
  let width = height * ratio;

  if (width > maxCardWidth) {
    width = maxCardWidth;
    height = width / ratio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

function readHashSlug(): string | null {
  if (typeof window === 'undefined') return null;
  const rawHash = window.location.hash.replace(/^#/, '').trim();
  if (!rawHash) return null;
  try {
    return decodeURIComponent(rawHash);
  } catch {
    return rawHash;
  }
}

function writeHashSlug(slug: string): void {
  if (typeof window === 'undefined' || !slug) return;
  const nextHash = `#${encodeURIComponent(slug)}`;
  if (window.location.hash === nextHash) return;
  try {
    window.history.replaceState(null, '', nextHash);
  } catch {
    // Ignore SecurityError in sandboxed contexts
  }
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'button, a, input, textarea, select, [role="button"], [data-carousel-interactive="true"]'
    )
  );
}

interface PlaceholderVisualProps {
  item: SpatialVideoCarouselItem;
  isActive: boolean;
}

const PlaceholderVisual: React.FC<PlaceholderVisualProps> = ({
  item,
  isActive,
}) => {
  const accentSoft = hexToRgba(item.themeColor, isActive ? 0.14 : 0.08);
  const accentLine = hexToRgba(item.themeColor, isActive ? 0.34 : 0.16);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: 'var(--cap-bg-surface, #101014)',
        backgroundImage: `radial-gradient(circle at 50% 38%, ${accentSoft} 0%, transparent 66%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.45,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <pattern
            id={`cap-grid-${item.id}`}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="320" height="320" fill={`url(#cap-grid-${item.id})`} />
        <circle
          cx="160"
          cy="160"
          r="54"
          fill="none"
          stroke={accentLine}
          strokeWidth="1"
        />
        <line
          x1="136"
          y1="160"
          x2="184"
          y2="160"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />
        <line
          x1="160"
          y1="136"
          x2="160"
          y2="184"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />
      </svg>

      <span
        style={{
          position: 'relative',
          zIndex: 1,
          fontFamily:
            'var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)',
          fontSize: '11px',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: 'var(--cap-text-secondary, rgba(245, 245, 247, 0.62))',
          padding: '6px 12px',
          borderRadius: '999px',
          border: '1px solid var(--cap-border-subtle, rgba(255, 255, 255, 0.12))',
          backgroundColor: 'rgba(7, 7, 8, 0.56)',
        }}
      >
        {item.aspectRatio}
      </span>
    </div>
  );
};

interface DefaultCardOverlayProps {
  item: SpatialVideoCarouselItem;
  isActive: boolean;
}

const DefaultCardOverlay: React.FC<DefaultCardOverlayProps> = ({
  item,
  isActive,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 18px',
        pointerEvents: 'none',
        background: isActive
          ? 'linear-gradient(180deg, rgba(7,7,8,0.28) 0%, rgba(7,7,8,0) 28%, rgba(7,7,8,0) 64%, rgba(7,7,8,0.78) 100%)'
          : 'linear-gradient(180deg, rgba(7,7,8,0.34) 0%, rgba(7,7,8,0.52) 100%)',
        transition: `opacity 360ms ${MOTION_EASING}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        {item.tag ? (
          <span
            style={{
              fontFamily:
                'var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)',
              fontSize: '10px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: isActive
                ? 'var(--cap-text-primary, #f5f5f7)'
                : 'var(--cap-text-secondary, rgba(245, 245, 247, 0.62))',
              backgroundColor: 'rgba(7, 7, 8, 0.58)',
              border:
                '1px solid var(--cap-border-subtle, rgba(255, 255, 255, 0.12))',
              borderRadius: '999px',
              padding: '4px 10px',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
          >
            {item.tag}
          </span>
        ) : (
          <span />
        )}

        <span
          style={{
            fontFamily:
              'var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)',
            fontSize: '10px',
            letterSpacing: '0.12em',
            color: 'var(--cap-text-secondary, rgba(245, 245, 247, 0.62))',
            backgroundColor: 'rgba(7, 7, 8, 0.52)',
            border:
              '1px solid var(--cap-border-subtle, rgba(255, 255, 255, 0.12))',
            borderRadius: '6px',
            padding: '3px 7px',
          }}
        >
          {item.aspectRatio}
        </span>
      </div>

      <div
        style={{
          opacity: isActive ? 1 : 0.72,
          transform: isActive ? 'translateY(0px)' : 'translateY(4px)',
          transition: `opacity 360ms ${MOTION_EASING}, transform 360ms ${MOTION_EASING}`,
        }}
      >
        <div
          style={{
            fontFamily:
              'var(--cap-font-display, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
            fontSize: '15px',
            fontWeight: 600,
            letterSpacing: '-0.015em',
            lineHeight: 1.25,
            color: 'var(--cap-text-primary, #f5f5f7)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {item.title}
        </div>
        {item.subtitle ? (
          <div
            style={{
              marginTop: '3px',
              fontFamily:
                'var(--cap-font-display, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
              fontSize: '12px',
              lineHeight: 1.35,
              color: 'var(--cap-text-secondary, rgba(245, 245, 247, 0.62))',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {item.subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const SpatialVideoCarousel3D: React.FC<SpatialVideoCarousel3DProps> = ({
  items,
  activeIndex: controlledActiveIndex,
  defaultIndex = 0,
  progress,
  onSelect,
  renderPlayer,
  renderOverlay,
  syncHash = true,
  loop = true,
  perspectivePx = 1200,
  stageHeightPx = 460,
  showControls = true,
  layoutMode = 'coverflow',
  orbitConfig,
  orbitAngleDeg: controlledOrbitAngleDeg,
  onOrbitAngleChange,
  className,
  style,
}) => {
  const safeItems = useMemo(
    () => (items && items.length > 0 ? items : DEFAULT_FALLBACK_ITEMS),
    [items]
  );
  const count = safeItems.length;

  const isDeterministic =
    typeof progress === 'number' && Number.isFinite(progress);
  const isControlled = controlledActiveIndex !== undefined;
  const isOrbitMode = layoutMode === 'orbit';
  const isOrbitAngleControlled =
    typeof controlledOrbitAngleDeg === 'number' &&
    Number.isFinite(controlledOrbitAngleDeg);

  const scopeIdRaw = useId();
  const scopeClass = useMemo(
    () => `cap-svc3d-${scopeIdRaw.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [scopeIdRaw]
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const hasInteractedOrMountedRef = useRef<boolean>(false);

  const [containerWidth, setContainerWidth] = useState<number>(1120);
  const [prefersReducedMotion, setPrefersReducedMotion] =
    useState<boolean>(false);

  const [internalIndex, setInternalIndex] = useState<number>(() => {
    if (syncHash && !isControlled && !isDeterministic) {
      const slugFromHash = readHashSlug();
      if (slugFromHash) {
        const matchedIdx = safeItems.findIndex(
          (item) => item.slug === slugFromHash
        );
        if (matchedIdx !== -1) {
          return matchedIdx;
        }
      }
    }
    return normalizeIndex(defaultIndex, count, loop);
  });

  // 3D Orbital Ring state & refs
  const stepDeg = count > 0 ? 360 / count : 360;
  const initialOrbitAngle = useMemo(() => {
    const initIdx = isControlled
      ? normalizeIndex(controlledActiveIndex as number, count, true)
      : normalizeIndex(defaultIndex, count, true);
    return -initIdx * (count > 0 ? 360 / count : 360);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [internalOrbitAngleDeg, setInternalOrbitAngleDeg] =
    useState<number>(initialOrbitAngle);
  const orbitAngleRef = useRef<number>(
    isOrbitAngleControlled
      ? (controlledOrbitAngleDeg as number)
      : initialOrbitAngle
  );
  const [isOrbitHovered, setIsOrbitHovered] = useState<boolean>(false);
  const isOrbitHoveredRef = useRef<boolean>(false);
  const isOrbitFocusedRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const orbitLockedRef = useRef<boolean>(false);
  const snapTargetDegRef = useRef<number | null>(null);
  const velocityFactorRef = useRef<number>(1);
  const onOrbitAngleChangeRef = useRef(onOrbitAngleChange);
  onOrbitAngleChangeRef.current = onOrbitAngleChange;
  const prevControlledIndexRef = useRef<number | undefined>(controlledActiveIndex);

  const effectiveOrbitAngleDeg = isOrbitAngleControlled
    ? (controlledOrbitAngleDeg as number)
    : internalOrbitAngleDeg;

  useEffect(() => {
    if (isOrbitAngleControlled) {
      orbitAngleRef.current = controlledOrbitAngleDeg as number;
    }
  }, [isOrbitAngleControlled, controlledOrbitAngleDeg]);

  const effectiveReducedMotion =
    Boolean(orbitConfig?.reducedMotion) || prefersReducedMotion;
  const orbitEnabled =
    isOrbitMode &&
    !isDeterministic &&
    count > 1 &&
    (orbitConfig?.enabled ?? true) &&
    !effectiveReducedMotion;
  const orbitSpeedDegPerSec = orbitConfig?.speedDegPerSec ?? 15;
  const orbitPauseOnHover = orbitConfig?.pauseOnHover ?? true;
  const orbitSnapOnSelect = orbitConfig?.snapOnSelect ?? true;

  // Pointer drag state
  const [dragDeltaIndex, setDragDeltaIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const pointerStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    isTracking: boolean;
    didDrag: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    isTracking: false,
    didDrag: false,
  });

  // Keep internalIndex within bounds when items length changes
  useEffect(() => {
    setInternalIndex((prev) => normalizeIndex(prev, count, loop));
  }, [count, loop]);

  // Measure container width responsively
  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof window === 'undefined') return;

    const updateWidth = () => {
      const nextWidth = node.clientWidth || window.innerWidth;
      setContainerWidth(nextWidth);
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) {
          setContainerWidth(entry.contentRect.width);
        }
      });
      observer.observe(node);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleChange();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  // Resolve virtual (continuous) index and discrete active index
  const { virtualIndex, resolvedActiveIndex } = useMemo(() => {
    if (isDeterministic) {
      const clampedProgress = clamp(progress as number, 0, 1);
      const vIdx = count > 1 ? clampedProgress * (count - 1) : 0;
      const aIdx = normalizeIndex(Math.round(vIdx), count, false);
      return { virtualIndex: vIdx, resolvedActiveIndex: aIdx };
    }

    if (isOrbitMode && count > 0) {
      let bestIdx = 0;
      let bestAbsDeg = Infinity;
      for (let i = 0; i < count; i += 1) {
        const signed = normalizeSignedDeg(i * stepDeg + effectiveOrbitAngleDeg);
        const absDeg = Math.abs(signed);
        if (absDeg < bestAbsDeg) {
          bestAbsDeg = absDeg;
          bestIdx = i;
        }
      }
      return { virtualIndex: bestIdx, resolvedActiveIndex: bestIdx };
    }

    const baseIdx = isControlled
      ? normalizeIndex(controlledActiveIndex as number, count, loop)
      : normalizeIndex(internalIndex, count, loop);

    const vIdx = baseIdx + dragDeltaIndex;
    return { virtualIndex: vIdx, resolvedActiveIndex: baseIdx };
  }, [
    isDeterministic,
    progress,
    isOrbitMode,
    count,
    stepDeg,
    effectiveOrbitAngleDeg,
    isControlled,
    controlledActiveIndex,
    internalIndex,
    loop,
    dragDeltaIndex,
  ]);

  const activeItem = safeItems[resolvedActiveIndex] ?? safeItems[0];

  const commitOrbitAngle = useCallback(
    (nextAngle: number) => {
      orbitAngleRef.current = nextAngle;
      if (!isOrbitAngleControlled) {
        setInternalOrbitAngleDeg(nextAngle);
      }
      onOrbitAngleChangeRef.current?.(nextAngle);
    },
    [isOrbitAngleControlled]
  );

  // Sync controlled activeIndex changes into orbital ring snap target
  useEffect(() => {
    if (!isOrbitMode || !isControlled || isDeterministic || count <= 0) return;
    const prev = prevControlledIndexRef.current;
    prevControlledIndexRef.current = controlledActiveIndex;
    if (prev === controlledActiveIndex) return;

    const targetIdx = normalizeIndex(controlledActiveIndex as number, count, true);
    if (targetIdx === resolvedActiveIndex && snapTargetDegRef.current === null) {
      return;
    }
    const desired = -targetIdx * stepDeg;
    const delta = normalizeSignedDeg(desired - orbitAngleRef.current);
    const targetAngle = orbitAngleRef.current + delta;

    if (effectiveReducedMotion || !orbitSnapOnSelect) {
      snapTargetDegRef.current = null;
      commitOrbitAngle(targetAngle);
    } else {
      snapTargetDegRef.current = targetAngle;
    }
  }, [
    isOrbitMode,
    isControlled,
    isDeterministic,
    count,
    controlledActiveIndex,
    resolvedActiveIndex,
    stepDeg,
    effectiveReducedMotion,
    orbitSnapOnSelect,
    commitOrbitAngle,
  ]);

  // Continuous 360° Orbital rAF loop (auto-orbit + hover deceleration + snap easing)
  useEffect(() => {
    if (!isOrbitMode || isDeterministic || typeof window === 'undefined') return;

    let rafId: number | null = null;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const currentAngle = orbitAngleRef.current;
      const snapTarget = snapTargetDegRef.current;

      if (snapTarget !== null && !isDraggingRef.current) {
        const diff = snapTarget - currentAngle;
        if (Math.abs(diff) < 0.08) {
          snapTargetDegRef.current = null;
          commitOrbitAngle(snapTarget);
        } else {
          const ease = 1 - Math.exp(-8.5 * dt);
          commitOrbitAngle(currentAngle + diff * ease);
        }
      } else if (orbitEnabled && !isDraggingRef.current) {
        const shouldPause =
          orbitLockedRef.current ||
          (orbitPauseOnHover &&
            (isOrbitHoveredRef.current || isOrbitFocusedRef.current));
        const targetVel = shouldPause ? 0 : 1;
        const velEase = 1 - Math.exp(-6.5 * dt);
        velocityFactorRef.current +=
          (targetVel - velocityFactorRef.current) * velEase;

        if (velocityFactorRef.current > 0.002) {
          const nextAngle =
            currentAngle - orbitSpeedDegPerSec * velocityFactorRef.current * dt;
          commitOrbitAngle(nextAngle);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    isOrbitMode,
    isDeterministic,
    orbitEnabled,
    orbitPauseOnHover,
    orbitSpeedDegPerSec,
    commitOrbitAngle,
  ]);

  const selectIndex = useCallback(
    (nextRawIndex: number) => {
      if (isDeterministic || count <= 0) return;
      const nextIndex = normalizeIndex(nextRawIndex, count, isOrbitMode ? true : loop);
      const nextItem = safeItems[nextIndex];
      if (!nextItem) return;

      if (isOrbitMode) {
        orbitLockedRef.current = true;
        const desired = -nextIndex * stepDeg;
        const delta = normalizeSignedDeg(desired - orbitAngleRef.current);
        const targetAngle = orbitAngleRef.current + delta;
        if (effectiveReducedMotion || !orbitSnapOnSelect) {
          snapTargetDegRef.current = null;
          commitOrbitAngle(targetAngle);
        } else {
          snapTargetDegRef.current = targetAngle;
        }
      } else if (!isControlled) {
        setInternalIndex(nextIndex);
      }

      if (syncHash) {
        writeHashSlug(nextItem.slug);
      }

      onSelect?.(nextIndex, nextItem);
    },
    [
      isDeterministic,
      count,
      isOrbitMode,
      loop,
      safeItems,
      stepDeg,
      effectiveReducedMotion,
      orbitSnapOnSelect,
      commitOrbitAngle,
      isControlled,
      syncHash,
      onSelect,
    ]
  );

  // Sync URL #hash on index change (after initial mount) & handle external hashchange
  useEffect(() => {
    if (!syncHash || isDeterministic) return;

    if (!hasInteractedOrMountedRef.current) {
      hasInteractedOrMountedRef.current = true;
      const initialHash = readHashSlug();
      if (initialHash) {
        const idx = safeItems.findIndex((item) => item.slug === initialHash);
        if (idx !== -1 && idx !== resolvedActiveIndex) {
          if (!isControlled) {
            setInternalIndex(idx);
          }
          onSelect?.(idx, safeItems[idx]);
          return;
        }
      }
      return;
    }

    if (activeItem?.slug) {
      writeHashSlug(activeItem.slug);
    }
  }, [
    syncHash,
    isDeterministic,
    activeItem,
    safeItems,
    resolvedActiveIndex,
    isControlled,
    onSelect,
  ]);

  useEffect(() => {
    if (!syncHash || isDeterministic || typeof window === 'undefined') return;

    const handleHashChange = () => {
      const slugFromHash = readHashSlug();
      if (!slugFromHash) return;
      const matchedIdx = safeItems.findIndex(
        (item) => item.slug === slugFromHash
      );
      if (matchedIdx !== -1 && matchedIdx !== resolvedActiveIndex) {
        if (!isControlled) {
          setInternalIndex(matchedIdx);
        }
        onSelect?.(matchedIdx, safeItems[matchedIdx]);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [
    syncHash,
    isDeterministic,
    safeItems,
    resolvedActiveIndex,
    isControlled,
    onSelect,
  ]);

  // Responsive stage height
  const effectiveStageHeight = useMemo(() => {
    if (containerWidth < 520) {
      return Math.round(
        Math.min(stageHeightPx, Math.max(270, containerWidth * 0.78))
      );
    }
    if (containerWidth < 860) {
      return Math.round(
        Math.min(stageHeightPx, Math.max(340, containerWidth * 0.56))
      );
    }
    return stageHeightPx;
  }, [containerWidth, stageHeightPx]);

  // Precompute dimensions for every item preserving intrinsic aspect ratio
  const itemDimensions = useMemo(
    () =>
      safeItems.map((item) =>
        computeCardDimensions(
          item.aspectRatio,
          effectiveStageHeight,
          containerWidth,
          isOrbitMode
        )
      ),
    [safeItems, effectiveStageHeight, containerWidth, isOrbitMode]
  );

  // Responsive 3D orbital Z-radius
  const resolvedOrbitRadiusPx = useMemo(() => {
    const baseRadius =
      typeof orbitConfig?.radiusPx === 'number' &&
      Number.isFinite(orbitConfig.radiusPx)
        ? orbitConfig.radiusPx
        : containerWidth < 520
          ? containerWidth * 0.48
          : containerWidth * 0.34;
    const maxRadius = containerWidth < 520 ? Math.max(175, containerWidth * 0.52) : 480;
    return Math.round(clamp(baseRadius, 170, maxRadius));
  }, [orbitConfig?.radiusPx, containerWidth]);

  const activeDimensions = itemDimensions[resolvedActiveIndex] ?? {
    width: 480,
    height: effectiveStageHeight,
  };

  // Horizontal step scales smoothly with active card width & viewport
  const stepPrimaryPx = useMemo(() => {
    const minSpacing = Math.min(containerWidth * 0.3, 280);
    const activeProportional = activeDimensions.width * 0.56;
    const maxSpacing = Math.min(containerWidth * 0.44, 440);
    return clamp(Math.max(minSpacing, activeProportional), 165, maxSpacing);
  }, [containerWidth, activeDimensions.width]);

  const dragSensitivityPx = Math.max(160, stepPrimaryPx * 0.92);
  const orbitDragStartAngleRef = useRef<number>(0);

  // Pointer Events (drag / swipe)
  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (isDeterministic || count <= 1) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (isInteractiveElement(event.target)) return;

      orbitDragStartAngleRef.current = orbitAngleRef.current;

      pointerStateRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastTime: performance.now(),
        velocityX: 0,
        isTracking: true,
        didDrag: false,
      };
    },
    [isDeterministic, count]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const state = pointerStateRef.current;
      if (!state.isTracking || state.pointerId !== event.pointerId) return;

      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;

      if (!state.didDrag) {
        if (
          Math.abs(dx) < DRAG_ACTIVATION_THRESHOLD_PX &&
          Math.abs(dy) < DRAG_ACTIVATION_THRESHOLD_PX
        ) {
          return;
        }
        // Let vertical page scroll win on touch devices
        if (Math.abs(dy) > Math.abs(dx)) {
          state.isTracking = false;
          return;
        }
        state.didDrag = true;
        isDraggingRef.current = true;
        if (isOrbitMode) {
          orbitLockedRef.current = false;
          snapTargetDegRef.current = null;
        }
        setIsDragging(true);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture errors on synthetic events
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - state.lastTime);
      state.velocityX = (event.clientX - state.lastX) / dt;
      state.lastX = event.clientX;
      state.lastTime = now;

      if (isOrbitMode) {
        const nextAngle = orbitDragStartAngleRef.current + dx * 0.32;
        commitOrbitAngle(nextAngle);
        return;
      }

      let rawDelta = -dx / dragSensitivityPx;

      // Rubber-band resistance at edges when loop is disabled
      if (!loop) {
        const projected = resolvedActiveIndex + rawDelta;
        if (projected < 0) {
          rawDelta = -resolvedActiveIndex + projected * 0.28;
        } else if (projected > count - 1) {
          rawDelta = count - 1 - resolvedActiveIndex + (projected - (count - 1)) * 0.28;
        }
      }

      setDragDeltaIndex(rawDelta);
    },
    [dragSensitivityPx, isOrbitMode, commitOrbitAngle, loop, resolvedActiveIndex, count]
  );

  const finalizeDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const state = pointerStateRef.current;
      if (!state.isTracking || state.pointerId !== event.pointerId) return;

      const wasDragging = state.didDrag;
      const velocityX = state.velocityX;

      state.isTracking = false;
      state.pointerId = null;

      if (wasDragging) {
        try {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        } catch {
          // Ignore release errors
        }

        isDraggingRef.current = false;
        setIsDragging(false);

        if (isOrbitMode) {
          // Gentle inertia kick on release; auto-orbit resumes smoothly if enabled
          if (Math.abs(velocityX) > FLICK_VELOCITY_THRESHOLD) {
            const flickAngle = orbitAngleRef.current + velocityX * 26;
            snapTargetDegRef.current = flickAngle;
          }
        } else {
          let targetOffset = Math.round(dragDeltaIndex);
          if (targetOffset === 0 && Math.abs(velocityX) > FLICK_VELOCITY_THRESHOLD) {
            targetOffset = velocityX < 0 ? 1 : -1;
          }

          setDragDeltaIndex(0);

          if (targetOffset !== 0) {
            selectIndex(resolvedActiveIndex + targetOffset);
          }
        }

        // Prevent synthetic click immediately after drag release
        window.setTimeout(() => {
          pointerStateRef.current.didDrag = false;
        }, 0);
      }
    },
    [dragDeltaIndex, isOrbitMode, resolvedActiveIndex, selectIndex]
  );

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (isDeterministic || count <= 1) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        selectIndex(resolvedActiveIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        selectIndex(resolvedActiveIndex + 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        selectIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        selectIndex(count - 1);
      }
    },
    [isDeterministic, count, resolvedActiveIndex, selectIndex]
  );

  const canGoPrev = loop || resolvedActiveIndex > 0;
  const canGoNext = loop || resolvedActiveIndex < count - 1;

  const formattedIndex = String(resolvedActiveIndex + 1).padStart(2, '0');
  const formattedTotal = String(count).padStart(2, '0');

  return (
    <section
      className={[scopeClass, className].filter(Boolean).join(' ')}
      role="region"
      aria-roledescription="carousel"
      aria-label={activeItem ? `Spatial showcase: ${activeItem.title}` : 'Spatial video carousel'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{
        position: 'relative',
        width: '100%',
        backgroundColor: 'var(--cap-bg-void, #070708)',
        color: 'var(--cap-text-primary, #f5f5f7)',
        fontFamily:
          'var(--cap-font-display, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
        overflow: 'hidden',
        outline: 'none',
        padding: '28px 0 24px',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <style>{`
        .${scopeClass}:focus-visible {
          box-shadow: inset 0 0 0 1px var(--cap-accent-primary, #5322ff);
        }
        .${scopeClass} .cap-svc-nav-btn {
          appearance: none;
          background: var(--cap-bg-surface, #101014);
          color: var(--cap-text-primary, #f5f5f7);
          border: 1px solid var(--cap-border-subtle, rgba(255, 255, 255, 0.12));
          font-family: var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
          font-size: 12px;
          letter-spacing: 0.08em;
          height: 36px;
          padding: 0 14px;
          border-radius: 999px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: border-color 220ms ${MOTION_EASING}, background-color 220ms ${MOTION_EASING}, opacity 220ms ${MOTION_EASING}, transform 220ms ${MOTION_EASING};
        }
        .${scopeClass} .cap-svc-nav-btn:hover:not(:disabled) {
          border-color: var(--cap-accent-primary, #5322ff);
          background-color: rgba(255, 255, 255, 0.06);
        }
        .${scopeClass} .cap-svc-nav-btn:active:not(:disabled) {
          transform: scale(0.96);
        }
        .${scopeClass} .cap-svc-nav-btn:focus-visible {
          outline: 2px solid var(--cap-accent-primary, #5322ff);
          outline-offset: 2px;
        }
        .${scopeClass} .cap-svc-nav-btn:disabled {
          opacity: 0.34;
          cursor: not-allowed;
        }
        .${scopeClass} .cap-svc-dot {
          appearance: none;
          border: none;
          padding: 0;
          height: 6px;
          border-radius: 999px;
          cursor: pointer;
          transition: width 320ms ${MOTION_EASING}, background-color 320ms ${MOTION_EASING}, opacity 320ms ${MOTION_EASING};
        }
        .${scopeClass} .cap-svc-dot:focus-visible {
          outline: 2px solid var(--cap-accent-primary, #5322ff);
          outline-offset: 3px;
        }
      `}</style>

      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        data-orbit-hovered={isOrbitMode && isOrbitHovered ? 'true' : 'false'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finalizeDrag}
        onPointerCancel={finalizeDrag}
        onMouseEnter={() => {
          if (isOrbitMode) {
            isOrbitHoveredRef.current = true;
            setIsOrbitHovered(true);
          }
        }}
        onMouseLeave={() => {
          if (isOrbitMode) {
            isOrbitHoveredRef.current = false;
            setIsOrbitHovered(false);
          }
        }}
        onFocus={() => {
          if (isOrbitMode) {
            isOrbitFocusedRef.current = true;
          }
        }}
        onBlur={() => {
          if (isOrbitMode) {
            isOrbitFocusedRef.current = false;
          }
        }}
        style={{
          position: 'relative',
          width: '100%',
          height: `${effectiveStageHeight + 48}px`,
          perspective: `${perspectivePx}px`,
          perspectiveOrigin: '50% 50%',
          touchAction: 'pan-y',
          cursor: isDeterministic
            ? 'default'
            : isDragging
              ? 'grabbing'
              : 'grab',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
            transform: isOrbitMode
              ? `translateZ(${-resolvedOrbitRadiusPx}px)`
              : undefined,
          }}
        >
          {safeItems.map((item, idx) => {
            const isActive = idx === resolvedActiveIndex;
            const dims = itemDimensions[idx] ?? activeDimensions;

            let cardTransform = '';
            let blurPx = 0;
            let opacity = 1;
            let zIndex = 100;
            let isHiddenFar = false;
            let isEagerImage = true;

            if (isOrbitMode) {
              const signedDeg = normalizeSignedDeg(
                idx * stepDeg + effectiveOrbitAngleDeg
              );
              const absDeg = Math.abs(signedDeg);
              const rad = (signedDeg * Math.PI) / 180;
              const depthCos = Math.cos(rad); // 1 at front (0°), 0 at ±90°, -1 at back (180°)

              cardTransform = `rotateY(${signedDeg.toFixed(2)}deg) translateZ(${resolvedOrbitRadiusPx}px)`;
              opacity = clamp(0.24 + (depthCos + 1) * 0.38, 0.24, 1);
              if (absDeg < 12) {
                opacity = 1;
              }
              blurPx =
                effectiveReducedMotion || absDeg < 14
                  ? 0
                  : Number(clamp((absDeg - 14) / 36, 0, 4.2).toFixed(2));
              zIndex = Math.round(50 + depthCos * 50);
              isHiddenFar = false;
            } else {
              const offset = getSignedOffset(idx, virtualIndex, count, loop);
              const absOffset = Math.abs(offset);

              // Spatial Coverflow coordinates
              const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;
              const stepSecondaryPx = stepPrimaryPx * 0.62;
              const translateX =
                absOffset <= 1
                  ? offset * stepPrimaryPx
                  : sign * (stepPrimaryPx + (absOffset - 1) * stepSecondaryPx);

              const translateZ = -Math.min(absOffset * 145, 420);
              const rotateY =
                absOffset < 0.001
                  ? 0
                  : clamp(-offset * 22, -38, 38);
              const scale = clamp(1 - absOffset * 0.14, 0.64, 1);

              blurPx =
                effectiveReducedMotion || absOffset < 0.02
                  ? 0
                  : Math.min(8, Number((absOffset * 2.4).toFixed(2)));

              opacity =
                absOffset < 0.02
                  ? 1
                  : absOffset <= 2
                    ? clamp(1 - absOffset * 0.27, 0.42, 1)
                    : clamp(0.46 - (absOffset - 2) * 0.42, 0, 0.46);

              zIndex = Math.round(100 - absOffset * 10);
              isHiddenFar = absOffset > 2.6 || opacity <= 0.01;
              isEagerImage = absOffset <= 1.5;
              cardTransform = `translate3d(${translateX.toFixed(2)}px, 0px, ${translateZ.toFixed(2)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
            }

            const activeBorderColor = item.themeColor
              ? hexToRgba(item.themeColor, 0.42)
              : 'var(--cap-accent-primary, #5322ff)';

            const cardBorder = isActive
              ? `1px solid ${activeBorderColor}`
              : '1px solid var(--cap-border-subtle, rgba(255, 255, 255, 0.12))';

            const cardShadow = isActive
              ? buildActiveCardShadow(item.themeColor)
              : 'none';

            const disableTransition =
              isOrbitMode || isDragging || isDeterministic || effectiveReducedMotion;

            const transitionValue = disableTransition
              ? 'none'
              : `transform 620ms ${MOTION_EASING}, opacity 520ms ${MOTION_EASING}, filter 520ms ${MOTION_EASING}, border-color 420ms ${MOTION_EASING}, box-shadow 420ms ${MOTION_EASING}`;

            return (
              <article
                key={item.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${count}: ${item.title}`}
                aria-hidden={!isActive && isHiddenFar}
                onClick={() => {
                  if (pointerStateRef.current.didDrag) return;
                  if (!isActive && !isDeterministic) {
                    selectIndex(idx);
                  }
                }}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: `${dims.width}px`,
                  height: `${dims.height}px`,
                  marginLeft: `${-dims.width / 2}px`,
                  marginTop: `${-dims.height / 2}px`,
                  borderRadius: '16px',
                  overflow: 'hidden',
                  backgroundColor: 'var(--cap-bg-surface, #101014)',
                  border: cardBorder,
                  boxShadow: cardShadow,
                  transformOrigin: 'center center',
                  transform: cardTransform,
                  filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                  opacity: Number(opacity.toFixed(3)),
                  zIndex,
                  pointerEvents: isHiddenFar ? 'none' : 'auto',
                  cursor: isActive
                    ? isDragging
                      ? 'grabbing'
                      : 'default'
                    : isDeterministic
                      ? 'default'
                      : 'pointer',
                  transition: transitionValue,
                  willChange: isOrbitMode || isDragging ? 'transform, opacity' : 'auto',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  boxSizing: 'border-box',
                }}
              >
                {/* Dual Media Slot: Active runs video/live player; Inactive renders static poster */}
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'var(--cap-bg-surface, #101014)',
                  }}
                >
                  {isActive && item.mediaType === 'player' && renderPlayer ? (
                    <div
                      data-carousel-interactive="true"
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '100%',
                      }}
                    >
                      {renderPlayer(item, true)}
                    </div>
                  ) : isActive && item.videoSrc ? (
                    <video
                      key={item.videoSrc}
                      src={item.videoSrc}
                      poster={item.posterUrl}
                      autoPlay={!effectiveReducedMotion}
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        backgroundColor: 'var(--cap-bg-surface, #101014)',
                      }}
                    />
                  ) : item.posterUrl ? (
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      draggable={false}
                      loading={isEagerImage ? 'eager' : 'lazy'}
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        userSelect: 'none',
                        pointerEvents: 'none',
                      }}
                    />
                  ) : (
                    <PlaceholderVisual item={item} isActive={isActive} />
                  )}

                  {/* Subtle dark scrim on side cards to preserve center hierarchy */}
                  {!isActive ? (
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(7, 7, 8, 0.34)',
                        pointerEvents: 'none',
                      }}
                    />
                  ) : null}

                  {/* Custom or Default Obsidian HUD Overlay */}
                  {renderOverlay ? (
                    renderOverlay(item, isActive)
                  ) : (
                    <DefaultCardOverlay item={item} isActive={isActive} />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Minimalist Navigation & Index Controls */}
      {showControls && count > 1 ? (
        <div
          style={{
            marginTop: '14px',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="cap-svc-nav-btn"
            aria-label="Previous item"
            disabled={isDeterministic || !canGoPrev}
            onClick={() => selectIndex(resolvedActiveIndex - 1)}
          >
            [ &lt; ]
          </button>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <span
              aria-live="polite"
              style={{
                fontFamily:
                  'var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace)',
                fontSize: '11px',
                letterSpacing: '0.14em',
                color: 'var(--cap-text-secondary, rgba(245, 245, 247, 0.62))',
                minWidth: '58px',
                textAlign: 'center',
              }}
            >
              <strong
                style={{
                  fontWeight: 600,
                  color: 'var(--cap-text-primary, #f5f5f7)',
                }}
              >
                {formattedIndex}
              </strong>{' '}
              / {formattedTotal}
            </span>

            <div
              role="tablist"
              aria-label="Carousel pagination"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              {safeItems.map((item, idx) => {
                const selected = idx === resolvedActiveIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Go to ${item.title}`}
                    className="cap-svc-dot"
                    disabled={isDeterministic}
                    onClick={() => selectIndex(idx)}
                    style={{
                      width: selected ? '24px' : '6px',
                      backgroundColor: selected
                        ? item.themeColor || 'var(--cap-accent-primary, #5322ff)'
                        : 'var(--cap-border-subtle, rgba(255, 255, 255, 0.12))',
                      opacity: selected ? 1 : 0.72,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="cap-svc-nav-btn"
            aria-label="Next item"
            disabled={isDeterministic || !canGoNext}
            onClick={() => selectIndex(resolvedActiveIndex + 1)}
          >
            [ &gt; ]
          </button>
        </div>
      ) : null}
    </section>
  );
};

export default SpatialVideoCarousel3D;