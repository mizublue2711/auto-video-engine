import React, { useState, useEffect, useMemo, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, Sparkles, Film, Layers, Check, ChevronDown, Terminal } from 'lucide-react';
import { Navbar } from './Navbar';
import { CharacterCastSection } from './CharacterCastSection';
import { NodeConsistencyShowcase } from './NodeConsistencyShowcase';
import { BehindTheSeamsSection } from './BehindTheSeamsSection';
import {
  EditorialSloganBreather,
  BreatherPreviewClip,
} from './EditorialSloganBreather';
import { StoryboardBlueprintSection } from './StoryboardBlueprintSection';
import { StoryboardFrameModal } from './StoryboardFrameModal';
import { DeliverablesHub } from './DeliverablesHub';
import { DualTrackPipeline } from './DualTrackPipeline';
import { TelemetrySection } from './TelemetrySection';
import { ContactTransmission } from './ContactTransmission';
import { FilmGrainOverlay } from '../ui-primitives';
import { Language, showcaseDict } from '../../i18n/showcaseDict';
import { DEFAULT_PROJECT_ID, SHOWCASE_PROJECTS } from '../../data/projects';
import { ProjectComprehensive } from '../../data/types';
import {
  CinemaCylinderLobby,
  CylinderLobbyItem,
} from './CinemaCylinderLobby';
import { ClientLogoMarquee } from './ClientLogoMarquee';
import { RemotionPlayerFrame } from './RemotionPlayerFrame';
import { GsapScrollStage } from '../../sub_assemblies/motion/GsapScrollStage';
import {
  BroadcastTimecodeHud,
  BroadcastHudSection,
} from '../../sub_assemblies/motion/BroadcastTimecodeHud';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';
import {
  NleProcessSimulator,
  NleClipItem,
} from '../../sub_assemblies/motion/NleProcessSimulator';

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

function formatFramesToSmpte(frameIndex: number, fps: number): string {
  const safeFps = Math.max(1, Math.round(fps || 24));
  const totalFrames = Math.max(0, Math.round(frameIndex));
  const ff = totalFrames % safeFps;
  const totalSec = Math.floor(totalFrames / safeFps);
  const ss = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  return `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}:${pad2(ff)}`;
}

function pctToSmpte(pct: number, totalFrames: number, fps: number): string {
  return formatFramesToSmpte((Math.max(0, Math.min(100, pct)) / 100) * totalFrames, fps);
}

function isVideoMediaUrl(url?: string): boolean {
  if (!url) return false;
  const cleanUrl = url.split('?')[0]?.toLowerCase() ?? '';
  return (
    cleanUrl.endsWith('.mp4') ||
    cleanUrl.endsWith('.webm') ||
    cleanUrl.endsWith('.mov') ||
    cleanUrl.endsWith('.m4v')
  );
}

function isSvgMediaUrl(url?: string): boolean {
  if (!url) return false;
  return (url.split('?')[0]?.toLowerCase() ?? '').endsWith('.svg');
}

function safeEncodeUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return encodeURI(url);
}

