import React, { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface HudSectionMarker {
  id: string;
  index: string;
  label: string;
}

export interface BroadcastTimecodeHudProps {
  sections: HudSectionMarker[];
  fps?: number;
  accentColor?: string;
  reducedMotion?: boolean;
  onToggleMotion?: () => void;
  refreshKey?: string | number;
  className?: string;
}

function formatTimecode(progress: number, totalSeconds: number, fps: number): string {
  const clamped = Math.max(0, Math.min(1, progress));
  const totalFrames = Math.round(clamped * totalSeconds * fps);
  const frames = totalFrames % fps;
  const secondsTotal = Math.floor(totalFrames / fps);
  const seconds = secondsTotal % 60;
  const minutes = Math.floor(secondsTotal / 60) % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `00:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

/**
 * Capital-Ready Primitive 02: BroadcastTimecodeHud
 * Fixed bottom NLE timecode & scroll-scrub progress bar powered by GSAP ScrollTrigger.
 * Strict 0px geometry, zero project IP.
 */
export const BroadcastTimecodeHud: React.FC<BroadcastTimecodeHudProps> = ({
  sections,
  fps = 24,
  accentColor = '#5322FF',
  reducedMotion = false,
  onToggleMotion,
  refreshKey,
  className = '',
}) => {
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          setProgress(self.progress);
        },
      });

      sections.forEach((sec, idx) => {
        const el = document.getElementById(sec.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [sections, refreshKey]);

  const activeSection = sections[activeIndex] ?? sections[0] ?? {
    id: 'top',
    index: '01',
    label: 'OVERVIEW',
  };

  const timecode = formatTimecode(progress, 60, fps);

  return (
    <div
      aria-label="Broadcast scroll timecode HUD"
      className={`fixed bottom-4 left-4 right-4 z-40 pointer-events-none flex items-center justify-between gap-3 ${className}`}
    >
      {/* Left: Timecode + Active Section */}
      <div className="pointer-events-auto relative flex items-center gap-3 px-3 py-1.5 bg-[#070708]/80 backdrop-blur-xl border border-white/[0.10] text-[#F4F2EE] type-telemetry-tag">
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 ac-rec-dot shrink-0"
          style={{ backgroundColor: accentColor }}
        />
        <span className="text-[#F4F2EE] font-semibold">{timecode}</span>
        <span className="text-white/25 hidden sm:inline">—</span>
        <span className="text-[#F4F2EE]/70 hidden sm:inline truncate max-w-[200px]">
          {activeSection.index} {activeSection.label}
        </span>
      </div>

      {/* Right: Scrub Progress Track + Motion Toggle */}
      <div className="pointer-events-auto flex items-center gap-3 px-3 py-1.5 bg-[#070708]/80 backdrop-blur-xl border border-white/[0.10] type-telemetry-tag">
        <div className="hidden md:flex items-center gap-2.5">
          <div className="w-[120px] h-[2px] bg-white/15 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0"
              style={{
                width: `${(progress * 100).toFixed(1)}%`,
                backgroundColor: accentColor,
              }}
            />
          </div>
          <span className="text-[#F4F2EE]/60 w-9 text-right">
            {String(Math.round(progress * 100)).padStart(2, '0')}%
          </span>
        </div>

        {onToggleMotion && (
          <button
            type="button"
            onClick={onToggleMotion}
            className="text-[#F4F2EE]/75 hover:text-[#F4F2EE] transition-colors cursor-pointer flex items-center gap-1.5 border-l border-white/10 pl-3 md:pl-3 first:border-l-0 first:pl-0"
            title="Toggle reduced motion"
          >
            <span
              className="w-1.5 h-1.5 ac-rec-dot"
              style={{ backgroundColor: reducedMotion ? 'rgba(244,242,238,0.35)' : accentColor }}
            />
            <span>{reducedMotion ? 'MOTION REDUCED' : 'MOTION FULL'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
