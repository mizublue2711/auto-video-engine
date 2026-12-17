import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Play } from 'lucide-react';

export type LobbyProjectId =
  | 'aniara'
  | 'puffy'
  | 'crabit-korea'
  | 'chai-meritz-2611'
  | 'external';

export interface CylinderLobbyItem {
  id: string;
  projectId: LobbyProjectId;
  title: string;
  tag: string;
  videoUrl: string;
  posterUrl?: string;
  externalUrl?: string;
}

export interface CinemaCylinderLobbyProps {
  items: CylinderLobbyItem[];
  ctaLabel: string;
  reducedMotion?: boolean;
  onSelectItem: (item: CylinderLobbyItem) => void;
  onHoverItem?: (item: CylinderLobbyItem | null) => void;
}

const CARD_COUNT = 12;
const ANGLE_STEP_DEG = 360 / CARD_COUNT; // 30deg

export const CinemaCylinderLobby: React.FC<CinemaCylinderLobbyProps> = ({
  items,
  ctaLabel,
  reducedMotion = false,
  onSelectItem,
  onHoverItem,
}) => {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const orbitTlRef = useRef<gsap.core.Timeline | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Normalize to exactly 12 cards for the 30-deg cylinder geometry
  const cylinderItems = React.useMemo(() => {
    if (items.length === 0) return [];
    return Array.from({ length: CARD_COUNT }, (_, idx) => items[idx % items.length]);
  }, [items]);

  // Apply exact CSS 3D cylinder coordinates (R = (cardWidth + gap) / (2 * tan(pi/12)))
  useEffect(() => {
    const carouselEl = carouselRef.current;
    if (!carouselEl || cylinderItems.length === 0) return;

    const applyCylinderGeometry = () => {
      const cardWidth = carouselEl.getBoundingClientRect().width;
      if (!Number.isFinite(cardWidth) || cardWidth <= 0) return;

      const gap = 0.05 * cardWidth;
      const radius = (cardWidth + gap) / (2 * Math.tan(Math.PI / CARD_COUNT));

      slotRefs.current.forEach((slotEl, i) => {
        if (!slotEl) return;
        gsap.set(slotEl, {
          rotateY: -ANGLE_STEP_DEG * i,
          z: -radius,
          transformOrigin: `50% 50% ${radius}px`,
        });
      });
    };

    applyCylinderGeometry();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => applyCylinderGeometry());
    ro.observe(carouselEl);
    return () => ro.disconnect();
  }, [cylinderItems.length]);

  // GSAP Auto-Orbit: 0 -> 27deg intro (3s circ.out) + infinite +=360deg every 60s
  useEffect(() => {
    const carouselEl = carouselRef.current;
    if (!carouselEl) return;

    if (reducedMotion) {
      orbitTlRef.current?.kill();
      orbitTlRef.current = null;
      gsap.set(carouselEl, { rotationY: 0 });
      return;
    }

    const state = { intro: 0, spin: 0 };
    const updateRotation = () => {
      gsap.set(carouselEl, { rotationY: state.intro + state.spin });
    };

    const tl = gsap.timeline();
    tl.to(
      state,
      {
        intro: 27,
        duration: 3,
        ease: 'circ.out',
        onUpdate: updateRotation,
      },
      0
    );
    tl.to(
      state,
      {
        spin: '+=360',
        duration: 60,
        ease: 'none',
        repeat: -1,
        repeatRefresh: true,
        onUpdate: updateRotation,
      },
      0
    );

    orbitTlRef.current = tl;
    return () => {
      tl.kill();
      orbitTlRef.current = null;
    };
  }, [reducedMotion]);

  const handleCardEnter = (idx: number, item: CylinderLobbyItem) => {
    setHoveredIdx(idx);
    onHoverItem?.(item);
    if (!reducedMotion) {
      orbitTlRef.current?.pause();
    }
  };

  const handleCardLeave = () => {
    setHoveredIdx(null);
    onHoverItem?.(null);
    if (!reducedMotion) {
      orbitTlRef.current?.resume();
    }
  };

  return (
    <div className="relative w-full flex items-center justify-center overflow-x-clip overflow-y-visible pt-8 pb-28 sm:pt-12 sm:pb-36">
      {/* 10vw Left & Right Edge Vignettes melting outer cards into #070708 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[10vw] z-20"
        style={{
          background: 'linear-gradient(to right, #070708 0%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[10vw] z-20"
        style={{
          background: 'linear-gradient(to left, #070708 0%, transparent 100%)',
        }}
      />

      {/* Perspective 1000px Stage */}
      <div
        className="relative w-full flex items-center justify-center pointer-events-none"
        style={{
          perspective: '1000px',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* 3D Cylinder Carousel */}
        <div
          ref={carouselRef}
          className="cylinder-carousel relative w-[clamp(220px,25vw,360px)] aspect-[3/4] pointer-events-none"
          style={{
            transformStyle: 'preserve-3d',
            willChange: 'transform',
          }}
        >
          {cylinderItems.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={`${item.id}-${idx}`}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                className="cylinder-slot pointer-events-none absolute inset-0 w-full h-full"
                style={{
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                  backfaceVisibility: 'hidden',
                }}
              >
                <button
                  type="button"
                  aria-label={`${item.title} — ${ctaLabel}`}
                  onClick={() => onSelectItem(item)}
                  onMouseEnter={() => handleCardEnter(idx, item)}
                  onMouseLeave={handleCardLeave}
                  onFocus={() => handleCardEnter(idx, item)}
                  onBlur={handleCardLeave}
                  className="cylinder-card group pointer-events-auto relative w-full aspect-[3/4] rounded-2xl md:rounded-[24px] overflow-hidden border border-white/[0.12] hover:border-[#5322FF]/80 bg-[#0B0B0D] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5322FF]"
                  style={{
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <video
                    data-cylinder-video="true"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="pointer-events-none w-full h-full object-cover [backface-visibility:hidden]"
                  >
                    <source src={item.videoUrl} type="video/mp4" />
                  </video>

                  {/* Minimal Hover / Focus Overlay */}
                  <div
                    className={`pointer-events-none absolute inset-0 flex flex-col justify-between p-3.5 sm:p-5 bg-gradient-to-t from-[#070708]/95 via-[#070708]/25 to-[#070708]/45 transition-opacity duration-200 ${
                      isHovered ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="type-telemetry-tag text-[10px] px-2 py-0.5 bg-[#070708]/85 border border-white/[0.14] text-[#F4F2EE]/90 truncate">
                        {item.tag}
                      </span>
                      <span className="w-1.5 h-1.5 bg-[#5322FF] shrink-0" />
                    </div>

                    <div className="space-y-2.5">
                      <div className="font-display font-bold text-sm sm:text-base text-[#F4F2EE] leading-snug line-clamp-2">
                        {item.title}
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#5322FF] text-[#F4F2EE] border border-white/20 type-telemetry-tag text-[10px] font-semibold tracking-wider">
                        <Play size={11} fill="currentColor" className="shrink-0" />
                        <span>[ ▶ {ctaLabel} ]</span>
                      </div>
                    </div>
                  </div>
                </button>

                {/* Flush Gradient Floor Reflection (Poster-backed, zero extra <video> decoders) */}
                <div
                  aria-hidden="true"
                  className="cylinder-reflection pointer-events-none mt-1.5 w-full h-[40%] rounded-2xl md:rounded-[24px] overflow-hidden"
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, rgba(0, 0, 0, 0.44) 0%, rgba(0, 0, 0, 0.14) 48%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, rgba(0, 0, 0, 0.44) 0%, rgba(0, 0, 0, 0.14) 48%, transparent 100%)',
                  }}
                >
                  {item.posterUrl ? (
                    <img
                      src={item.posterUrl}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover scale-y-[-1] blur-[1.5px] opacity-80"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-b from-[#111114] to-[#070708]" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CinemaCylinderLobby;
