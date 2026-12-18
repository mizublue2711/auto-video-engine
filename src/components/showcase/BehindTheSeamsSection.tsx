import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon, Layers } from 'lucide-react';
import { ProjectComprehensive, SupportedLang } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';

interface BehindTheSeamsSectionProps {
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  progress?: number;
  reducedMotion?: boolean;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export const BehindTheSeamsSection: React.FC<BehindTheSeamsSectionProps> = ({
  activeProject,
  currentLang,
  progress,
  reducedMotion = false,
}) => {
  const groups = activeProject.behindTheSeams ?? [];
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const [maxShift, setMaxShift] = useState(0);
  const [manualScrollProgress, setManualScrollProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveGroupIdx(0);
    setManualScrollProgress(0);
    if (viewportRef.current) {
      viewportRef.current.scrollLeft = 0;
    }
  }, [activeProject.id]);

  useEffect(() => {
    setManualScrollProgress(0);
    if (viewportRef.current) {
      viewportRef.current.scrollLeft = 0;
    }
  }, [activeGroupIdx]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  const safeIdx = activeGroupIdx < groups.length ? activeGroupIdx : 0;
  const activeGroup = groups[safeIdx];
  const itemCount = activeGroup?.items.length ?? 0;

  const isScrollDriven =
    !reducedMotion && typeof progress === 'number' && isDesktop;

  const measureTrack = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) {
      setMaxShift(0);
      return;
    }
    const nextMax = Math.max(0, track.scrollWidth - viewport.clientWidth);
    setMaxShift(nextMax);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    measureTrack();

    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      measureTrack();
    });
    observer.observe(viewport);
    observer.observe(track);

    return () => observer.disconnect();
  }, [measureTrack, activeProject.id, safeIdx, itemCount]);

  if (groups.length === 0 || !activeGroup) {
    return null;
  }

  const effectiveProgress = isScrollDriven
    ? clamp01(progress as number)
    : clamp01(manualScrollProgress);

  const activeItemIndex =
    itemCount <= 1
      ? 1
      : Math.min(
          itemCount,
          Math.max(1, Math.round(effectiveProgress * (itemCount - 1)) + 1)
        );

  const handleViewportScroll = () => {
    if (isScrollDriven) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    setManualScrollProgress(clamp01(viewport.scrollLeft / maxScroll));
  };

  const handleNudge = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const step = Math.max(280, Math.round(viewport.clientWidth * 0.65));
    viewport.scrollBy({
      left: direction * step,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;

  return (
    <div
      id="behind-the-seams"
      className="py-10 sm:py-12 w-full"
    >
      {/* SECTION HEADER + GROUP FILTER PILLS */}
      <div className="layout-shell">
        <div className="mb-6 sm:mb-8 border-b border-[var(--line)] pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--fg-2)] px-2.5 py-1 border border-[var(--line)] bg-[var(--surface-2)] mb-3">
            <Layers size={13} className="text-[var(--accent)]" />
            <span>BEHIND THE SEAMS // {activeProject.id.toUpperCase()}</span>
          </div>
          <EditorialMixText
            as="h2"
            lang={editorialLang}
            className="type-section-display text-[var(--fg)] uppercase"
            text={
              currentLang === 'kr'
                ? '프리프로덕션 & *QA 아카이브*'
                : currentLang === 'en'
                ? 'PREPROD *passes*, motion & *qa archive*'
                : 'HẬU TRƯỜNG *tiền kỳ 3d*, motion & *qa*'
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {groups.map((group, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={group.folder}
                type="button"
                onClick={() => setActiveGroupIdx(idx)}
                className={`px-3 py-2 text-xs font-mono border transition-all cursor-pointer ${
                  isActive
                    ? 'font-bold border-[var(--accent)] text-[var(--fg)] bg-[var(--accent-soft)]'
                    : 'bg-[var(--surface)] border-[var(--line)] text-[var(--fg-3)] hover:text-[var(--fg)]'
                }`}
              >
                {group.title[currentLang]} ({group.items.length})
              </button>
            );
          })}
        </div>
        </div>
      </div>

      {/* FULL-BLEED HORIZONTAL FILMSTRIP VIEWPORT */}
      <div className="w-full overflow-hidden px-4 sm:px-6 lg:px-8">
        <div
          ref={viewportRef}
          onScroll={handleViewportScroll}
          className={
            isScrollDriven
              ? 'overflow-hidden w-full'
              : 'overflow-x-auto snap-x snap-mandatory w-full pb-2'
          }
        >
        <div
          ref={trackRef}
          className="flex flex-nowrap gap-5 will-change-transform"
          style={
            isScrollDriven
              ? {
                  transform: `translate3d(${-(effectiveProgress * maxShift).toFixed(2)}px, 0, 0)`,
                }
              : undefined
          }
        >
          {activeGroup.items.map((item, idx) => {
            const isVideo =
              item.type === 'video' || item.src.toLowerCase().endsWith('.mp4');
            return (
              <article
                key={item.src}
                className={`w-[82vw] sm:w-[400px] lg:w-[440px] shrink-0 bg-[var(--surface)] border border-[var(--line)] overflow-hidden flex flex-col ${
                  !isScrollDriven ? 'snap-start' : ''
                }`}
              >
                <div className="aspect-video bg-[var(--bg)] border-b border-[var(--line)] flex items-center justify-center overflow-hidden relative">
                  <span className="absolute top-2.5 left-2.5 z-10 px-1.5 py-0.5 bg-[var(--bg)]/85 border border-[var(--line)] type-telemetry-tag text-[var(--fg-3)]">
                    {pad2(idx + 1)}
                  </span>
                  {isVideo ? (
                    <video
                      src={item.src}
                      controls
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <img
                      src={item.src}
                      alt={item.label}
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
                <div className="p-3 flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-[var(--fg)] font-semibold truncate">
                    {item.label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-[var(--fg-3)] shrink-0">
                    {isVideo ? <Film size={11} /> : <ImageIcon size={11} />}
                    <span>{isVideo ? 'MP4' : 'PNG'}</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
        </div>
      </div>

      {/* FILMSTRIP PROGRESS HAIRLINE & COUNTER */}
      <div className="layout-shell">
        <div className="mt-5 pt-4 border-t border-[var(--line)] flex items-center justify-between gap-4">
        <div className="flex-1 h-[2px] bg-[var(--line)] relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-[var(--accent)]"
            style={{ width: `${Math.max(4, effectiveProgress * 100)}%` }}
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="type-mono-readout text-[var(--fg-2)]">
            {pad2(activeItemIndex)} / {pad2(itemCount)}
          </span>

          {!isScrollDriven && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleNudge(-1)}
                aria-label="Previous behind-the-seams item"
                className="p-1.5 border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)] text-[var(--fg-2)] hover:text-[var(--fg)] transition-colors cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleNudge(1)}
                aria-label="Next behind-the-seams item"
                className="p-1.5 border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)] text-[var(--fg-2)] hover:text-[var(--fg)] transition-colors cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
