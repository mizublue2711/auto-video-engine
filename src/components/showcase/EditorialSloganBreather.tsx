import React, { useEffect, useMemo, useState } from 'react';
import { ProjectComprehensive, SupportedLang } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';

export interface BreatherPreviewClip {
  id: string;
  src: string;
  poster?: string;
  label: string;
}

export interface EditorialSloganBreatherProps {
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  previewClips: BreatherPreviewClip[];
  progress?: number;
  reducedMotion?: boolean;
}

interface SloganLineSpec {
  id: string;
  prefix: string;
  suffix: string;
}

const SLOGAN_LINES: Record<SupportedLang, [SloganLineSpec, SloganLineSpec, SloganLineSpec]> = {
  vi: [
    { id: 'line-1', prefix: 'THIẾT KẾ', suffix: 'CHO *chính xác*.' },
    { id: 'line-2', prefix: 'LẬP TRÌNH', suffix: 'ĐỂ *nhân bản*.' },
    { id: 'line-3', prefix: 'KIỂM ĐỊNH', suffix: 'ĐỂ *chuyển đổi*.' },
  ],
  en: [
    { id: 'line-1', prefix: 'DESIGNED', suffix: 'FOR *precision*.' },
    { id: 'line-2', prefix: 'CODED', suffix: 'TO *multiply*.' },
    { id: 'line-3', prefix: 'VERIFIED', suffix: 'TO *convert*.' },
  ],
  kr: [
    { id: 'line-1', prefix: '정밀함을 위한', suffix: '*설계*.' },
    { id: 'line-2', prefix: '확장을 위한', suffix: '*프로그래밍*.' },
    { id: 'line-3', prefix: '전환을 위한', suffix: '*검증*.' },
  ],
};

const QA_MARQUEE_GATES = [
  'Zod Schema Lock',
  'Audio Gatekeeper',
  'Zero Keyframe Drift',
  'Deterministic Render',
  'Static Guardrail Audit',
  'Browser Probe 4/4',
];

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.min(1, Math.max(0, value));
}

