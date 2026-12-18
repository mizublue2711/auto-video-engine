import React, { useEffect, useMemo, useState } from 'react';
import { ProjectComprehensive } from '../../data/types';

export interface ClientLogoMarqueeProps {
  projects: ProjectComprehensive[];
  activeProjectId?: string;
  reducedMotion?: boolean;
  onSelectProject: (projectId: string) => void;
}

export const ClientLogoMarquee: React.FC<ClientLogoMarqueeProps> = ({
  projects,
  activeProjectId,
  reducedMotion = false,
  onSelectProject,
}) => {
  const [osReducedMotion, setOsReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setOsReducedMotion(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  const logoProjects = useMemo(
    () =>
      projects.filter(
        (p): p is ProjectComprehensive & { brandLogo: NonNullable<ProjectComprehensive['brandLogo']> } =>
          Boolean(p.brandLogo?.src)
      ),
    [projects]
  );

  // Repeat enough times so a single half-track always exceeds 1920px+ viewports seamlessly
  const repeatedHalf = useMemo(() => {
    if (logoProjects.length === 0) return [];
    const repeatCount = Math.max(2, Math.ceil(10 / logoProjects.length));
    const list: typeof logoProjects = [];
    for (let i = 0; i < repeatCount; i++) {
      list.push(...logoProjects);
    }
    return list;
  }, [logoProjects]);

  if (logoProjects.length === 0) {
    return null;
  }

  const isStatic = reducedMotion || osReducedMotion;

  const renderLogoButton = (
    project: (typeof logoProjects)[number],
    key: string,
    isDuplicate = false
  ) => {
    const { brandLogo } = project;
    const isActive = activeProjectId === project.id;

    return (
      <button
        key={key}
        type="button"
        tabIndex={isDuplicate ? -1 : undefined}
        aria-label={isDuplicate ? undefined : `Jump to ${brandLogo.alt} screening`}
        onClick={() => onSelectProject(project.id)}
        className={`group/logo shrink-0 inline-flex items-center gap-2.5 px-2 py-1 bg-transparent border-0 cursor-pointer transition-all duration-200 focus:outline-none focus-visible:opacity-100 focus-visible:grayscale-0 focus-visible:scale-[1.03] hover:opacity-100 hover:grayscale-0 hover:scale-[1.03] ${
          isActive
            ? 'opacity-85 grayscale-0 brightness-110'
            : 'opacity-45 grayscale brightness-125'
        }`}
      >
        <img
          src={brandLogo.src}
          alt={isDuplicate ? '' : brandLogo.alt}
          loading="eager"
          decoding="async"
          className={
            brandLogo.roundedIcon
              ? 'h-6 w-6 sm:h-7 sm:w-7 rounded-full object-cover shrink-0'
              : 'h-6 sm:h-7 w-auto max-w-[140px] object-contain shrink-0'
          }
        />
        {brandLogo.wordmark && (
          <span className="font-display font-bold uppercase tracking-[0.12em] text-xs sm:text-sm text-[#F4F2EE] whitespace-nowrap">
            {brandLogo.wordmark}
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      className="relative w-full pt-2 pb-1 select-none"
      aria-label="Selected clients and productions"
    >
      <div className="layout-shell mb-2.5">
        <span className="type-telemetry-tag text-[10px] tracking-[0.22em] text-[#F4F2EE]/45 uppercase">
          SELECTED CLIENTS &amp; PRODUCTIONS
        </span>
      </div>

      {isStatic ? (
        <div className="layout-shell">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-1.5">
            {logoProjects.map((project) =>
              renderLogoButton(project, `static-${project.id}`, false)
            )}
          </div>
        </div>
      ) : (
        <div className="relative w-full overflow-hidden">
          {/* 10vw Left & Right Edge Vignettes matching CinemaCylinderLobby */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[10vw] z-10"
            style={{
              background: 'linear-gradient(to right, #070708 0%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-[10vw] z-10"
            style={{
              background: 'linear-gradient(to left, #070708 0%, transparent 100%)',
            }}
          />

          <div className="client-logo-marquee-track flex w-max items-center hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
            <div className="flex items-center gap-10 sm:gap-14 pr-10 sm:pr-14 py-1">
              {repeatedHalf.map((project, idx) =>
                renderLogoButton(project, `a-${project.id}-${idx}`, false)
              )}
            </div>
            <div
              aria-hidden="true"
              className="flex items-center gap-10 sm:gap-14 pr-10 sm:pr-14 py-1"
            >
              {repeatedHalf.map((project, idx) =>
                renderLogoButton(project, `b-${project.id}-${idx}`, true)
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientLogoMarquee;