export const ShowcaseLandingPage: React.FC = () => {
  const [currentLang, setCurrentLang] = useState<Language>('vi');
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [introProgress, setIntroProgress] = useState(0);
  const [nleProgress, setNleProgress] = useState(0);
  const [nodeProgress, setNodeProgress] = useState(0);
  const [sloganProgress, setSloganProgress] = useState(0.5);
  const [behindSeamsProgress, setBehindSeamsProgress] = useState(0);
  const [telemetryProgress, setTelemetryProgress] = useState(0);
  const [isStoryboardModalOpen, setIsStoryboardModalOpen] = useState(false);
  const [isTechSpecsOpen, setIsTechSpecsOpen] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('is-reduced', isReducedMotion);
    }
  }, [isReducedMotion]);

  // Use SHOWCASE_PROJECTS directly (newest-first by createdAt)
  const orderedProjects = SHOWCASE_PROJECTS;

  // Default spotlight: URL hash > DEFAULT_PROJECT_ID > newest project
  const getInitialProject = useCallback((): ProjectComprehensive => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace(/^#/, '').trim();
      if (hash) {
        const found = orderedProjects.find((p) => p.id === hash);
        if (found) return found;
      }
    }
    if (DEFAULT_PROJECT_ID) {
      const pinned = orderedProjects.find((p) => p.id === DEFAULT_PROJECT_ID);
      if (pinned) return pinned;
    }
    return orderedProjects[0];
  }, [orderedProjects]);

  const [activeProject, setActiveProject] =
    useState<ProjectComprehensive>(getInitialProject);
  const [lobbySpotlightId, setLobbySpotlightId] = useState<string>(
    () => getInitialProject().id
  );

  // Sync browser Back / Forward hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '').trim();
      const found = orderedProjects.find((p) => p.id === hash);
      if (found) {
        setActiveProject(found);
        setLobbySpotlightId(found.id);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [orderedProjects]);

  // Sync theme CSS variables & reset NLE scrub progress on project switch
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty(
        '--project-accent',
        activeProject.themeColor
      );
      document.documentElement.style.setProperty(
        '--theme-color',
        activeProject.themeColor
      );
      document.querySelectorAll('video').forEach((video) => {
        if (!video.dataset.cylinderVideo && !video.dataset.chapterPlayer && !video.paused) {
          video.pause();
        }
      });
    }
    setIntroProgress(0);
    setNleProgress(0);
    setNodeProgress(0);
    setSloganProgress(0.5);
    setBehindSeamsProgress(0);
    setTelemetryProgress(0);
    setIsStoryboardModalOpen(false);

    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      const rafId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [activeProject.id, activeProject.themeColor]);

  const handleSelectProject = useCallback((project: ProjectComprehensive) => {
    setLobbySpotlightId(project.id);
    setActiveProject(project);
    if (typeof window !== 'undefined') {
      const nextHash = `#${project.id}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    }
  }, []);

  // Smooth scroll without mutating #hash
  const scrollToElement = useCallback(
    (elementId: string) => {
      if (typeof document === 'undefined') return;
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({
          behavior: isReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [isReducedMotion]
  );

  const scrollToLobby = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({
      top: 0,
      behavior: isReducedMotion ? 'auto' : 'smooth',
    });
  }, [isReducedMotion]);

  const refreshScrollTriggers = useCallback(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const handleToggleTechSpecs = useCallback(() => {
    setIsTechSpecsOpen((prev) => !prev);
    refreshScrollTriggers();
  }, [refreshScrollTriggers]);

  const handleOpenTechSpecs = useCallback(() => {
    setIsTechSpecsOpen(true);
    refreshScrollTriggers();
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        scrollToElement('tech-specs-drawer');
      });
    }
  }, [refreshScrollTriggers, scrollToElement]);

  // Dynamically interleave up to 12 clips across orderedProjects (newest-first) for the 3:4 CSS 3D Cylinder
  const lobbyItems: CylinderLobbyItem[] = useMemo(() => {
    const items: CylinderLobbyItem[] = [];
    const maxClips = Math.max(
      0,
      ...orderedProjects.map((p) => p.lobbyClips?.length ?? 0)
    );

    for (let clipIdx = 0; clipIdx < maxClips && items.length < 12; clipIdx++) {
      for (const project of orderedProjects) {
        if (items.length >= 12) break;
        const clip = project.lobbyClips?.[clipIdx];
        if (!clip) continue;
        items.push({
          id: clip.id,
          projectId: project.id,
          title: clip.title,
          tag: clip.tag,
          videoUrl: clip.videoUrl,
          posterUrl: clip.posterUrl,
        });
      }
    }

    return items;
  }, [orderedProjects]);

  const breatherClips: BreatherPreviewClip[] = useMemo(() => {
    const projectLobbyClips = lobbyItems
      .filter((item) => item.projectId === activeProject.id)
      .slice(0, 3)
      .map((item) => ({
        id: item.id,
        src: item.videoUrl,
        poster: item.posterUrl,
        label: item.title,
      }));
    if (projectLobbyClips.length >= 3) {
      return projectLobbyClips;
    }
    const seamsVideos = (activeProject.behindTheSeams ?? [])
      .flatMap((g) => g.items)
      .filter((item) => item.type === 'video' || item.src.toLowerCase().endsWith('.mp4'))
      .map((item, idx) => ({
        id: `${activeProject.id}-seams-${idx}`,
        src: item.src,
        label: item.label,
      }));
    return [...projectLobbyClips, ...seamsVideos].slice(0, 3);
  }, [activeProject, lobbyItems]);

  const hasBehindTheSeams = (activeProject.behindTheSeams?.length ?? 0) > 0;

  const handleLobbyHoverItem = useCallback(
    (item: CylinderLobbyItem | null) => {
      setLobbySpotlightId(item ? item.projectId : activeProject.id);
    },
    [activeProject.id]
  );

  const scrollToChapter01Intro = useCallback(() => {
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          const chapterEl = document.getElementById('chapter-01-intro');
          const pinTrigger = chapterEl
            ? ScrollTrigger.getAll().find(
                (st) => st.trigger && chapterEl.contains(st.trigger)
              )
            : undefined;

          if (
            !isReducedMotion &&
            pinTrigger &&
            pinTrigger.end > pinTrigger.start
          ) {
            const settledY = Math.round(
              pinTrigger.start + (pinTrigger.end - pinTrigger.start) * 0.06
            );
            window.scrollTo({ top: settledY, behavior: 'smooth' });
          } else {
            scrollToElement('chapter-01-intro');
          }
        });
      });
    } else {
      scrollToElement('chapter-01-intro');
    }
  }, [isReducedMotion, scrollToElement]);

  // Clicking a cylinder card locks its parent project & enters Chapter 01
  const handleLobbyItemAction = useCallback(
    (item: CylinderLobbyItem) => {
      if (item.projectId === 'external' && item.externalUrl) {
        if (typeof window !== 'undefined') {
          window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      const chosen = orderedProjects.find((p) => p.id === item.projectId);
      if (chosen) {
        handleSelectProject(chosen);
      }

      scrollToChapter01Intro();
    },
    [orderedProjects, handleSelectProject, scrollToChapter01Intro]
  );

  // Clicking a partner logo in the bottom marquee activates its project & enters Chapter 01
  const handleMarqueeSelectProject = useCallback(
    (projectId: string) => {
      const chosen = orderedProjects.find((p) => p.id === projectId);
      if (chosen) {
        handleSelectProject(chosen);
      }
      scrollToChapter01Intro();
    },
    [orderedProjects, handleSelectProject, scrollToChapter01Intro]
  );

  // Real project SMPTE total duration + multi-clip NLE timeline for Chapter 02
  const totalDurationLabel = useMemo(
    () =>
      formatFramesToSmpte(
        activeProject.video.durationInFrames,
        activeProject.video.fps
      ),
    [activeProject.video.durationInFrames, activeProject.video.fps]
  );

  const projectNleClips: NleClipItem[] = useMemo(() => {
    const totalFrames = Math.max(1, activeProject.video.durationInFrames);
    const fps = Math.max(1, activeProject.video.fps);
    const pipelineCopy = showcaseDict[currentLang].nlePipeline;
    const scenes = activeProject.productionBlueprint?.scenes ?? [];
    const fallbackPoster = activeProject.lobbyClips?.[0]?.posterUrl;

    const getPlateUrl = (index: number): string | undefined => {
      if (scenes.length > 0) {
        const clampedIdx = Math.max(0, Math.min(scenes.length - 1, index));
        return safeEncodeUrl(scenes[clampedIdx]?.plateImageUrl);
      }
      return safeEncodeUrl(fallbackPoster);
    };

    const firstPlate = getPlateUrl(0);
    const secondPlate = getPlateUrl(1);
    const thirdPlate = getPlateUrl(2);
    const midPlate = getPlateUrl(Math.floor(scenes.length / 2));
    const lastPlate = getPlateUrl(scenes.length - 1);

    const seamsGroups = activeProject.behindTheSeams ?? [];
    const weaveGroup =
      seamsGroups.find((g) => /weave|ai|clip/i.test(g.folder)) ?? seamsGroups[0];
    const qaGroup =
      seamsGroups.find((g) => /qa|sheet|composite/i.test(g.folder)) ?? seamsGroups[1];

    const weaveItem = weaveGroup?.items?.[0];
    const weaveImageItem = weaveGroup?.items?.find(
      (item) => item.type !== 'video' && !isVideoMediaUrl(item.src)
    );
    const qaImageItem =
      qaGroup?.items?.find(
        (item) => item.type !== 'video' && !isVideoMediaUrl(item.src)
      ) ?? qaGroup?.items?.[0];

    const firstRigUrl = safeEncodeUrl(activeProject.characterCastRigs?.[0]?.svgUrl);
    const rigCount = activeProject.characterCastRigs?.length ?? 0;

    // Smart Stage-Specific Media & Technical Metadata for V1 (7 stages across 0% -> 100%)
    const stageAssets: Array<{
      mediaUrl?: string;
      thumbnailUrl?: string;
      tags: string[];
    }> = [
      {
        // 01 Brief & Zod
        mediaUrl: firstPlate,
        thumbnailUrl: firstPlate,
        tags: [
          activeProject.aspectRatio,
          activeProject.themeColor.toUpperCase(),
          'ZOD LOCKED',
        ],
      },
      {
        // 02 Script & Timing
        mediaUrl: secondPlate ?? firstPlate,
        thumbnailUrl: secondPlate ?? firstPlate,
        tags: [
          `${fps} FPS`,
          `${totalFrames}F`,
          activeProject.telemetry.audioSpec,
        ],
      },
      {
        // 03 Foundry & Storyboard
        mediaUrl: firstRigUrl ?? firstPlate,
        thumbnailUrl: firstRigUrl ?? firstPlate,
        tags: [
          rigCount > 0 ? `${rigCount} RIGS` : activeProject.architecture.visualTrack.tool,
          activeProject.aspectRatio,
          pipelineCopy.stages[2].phaseTag,
        ],
      },
      {
        // 04 2-Step Render -> Remotion
        mediaUrl: safeEncodeUrl(weaveItem?.src) ?? midPlate ?? firstPlate,
        thumbnailUrl: safeEncodeUrl(weaveImageItem?.src) ?? midPlate ?? firstPlate,
        tags: [
          activeProject.architecture.visualTrack.tool,
          activeProject.architecture.codeTrack.tool,
          pipelineCopy.stages[3].phaseTag,
        ],
      },
      {
        // 05 QA Gatekeeper
        mediaUrl: safeEncodeUrl(qaImageItem?.src) ?? lastPlate ?? firstPlate,
        thumbnailUrl: safeEncodeUrl(qaImageItem?.src) ?? lastPlate ?? firstPlate,
        tags: [
          activeProject.telemetry.audioSpec,
          `${activeProject.telemetry.linesOfCode} LOC`,
          pipelineCopy.stages[4].phaseTag,
        ],
      },
      {
        // 06 Multi-Ratio Variants
        mediaUrl: thirdPlate ?? lastPlate ?? firstPlate,
        thumbnailUrl: thirdPlate ?? lastPlate ?? firstPlate,
        tags: ['9:16', '1:1', '16:9'],
      },
      {
        // 07 R2 & Landing Publish
        mediaUrl: lastPlate ?? firstPlate,
        thumbnailUrl: lastPlate ?? firstPlate,
        tags: ['R2 CDN', 'PDF READY', pipelineCopy.stages[6].phaseTag],
      },
    ];

    const v1Clips: NleClipItem[] = pipelineCopy.stages.map((stage, idx) => {
      const startPct = (idx / pipelineCopy.stages.length) * 100;
      const endPct = ((idx + 1) / pipelineCopy.stages.length) * 100;
      const assets = stageAssets[idx] ?? { tags: [stage.phaseTag] };
      return {
        id: `${activeProject.id}-v1-stage-${stage.stepNumber}`,
        trackId: 'V1',
        stepNumber: stage.stepNumber,
        label: stage.label,
        stepTitle: stage.stepTitle,
        description: stage.description,
        startPct,
        endPct,
        timecodeIn: pctToSmpte(startPct, totalFrames, fps),
        timecodeOut: pctToSmpte(endPct, totalFrames, fps),
        accentColor: activeProject.themeColor,
        thumbnailUrl: assets.thumbnailUrl,
        mediaUrl: assets.mediaUrl,
        tags: assets.tags.slice(0, 3),
      };
    });

    // V3: CODE & OVERLAYS
    const v3Windows: Array<[number, number]> = [
      [1, 14],
      [16, 30],
      [44, 58],
      [72, 85],
      [87, 99],
    ];
    const v3Clips: NleClipItem[] = pipelineCopy.subTracks.V3.map((copy, idx) => {
      const [startPct, endPct] = v3Windows[idx];
      return {
        id: `${activeProject.id}-v3-eng-${idx}`,
        trackId: 'V3',
        stepNumber: pad2(idx + 1),
        label: copy.label,
        stepTitle: `${activeProject.architecture.codeTrack.tool} // ${copy.label}`,
        description: `${copy.roleNote} ${activeProject.architecture.codeTrack.role[currentLang]}`,
        startPct,
        endPct,
        timecodeIn: pctToSmpte(startPct, totalFrames, fps),
        timecodeOut: pctToSmpte(endPct, totalFrames, fps),
        accentColor: 'var(--accent-sec)',
        tags: activeProject.architecture.guardrails.slice(0, 3),
      };
    });

    // V2: VISUAL & FOUNDRY
    const v2Windows: Array<[number, number]> = [
      [2, 14],
      [28, 41],
      [42, 54],
      [56, 70],
      [73, 86],
    ];
    const v2Clips: NleClipItem[] = pipelineCopy.subTracks.V2.map((copy, idx) => {
      const [startPct, endPct] = v2Windows[idx];
      return {
        id: `${activeProject.id}-v2-eng-${idx}`,
        trackId: 'V2',
        stepNumber: pad2(idx + 1),
        label: copy.label,
        stepTitle: `${activeProject.architecture.visualTrack.tool} // ${copy.label}`,
        description: `${copy.roleNote} ${activeProject.architecture.visualTrack.role[currentLang]}`,
        startPct,
        endPct,
        timecodeIn: pctToSmpte(startPct, totalFrames, fps),
        timecodeOut: pctToSmpte(endPct, totalFrames, fps),
        accentColor: '#38BDF8',
        tags: [
          activeProject.architecture.visualTrack.tool,
          copy.label,
          activeProject.aspectRatio,
        ],
      };
    });

    // A1: VOICE & TIMING (zero story dialogue duplication)
    const a1Windows: Array<[number, number]> = [
      [2, 22],
      [25, 46],
      [49, 71],
      [74, 96],
    ];
    const a1Clips: NleClipItem[] = pipelineCopy.subTracks.A1.map((copy, idx) => {
      const [startPct, endPct] = a1Windows[idx];
      return {
        id: `${activeProject.id}-a1-eng-${idx}`,
        trackId: 'A1',
        stepNumber: pad2(idx + 1),
        label: copy.label,
        stepTitle: `${activeProject.telemetry.audioSpec} // ${copy.label}`,
        description: copy.roleNote,
        startPct,
        endPct,
        timecodeIn: pctToSmpte(startPct, totalFrames, fps),
        timecodeOut: pctToSmpte(endPct, totalFrames, fps),
        accentColor: '#10B981',
        tags: [activeProject.telemetry.audioSpec, `${fps} FPS`, `${totalFrames}F`],
      };
    });

    // A2: QA & DEPLOY
    const a2Windows: Array<[number, number]> = [
      [1, 19],
      [31, 51],
      [57, 77],
      [81, 99],
    ];
    const a2Clips: NleClipItem[] = pipelineCopy.subTracks.A2.map((copy, idx) => {
      const [startPct, endPct] = a2Windows[idx];
      return {
        id: `${activeProject.id}-a2-eng-${idx}`,
        trackId: 'A2',
        stepNumber: pad2(idx + 1),
        label: copy.label,
        stepTitle: `${pipelineCopy.trackLabels.A2} // ${copy.label}`,
        description: copy.roleNote,
        startPct,
        endPct,
        timecodeIn: pctToSmpte(startPct, totalFrames, fps),
        timecodeOut: pctToSmpte(endPct, totalFrames, fps),
        accentColor: '#F59E0B',
        tags: [
          activeProject.telemetry.resolution,
          activeProject.telemetry.renderTime,
          'R2 CDN',
        ],
      };
    });

    return [...v3Clips, ...v2Clips, ...v1Clips, ...a1Clips, ...a2Clips];
  }, [activeProject, currentLang]);

  const v1TimelineClips = useMemo(
    () => projectNleClips.filter((clip) => clip.trackId === 'V1'),
    [projectNleClips]
  );

  // BroadcastTimecodeHud 00 LOBBY + chapter markers
  const hudSections: BroadcastHudSection[] = useMemo(
    () => [
      { id: 'cinema-lobby', code: '00', title: 'LOBBY', startProgress: 0 },
      { id: 'chapter-01-intro', code: '01', title: 'INTRO', startProgress: 0.14 },
      { id: 'chapter-02-process', code: '02', title: 'NLE PROCESS', startProgress: 0.45 },
      { id: 'chapter-03-credits', code: '03', title: 'CAST ROLL', startProgress: 0.70 },
      { id: 'chapter-node-pipeline', code: '03B', title: 'NODE PIPELINE', startProgress: 0.80 },
      { id: 'chapter-04-postcredits', code: '04', title: 'POST-CREDITS', startProgress: 0.90 },
    ],
    []
  );

  const dict = showcaseDict[currentLang];
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;
  const durationSec = Math.max(
    1,
    Math.round(activeProject.video.durationInFrames / activeProject.video.fps)
  );

  const enterScreeningLabel =
    currentLang === 'vi'
      ? 'VÀO SUẤT CHIẾU'
      : currentLang === 'kr'
        ? '상영 입장'
        : 'ENTER SCREENING';

  const lobbyHeadline =
    currentLang === 'vi'
      ? 'CHỌN SUẤT CHIẾU *tại rạp*'
      : currentLang === 'kr'
        ? '상영작 선택 *cinema lobby*'
        : 'SELECT YOUR *screening*';

  const creditsTeaser =
    currentLang === 'vi'
      ? 'Đừng vội thoát ra — cảnh hậu trường & storyboard đang chạy ngay bên dưới'
      : currentLang === 'kr'
        ? '아직 자리를 뜨지 마세요 — 비하인드 씬 & 스토리보드가 바로 아래에서 이어집니다'
        : "Don't leave your seat yet — behind the seams & storyboard are rolling right below";

  return (
    <div className="min-h-screen bg-[#070708] text-[#F4F2EE] relative selection:bg-[#5322FF] selection:text-[#F4F2EE]">
      <FilmGrainOverlay disabled={isReducedMotion} />

      {/* 1. COMPACT ESCAPE-HATCH NAVBAR */}
      <Navbar
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        dict={dict.nav}
        activeProjectId={activeProject.id}
        onSelectProject={handleSelectProject}
        onScrollToContact={() => scrollToElement('contact-slot')}
        onScrollToLobby={scrollToLobby}
      />

      {/* 2. ABOVE THE FOLD: CINEMA LOBBY (Pure CSS 3D Cylinder + GSAP Auto-Orbit + Client Logo Marquee) */}
      <section
        id="cinema-lobby"
        className="min-h-screen flex flex-col justify-between pt-20 pb-6 sm:pb-8 relative z-10 isolate overflow-hidden"
      >
        <div className="layout-shell mb-2 sm:mb-3">
          <div className="inline-flex items-center gap-2 type-telemetry-tag text-[#F4F2EE]/80 px-3 py-1 bg-[#111114] border border-white/[0.12] mb-2">
            <span className="w-1.5 h-1.5 bg-[#5322FF] ac-rec-dot" />
            <span>CINEMA LOBBY // {lobbySpotlightId.toUpperCase()}</span>
          </div>

          <EditorialMixText
            as="h1"
            text={lobbyHeadline}
            lang={editorialLang}
            className="text-2xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight"
          />
        </div>

        <CinemaCylinderLobby
          items={lobbyItems}
          ctaLabel={enterScreeningLabel}
          reducedMotion={isReducedMotion}
          onSelectItem={handleLobbyItemAction}
          onHoverItem={handleLobbyHoverItem}
        />

        <ClientLogoMarquee
          projects={orderedProjects}
          activeProjectId={activeProject.id}
          reducedMotion={isReducedMotion}
          onSelectProject={handleMarqueeSelectProject}
        />
      </section>

      {/* 3. SINGLE-TRACK 4-CHAPTER SCROLL RAIL */}
      <main className="relative">
        {/* CHAPTER 01: INTRO // MASTER SCREENING (PINNED) */}
        <section id="chapter-01-intro" className="scroll-mt-16 border-t border-white/[0.08]">
          <GsapScrollStage
            mode="progress-only"
            pin={true}
            scrub={0.6}
            end="+=145%"
            syncHashReset={true}
            resetKey={activeProject.id}
            reducedMotion={isReducedMotion}
            onProgressChange={setIntroProgress}
            className="min-h-[88vh] flex items-center"
          >
            <div className="layout-shell pt-16 pb-8 sm:py-10">
              {/* Compact Top Emotional Hook (Strict Monochrome) */}
              <div
                data-gsap-stage="copy"
                className="flex flex-wrap items-center justify-between gap-3 mb-3"
              >
                <div className="inline-flex flex-wrap items-center gap-2.5 type-telemetry-tag text-[var(--fg-2)]">
                  <Film size={14} />
                  <span>01 INTRO // MASTER SCREENING • {activeProject.id.toUpperCase()}</span>
                  <span className="hidden sm:inline text-[var(--fg-3)]">
                    • {activeProject.categoryBadge}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={scrollToLobby}
                  className="pointer-events-auto relative z-20 inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--surface-2)] border border-[var(--line)] hover:border-[var(--fg)] type-telemetry-tag text-[var(--fg-2)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                >
                  <ArrowUp size={12} />
                  <span>Back to Cinema Lobby</span>
                </button>
              </div>

              <div className="mb-3 sm:mb-4">
                <EditorialMixText
                  as="h2"
                  text={`${activeProject.title} *screening*`}
                  lang={editorialLang}
                  className="type-section-display text-[var(--fg)]"
                />
                <p
                  data-gsap-stage="layer"
                  className="mt-1 type-body-readable max-w-3xl line-clamp-1"
                >
                  {activeProject.tagline[currentLang]}
                </p>
              </div>

              {/* Master Video / Remotion Player */}
              <div
                data-gsap-stage="hero"
                className="pointer-events-auto relative z-20 w-full"
              >
                <RemotionPlayerFrame
                  dict={dict.hero.player}
                  activeProject={activeProject}
                  currentLang={currentLang}
                  progress={introProgress}
                />
              </div>
            </div>
          </GsapScrollStage>
        </section>

        {/* CHAPTER 02: NLE PROCESS // FILM WORKSTATION (PINNED + LIVE PLAYHEAD SCRUB) */}
        <section id="chapter-02-process" className="scroll-mt-16 border-t border-[var(--line)]">
          <GsapScrollStage
            mode="intro-pin"
            pin={true}
            scrub={0.35}
            end="+=140%"
            syncHashReset={true}
            resetKey={activeProject.id}
            reducedMotion={isReducedMotion}
            onProgressChange={setNleProgress}
            className="min-h-[90vh] flex items-center"
          >
            <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div
                data-gsap-stage="copy"
                className="flex flex-wrap items-center justify-between gap-3 mb-5"
              >
                <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--accent-sec)]">
                  <Layers size={14} />
                  <span>{dict.nlePipeline.sectionKicker}</span>
                </div>
                <span className="type-telemetry-tag text-[var(--fg-2)]">
                  {dict.nlePipeline.scrollScrubLabel}: {Math.round(nleProgress * 100)}%
                </span>
              </div>

              <div data-gsap-stage="hero">
                <NleProcessSimulator
                  clips={projectNleClips}
                  progress={nleProgress}
                  onProgressChange={(next) => setNleProgress(next)}
                  totalDurationLabel={totalDurationLabel}
                  fps={activeProject.video.fps}
                  timelineTabLabel={dict.nlePipeline.timelineTabLabel}
                  pillarsTabLabel={dict.nlePipeline.pillarsTabLabel}
                  trackLabels={dict.nlePipeline.trackLabels}
                  style={
                    {
                      '--cap-accent-primary': activeProject.themeColor,
                      '--cap-playhead-color': activeProject.themeColor,
                    } as React.CSSProperties
                  }
                  renderPillarsTab={() => {
                    const pillars = activeProject.strategicPillars ?? [];
                    if (pillars.length === 0) {
                      return (
                        <div className="py-12 text-center type-telemetry-tag text-[#F4F2EE]/50">
                          NO STRATEGIC PILLARS CONFIGURED FOR {activeProject.title}
                        </div>
                      );
                    }
                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-3 border-t border-b border-white/[0.08] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
                        {pillars.map((pillar, idx) => (
                          <div
                            key={pillar.id}
                            className="py-6 lg:px-6 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between gap-5"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <span className="type-telemetry-tag text-[#F4F2EE]/60">
                                  <span
                                    className="mr-1.5 font-bold"
                                    style={{ color: activeProject.themeColor }}
                                  >
                                    0{idx + 1}
                                  </span>
                                  {pillar.category[currentLang]}
                                </span>
                                <span className="type-telemetry-tag text-[var(--fg-3)]">
                                  {pillar.id}
                                </span>
                              </div>
                              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F4F2EE] mb-2 tracking-tight">
                                {pillar.title[currentLang]}
                              </h3>
                              <p className="font-korean text-xs sm:text-sm text-[#F4F2EE]/75 leading-relaxed mb-4">
                                {pillar.description[currentLang]}
                              </p>
                              <ul className="space-y-2 font-korean text-xs text-[#F4F2EE]/75">
                                {pillar.checkpoints[currentLang].map((cp, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <Check
                                      size={13}
                                      className="mt-0.5 shrink-0"
                                      style={{ color: activeProject.themeColor }}
                                    />
                                    <span>{cp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between type-telemetry-tag text-[var(--fg-3)]">
                              <span>PILLAR // 0{idx + 1}</span>
                              <span>{activeProject.telemetry.fps} FPS LOCKED</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }}
                  renderPreview={(activeClip, prog) => {
                    const pct = Math.max(0, Math.min(100, prog * 100));
                    const activeV1Scene =
                      (activeClip?.trackId === 'V1' ? activeClip : undefined) ??
                      v1TimelineClips.find(
                        (c) => pct >= c.startPct - 0.01 && pct <= c.endPct + 0.01
                      ) ??
                      v1TimelineClips[0] ??
                      null;

                    const displayStepNum =
                      activeClip?.stepNumber ??
                      activeV1Scene?.stepNumber ??
                      '01';

                    const pillTags = (
                      activeClip?.tags && activeClip.tags.length > 0
                        ? activeClip.tags
                        : activeProject.architecture.guardrails
                    ).slice(0, 3);

                    const monitorMediaUrl =
                      activeClip?.mediaUrl ?? activeV1Scene?.mediaUrl;

                    const isVertical = activeProject.aspectRatio === '9:16';

                    return (
                      <div className="w-full lg:min-h-[330px] grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 sm:p-8 relative overflow-hidden bg-[#0B0B0D]">
                        {/* Left (lg:col-span-8): Ibad Step Spec Card */}
                        <div className="relative z-10 lg:col-span-8 glass-panel rounded-xl p-6 sm:p-8 border border-[var(--line)] overflow-hidden flex flex-col justify-between gap-6 min-w-0">
                          {/* Subtle Radial Ambient Glow inside Spec Card */}
                          <div
                            className="pointer-events-none absolute inset-0"
                            aria-hidden="true"
                            style={{
                              background: `radial-gradient(65% 80% at 18% 25%, ${activeProject.themeColor}1F 0%, transparent 65%)`,
                            }}
                          />

                          <div className="relative z-10 flex items-start gap-4 sm:gap-6">
                            {/* Giant Hollow/Outlined Step Number */}
                            <div
                              className="font-display font-bold leading-none select-none shrink-0 tabular-nums"
                              style={{
                                WebkitTextStroke: '1px rgba(244, 242, 238, 0.22)',
                                color: 'transparent',
                                fontSize: 'clamp(4.5rem, 7.5vw, 7rem)',
                              }}
                              aria-hidden="true"
                            >
                              {displayStepNum}
                            </div>

                            <div className="min-w-0 pt-1">
                              <div
                                className="type-telemetry-tag text-[11px] mb-1.5"
                                style={{
                                  color:
                                    activeClip?.accentColor ??
                                    activeProject.themeColor,
                                }}
                              >
                                {activeClip
                                  ? `${activeClip.trackId} · ${activeClip.label}`
                                  : `V1 · ${activeProject.title}`}
                              </div>
                              <h3 className="font-display font-bold text-lg sm:text-2xl text-[#F4F2EE] tracking-tight leading-snug">
                                {activeClip
                                  ? activeClip.stepTitle
                                  : activeProject.title}
                              </h3>
                              <p className="font-korean text-xs sm:text-sm text-[#F4F2EE]/72 mt-2 max-w-2xl leading-relaxed line-clamp-3">
                                {activeClip?.description ??
                                  activeProject.tagline[currentLang]}
                              </p>
                            </div>
                          </div>

                          {/* Bottom Row: IN/OUT Mono Readout + Pill Tags */}
                          <div className="relative z-10 pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex items-center gap-3 font-mono text-[11px] tabular-nums text-[#F4F2EE]/75">
                              <span>
                                <span className="text-[#F4F2EE]/40 mr-1">IN</span>
                                {activeClip?.timecodeIn ?? '00:00:00:00'}
                              </span>
                              <span className="text-[#F4F2EE]/25">/</span>
                              <span>
                                <span className="text-[#F4F2EE]/40 mr-1">OUT</span>
                                {activeClip?.timecodeOut ?? totalDurationLabel}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {pillTags.map((tag, idx) => (
                                <span
                                  key={`${tag}-${idx}`}
                                  className="px-2 py-0.5 rounded border border-[var(--line-2)] bg-[var(--surface-2)] type-telemetry-tag text-[var(--fg-2)]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Right (lg:col-span-4): ● PROGRAM Monitor */}
                        <div className="relative z-10 lg:col-span-4 lg:min-h-[310px] flex flex-col border border-[var(--line)] bg-[var(--bg)] rounded-md overflow-hidden">
                          <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--line)] bg-[var(--surface-2)]">
                            <span className="inline-flex items-center gap-1.5 type-telemetry-tag font-semibold text-[var(--fg)]">
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{
                                  backgroundColor: activeProject.themeColor,
                                  boxShadow: `0 0 8px ${activeProject.themeColor}`,
                                }}
                              />
                              PROGRAM
                            </span>
                            <span className="type-mono-readout text-[var(--fg-3)]">
                              {activeProject.aspectRatio} · {activeProject.telemetry.fps}P
                            </span>
                          </div>

                          <div className="relative flex-1 min-h-[250px] flex items-center justify-center bg-[var(--bg)] overflow-hidden p-3">
                            {monitorMediaUrl ? (
                              <div
                                className={
                                  isVertical
                                    ? 'relative h-[236px] aspect-[9/16] overflow-hidden bg-black'
                                    : 'relative w-full aspect-video max-h-[250px] overflow-hidden bg-black'
                                }
                              >
                                {isVideoMediaUrl(monitorMediaUrl) ? (
                                  <video
                                    key={monitorMediaUrl}
                                    src={monitorMediaUrl}
                                    muted
                                    playsInline
                                    autoPlay
                                    loop
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <img
                                    key={monitorMediaUrl}
                                    src={monitorMediaUrl}
                                    alt={activeV1Scene?.stepTitle ?? activeProject.title}
                                    className={
                                      isSvgMediaUrl(monitorMediaUrl)
                                        ? 'w-full h-full object-contain p-2'
                                        : 'w-full h-full object-cover'
                                    }
                                  />
                                )}
                              </div>
                            ) : (
                              <div className="font-mono text-[11px] text-[#F4F2EE]/40">
                                STANDBY // {formatFramesToSmpte(prog * activeProject.video.durationInFrames, activeProject.video.fps)}
                              </div>
                            )}

                            {/* 4 Corner Viewfinder Cropmarks */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#F4F2EE]/55"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#F4F2EE]/55"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#F4F2EE]/55"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#F4F2EE]/55"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
              </div>
            </div>
          </GsapScrollStage>
        </section>

        {/* CHAPTER 03: END-CREDITS // CAST ROLL & NODE CONSISTENCY */}
        <section id="chapter-03-credits" className="scroll-mt-16 border-t border-[var(--line)]">
          {/* Top-of-Chapter Kicker & Trilingual Post-Credits Teaser */}
          <div className="layout-shell pt-16 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--accent-sec)]">
              <Sparkles size={14} className="text-[var(--accent)]" />
              <span>03 END-CREDITS // CAST ROLL</span>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--surface)] border border-[var(--accent)]/45 text-[var(--fg)] font-korean text-xs sm:text-sm">
              <Sparkles size={14} className="text-[var(--accent)] shrink-0" />
              <span>{creditsTeaser}</span>
            </div>
          </div>

          {/* Character Cast Keepsake */}
          <CharacterCastSection
            currentLang={currentLang}
            activeProject={activeProject}
            reducedMotion={isReducedMotion}
          />
        </section>

        {/* CHAPTER 03B: NODE PIPELINE // SIMPLIFIED */}
        <section id="chapter-node-pipeline" className="scroll-mt-16 border-t border-[var(--line)] relative">
          <GsapScrollStage
            mode="progress-only"
            pin={false}
            scrub={0.35}
            start="top top"
            end="bottom bottom"
            syncHashReset={true}
            resetKey={activeProject.id}
            reducedMotion={isReducedMotion}
            onProgressChange={setNodeProgress}
            className={!isReducedMotion ? 'lg:h-[165vh]' : undefined}
            style={{ border: 'none', borderRadius: 0 }}
          >
            <div
              className={
                !isReducedMotion
                  ? 'lg:sticky lg:top-16 min-h-[calc(100vh-4rem)] flex items-center py-10'
                  : 'py-12'
              }
            >
              <NodeConsistencyShowcase
                currentLang={currentLang}
                activeProject={activeProject}
                progress={nodeProgress}
              />
            </div>
          </GsapScrollStage>
        </section>

        {/* CHAPTER 04: POST-CREDITS // SLOGAN BREATHER, HORIZONTAL FILMSTRIP, VERIFICATION CHART & CONTACT */}
        <section id="chapter-04-postcredits" className="scroll-mt-16 border-t border-[var(--line)]">
          <div className="layout-shell pt-14 pb-4">
            <div className="type-telemetry-tag text-[var(--accent-sec)] mb-2">
              04 POST-CREDITS // MANIFESTO, ARCHIVE & VERIFICATION
            </div>
            <EditorialMixText
              as="h2"
              text="POST-CREDITS *archive & proof*"
              lang={editorialLang}
              className="type-section-display text-[var(--fg)]"
            />
          </div>

          {/* 4.1 Monumental Slogan Breather + Dual Solid/Outline Marquee */}
          <GsapScrollStage
            mode="progress-only"
            pin={false}
            scrub={0.35}
            start="top bottom"
            end="bottom top"
            syncHashReset={true}
            resetKey={activeProject.id}
            reducedMotion={isReducedMotion}
            onProgressChange={setSloganProgress}
            style={{ border: 'none', borderRadius: 0 }}
          >
            <EditorialSloganBreather
              activeProject={activeProject}
              currentLang={currentLang}
              previewClips={breatherClips}
              progress={sloganProgress}
              reducedMotion={isReducedMotion}
            />
          </GsapScrollStage>

          {/* 4.2 Horizontal Scroll-Driven Behind The Seams Filmstrip */}
          {hasBehindTheSeams && (
            <GsapScrollStage
              mode="progress-only"
              pin={false}
              scrub={0.35}
              start="top top"
              end="bottom bottom"
              syncHashReset={true}
              resetKey={activeProject.id}
              reducedMotion={isReducedMotion}
              onProgressChange={setBehindSeamsProgress}
              className={!isReducedMotion ? 'lg:h-[185vh]' : undefined}
              style={{ border: 'none', borderRadius: 0 }}
            >
              <div
                className={
                  !isReducedMotion
                    ? 'lg:sticky lg:top-16 min-h-[calc(100vh-4rem)] flex flex-col justify-center'
                    : undefined
                }
              >
                <BehindTheSeamsSection
                  activeProject={activeProject}
                  currentLang={currentLang}
                  progress={behindSeamsProgress}
                  reducedMotion={isReducedMotion}
                />
              </div>
            </GsapScrollStage>
          )}

          {/* 4.3 Scroll-Interactive Verification & Telemetry Chart */}
          <div className="border-t border-[var(--line)]">
            <GsapScrollStage
              mode="progress-only"
              pin={false}
              scrub={0.35}
              start="top top"
              end="bottom bottom"
              syncHashReset={true}
              resetKey={activeProject.id}
              reducedMotion={isReducedMotion}
              onProgressChange={setTelemetryProgress}
              className={!isReducedMotion ? 'lg:h-[175vh]' : undefined}
              style={{ border: 'none', borderRadius: 0 }}
            >
              <div
                className={
                  !isReducedMotion
                    ? 'lg:sticky lg:top-16 min-h-[calc(100vh-4rem)] flex flex-col justify-center'
                    : undefined
                }
              >
                <TelemetrySection
                  dict={dict.telemetrySection}
                  activeProject={activeProject}
                  currentLang={currentLang}
                  progress={telemetryProgress}
                  reducedMotion={isReducedMotion}
                />
              </div>
            </GsapScrollStage>
          </div>

          {/* 4.4 Compact Collapsible Pipeline Runbook Code Drawer */}
          <div
            id="tech-specs-drawer"
            className="scroll-mt-20 border-t border-[var(--line)] py-8 layout-shell"
          >
            <button
              type="button"
              aria-expanded={isTechSpecsOpen}
              onClick={handleToggleTechSpecs}
              className="w-full px-5 py-4 bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--accent-sec)] flex flex-wrap items-center justify-between gap-4 transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-3">
                <Terminal size={15} className="text-[var(--accent-sec)] shrink-0" />
                <span className="type-telemetry-tag text-[var(--fg)] font-semibold">
                  {isTechSpecsOpen ? '[-]' : '[+]'} PIPELINE RUNBOOK CODE & REMOTION SPECS
                </span>
              </div>
              <div className="flex items-center gap-3 type-telemetry-tag text-[var(--fg-3)]">
                <span>
                  {activeProject.telemetry.linesOfCode} LOC • {activeProject.telemetry.fps} FPS
                </span>
                <ChevronDown
                  size={15}
                  className={`text-[var(--accent-sec)] transition-transform duration-200 ${
                    isTechSpecsOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {isTechSpecsOpen && (
              <div className="border-x border-b border-[var(--line)] bg-[var(--bg)]">
                <DualTrackPipeline
                  dict={dict.pipeline}
                  activeProject={activeProject}
                  currentLang={currentLang}
                  compactRunbook={true}
                />
              </div>
            )}
          </div>

          {/* 4.5 Production Storyboard Blueprint */}
          <div className="border-t border-[var(--line)]">
            <StoryboardBlueprintSection
              dict={dict.storyboardViewer}
              activeProject={activeProject}
              currentLang={currentLang}
              onOpenModal={() => setIsStoryboardModalOpen(true)}
            />
          </div>

          {/* 4.6 Deliverables Hub */}
          <div className="border-t border-[var(--line)]">
            <DeliverablesHub
              dict={dict.deliverables}
              activeProject={activeProject}
              currentLang={currentLang}
              onOpenStoryboard={() => setIsStoryboardModalOpen(true)}
              onOpenTechSpecs={handleOpenTechSpecs}
            />
          </div>

          {/* 4.7 Contact Transmission Footer */}
          <div id="contact-slot" className="scroll-mt-20 border-t border-[var(--line)]">
            <ContactTransmission
              currentLang={currentLang}
              onScrollToLobby={scrollToLobby}
            />
          </div>
        </section>
      </main>

      {/* Root Storyboard Lightbox Modal */}
      <StoryboardFrameModal
        isOpen={isStoryboardModalOpen}
        onClose={() => setIsStoryboardModalOpen(false)}
        activeProject={activeProject}
        currentLang={currentLang}
        dict={dict.storyboardViewer}
      />

      {/* Bottom Clearance for Fixed BroadcastTimecodeHud */}
      <div className="h-16" aria-hidden="true" />

      {/* 4. STICKY BOTTOM ESCAPE HATCH (BroadcastTimecodeHud) */}
      <BroadcastTimecodeHud
        positioning="fixed"
        autoTrackScroll={true}
        totalDurationSec={durationSec}
        fps={activeProject.telemetry.fps}
        sections={hudSections}
        reducedMotion={isReducedMotion}
        onSelectSection={(section) => {
          if (section.id === 'cinema-lobby') {
            scrollToLobby();
          } else {
            scrollToElement(section.id);
          }
        }}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsReducedMotion((prev) => !prev)}
              className="px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--line-2)] hover:border-[var(--accent)] text-[var(--fg)] type-telemetry-tag cursor-pointer whitespace-nowrap"
            >
              Motion: {isReducedMotion ? 'Reduced' : 'Full'}
            </button>
            <button
              type="button"
              onClick={scrollToLobby}
              className="px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--line-2)] hover:border-[var(--accent-sec)] text-[var(--fg)] type-telemetry-tag cursor-pointer whitespace-nowrap"
            >
              ↑ Lobby
            </button>
          </div>
        }
      />
    </div>
  );
};