export const EditorialSloganBreather: React.FC<EditorialSloganBreatherProps> = ({
  activeProject,
  currentLang,
  previewClips,
  progress,
  reducedMotion = false,
}) => {
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;
  const lines = SLOGAN_LINES[currentLang] ?? SLOGAN_LINES.en;

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  const resolvedClips = useMemo<BreatherPreviewClip[]>(() => {
    const fallbacks: BreatherPreviewClip[] = [
      {
        id: `${activeProject.id}-fallback-0`,
        src: activeProject.video.mp4Url,
        label: activeProject.title,
      },
      {
        id: `${activeProject.id}-fallback-1`,
        src: activeProject.video.mp4SquareUrl ?? activeProject.video.mp4Url,
        label: activeProject.client,
      },
      {
        id: `${activeProject.id}-fallback-2`,
        src: activeProject.video.mp4Url,
        label: `${activeProject.telemetry.fps}FPS`,
      },
    ];

    return [0, 1, 2].map((idx) => previewClips[idx] ?? fallbacks[idx]);
  }, [activeProject, previewClips]);

  const techniqueTokens = useMemo(() => {
    const stackItems = activeProject.components
      .slice(0, 3)
      .map((c) => c.techStack)
      .filter(Boolean);

    const base = [
      activeProject.architecture.visualTrack.tool,
      activeProject.architecture.codeTrack.tool,
      `${activeProject.telemetry.fps}FPS Deterministic`,
      'EBU R128 Audio',
      ...stackItems,
    ];

    return Array.from(new Set(base.map((item) => item.trim()).filter(Boolean)));
  }, [activeProject]);

  // Centered normalized scroll offset: -1.0 -> +1.0 (0 at viewport center)
  const clampedProgress =
    typeof progress === 'number' && Number.isFinite(progress)
      ? clamp01(progress)
      : 0.5;
  const offset = reducedMotion ? 0 : (clampedProgress - 0.5) * 2;

  const rowShiftsPx = [
    offset * (isMobile ? 36 : 110),
    -offset * (isMobile ? 44 : 130),
    offset * (isMobile ? 36 : 110),
  ];

  return (
    <div
      id="editorial-slogan-breather"
      className="py-12 sm:py-16 border-b border-[var(--line)] overflow-x-clip"
    >
      {/* Top Metadata Strip (aligned to max-w-7xl) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-10">
          <span className="type-telemetry-tag text-[var(--fg-3)]">
            PRODUCTION MANIFESTO // {activeProject.id.toUpperCase()}
          </span>
          <span className="type-telemetry-tag text-[var(--accent-sec)]">
            [ {activeProject.telemetry.fps}FPS · ZERO DRIFT ]
          </span>
        </div>
      </div>

      {/* 1. FULL-BLEED 3 SINGLE-LINE HORIZONTAL SLOGAN ROWS (SCROLL-DRIVEN STAGGERED ROLL) */}
      <div className="w-full overflow-x-clip py-2 sm:py-3 space-y-3 sm:space-y-4 select-none">
        {lines.map((line, idx) => {
          const clip = resolvedClips[idx];
          const shiftX = rowShiftsPx[idx] ?? 0;
          return (
            <div
              key={line.id}
              className="type-manifesto-display flex items-center justify-center gap-4 sm:gap-6 flex-nowrap whitespace-nowrap will-change-transform text-[var(--fg)] uppercase"
              style={{
                transform: `translate3d(${shiftX.toFixed(2)}px, 0, 0)`,
              }}
            >
              <EditorialMixText
                as="span"
                lang={editorialLang}
                text={line.prefix}
                className="inline-block shrink-0"
              />

              <span
                className="slogan-video-pill relative inline-flex items-center justify-center h-[0.88em] aspect-[16/9] rounded-xl overflow-hidden border border-[var(--line-3)] bg-[var(--surface-2)] shrink-0 align-middle"
                aria-label={clip.label}
              >
                {reducedMotion ? (
                  clip.poster ? (
                    <img
                      src={clip.poster}
                      alt={clip.label}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={clip.src}
                      muted
                      playsInline
                      preload="metadata"
                      data-breather-video="true"
                      className="w-full h-full object-cover"
                    />
                  )
                ) : (
                  <video
                    src={clip.src}
                    poster={clip.poster}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    data-breather-video="true"
                    className="w-full h-full object-cover"
                  />
                )}
              </span>

              <EditorialMixText
                as="span"
                lang={editorialLang}
                text={line.suffix}
                className="inline-block shrink-0"
              />
            </div>
          );
        })}
      </div>

      {/* 2. DUAL SOLID / HOLLOW-OUTLINE MARQUEE */}
      <div
        className="mt-12 sm:mt-16 border-y border-[var(--line)] bg-[var(--surface)]/60 py-5 sm:py-6 space-y-3 overflow-hidden select-none"
        aria-label="Production stack and QA verification marquee"
      >
        {/* Row 1: Solid --fg */}
        <div className="overflow-hidden">
          <div
            className={`flex w-max whitespace-nowrap ${
              reducedMotion
                ? 'slogan-marquee-paused'
                : 'slogan-marquee-track-left'
            }`}
          >
            {[0, 1].map((dupIdx) => (
              <div key={`solid-${dupIdx}`} className="flex items-center">
                {techniqueTokens.map((token, idx) => (
                  <React.Fragment key={`solid-${dupIdx}-${idx}`}>
                    <span className="font-display font-bold uppercase tracking-tight text-2xl sm:text-4xl lg:text-[2.6rem] text-[var(--fg)] px-4 sm:px-6">
                      {token}
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-2 h-2 bg-[var(--accent)] shrink-0"
                    />
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Hollow-Outline */}
        <div className="overflow-hidden border-t border-[var(--line-2)] pt-3">
          <div
            className={`flex w-max whitespace-nowrap ${
              reducedMotion
                ? 'slogan-marquee-paused'
                : 'slogan-marquee-track-right'
            }`}
          >
            {[0, 1].map((dupIdx) => (
              <div key={`hollow-${dupIdx}`} className="flex items-center">
                {QA_MARQUEE_GATES.map((gate, idx) => (
                  <React.Fragment key={`hollow-${dupIdx}-${idx}`}>
                    <span className="slogan-marquee-hollow font-display font-bold uppercase tracking-tight text-2xl sm:text-4xl lg:text-[2.6rem] px-4 sm:px-6">
                      {gate}
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-2 h-2 bg-[var(--accent)] shrink-0"
                    />
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorialSloganBreather;
