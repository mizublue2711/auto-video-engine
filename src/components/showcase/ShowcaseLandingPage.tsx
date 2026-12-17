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
import { SHOWCASE_PROJECTS } from '../../data/projects';
import { ProjectComprehensive } from '../../data/types';
import {
  CinemaCylinderLobby,
  CylinderLobbyItem,
} from './CinemaCylinderLobby';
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

const DEFAULT_PROJECT_ID = 'aniara';
const LOBBY_ORDER = ['aniara', 'puffy', 'crabit-korea', 'chai-meritz-2611'];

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

export const ShowcaseLandingPage: React.FC = () => {
  const [currentLang, setCurrentLang] = useState<Language>('vi');
  const [isReducedMotion, setIsReducedMotion] = useState(false);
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

  // Order projects with Aniara first for the Cinema Lobby default spotlight
  const orderedProjects = useMemo(() => {
    return [...SHOWCASE_PROJECTS].sort((a, b) => {
      const idxA = LOBBY_ORDER.indexOf(a.id);
      const idxB = LOBBY_ORDER.indexOf(b.id);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });
  }, []);

  // Default spotlight: Aniara when no URL hash matches
  const getInitialProject = useCallback((): ProjectComprehensive => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace(/^#/, '').trim();
      if (hash) {
        const found = orderedProjects.find((p) => p.id === hash);
        if (found) return found;
      }
    }
    return (
      orderedProjects.find((p) => p.id === DEFAULT_PROJECT_ID) ??
      orderedProjects[0]
    );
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
        if (!video.dataset.cylinderVideo && !video.paused) {
          video.pause();
        }
      });
    }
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

  // 12 interleaved clips across Aniara, Crabit, Puffy & Chai for the 3:4 CSS 3D Cylinder
  const lobbyItems: CylinderLobbyItem[] = useMemo(() => {
    const r2Base = 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev';
    const aniara = orderedProjects.find((p) => p.id === 'aniara');
    const crabit = orderedProjects.find((p) => p.id === 'crabit-korea');
    const puffy = orderedProjects.find((p) => p.id === 'puffy');
    const chai = orderedProjects.find((p) => p.id === 'chai-meritz-2611');

    return [
      {
        id: 'aniara-s01',
        projectId: 'aniara',
        title: aniara?.title ?? 'ANIARA — S01 Clay Mantis',
        tag: '01 // ANIARA • S01',
        videoUrl: `${r2Base}/aniara/behind_the_seams/weave_media/s01_clay_mantis.mp4`,
        posterUrl: '/storyboard/aniara/s01_greenhouse_mantis.png',
      },
      {
        id: 'crabit-shot02',
        projectId: 'crabit-korea',
        title: crabit?.title ?? 'Crabit Korea — Handover',
        tag: '02 // CRABIT • SHOT 02',
        videoUrl: '/flow_plates/ready/flow_shot02_handover.mp4',
        posterUrl: '/storyboard/Crabit/2.svg',
      },
      {
        id: 'puffy-act01',
        projectId: 'puffy',
        title: puffy?.title ?? 'PUFFY® — Act 01 Pipeline',
        tag: '03 // PUFFY • ACT 01',
        videoUrl: `${r2Base}/puffy/behind_the_seams/weave_media/act01_pipeline.mp4`,
        posterUrl: '/storyboard/puffy/plate_02_act01_pipeline_flow.png',
      },
      {
        id: 'chai-cut01',
        projectId: 'chai-meritz-2611',
        title: chai?.title ?? 'Chai × Meritz — Cut 01',
        tag: '04 // CHAI • CUT 01',
        videoUrl: '/assets/chai/video/cut_01.mp4',
        posterUrl: '/assets/chai/storyboard/plate_01.png',
      },
      {
        id: 'aniara-s04a2',
        projectId: 'aniara',
        title: 'ANIARA — S04A2 Dandelion',
        tag: '05 // ANIARA • S04A2',
        videoUrl: `${r2Base}/aniara/behind_the_seams/weave_media/s04a2_loam_dandelion.mp4`,
        posterUrl: '/storyboard/aniara/s04a_dandelion_pickup.png',
      },
      {
        id: 'crabit-shot04',
        projectId: 'crabit-korea',
        title: 'Crabit Korea — Active Study',
        tag: '06 // CRABIT • SHOT 04',
        videoUrl: '/flow_plates/ready/flow_shot04_active_study.mp4',
        posterUrl: '/storyboard/Crabit/4.svg',
      },
      {
        id: 'puffy-act03',
        projectId: 'puffy',
        title: 'PUFFY® — Core Explosion',
        tag: '07 // PUFFY • ACT 03',
        videoUrl: `${r2Base}/puffy/behind_the_seams/weave_media/act03_clip01_core_explosion_bloom.mp4`,
        posterUrl: '/storyboard/puffy/plate_06_act03_mattress_anatomy.png',
      },
      {
        id: 'chai-cut02',
        projectId: 'chai-meritz-2611',
        title: 'Chai × Meritz — Cut 02',
        tag: '08 // CHAI • CUT 02',
        videoUrl: '/assets/chai/video/cut_02.mp4',
        posterUrl: '/assets/chai/storyboard/plate_02.png',
      },
      {
        id: 'aniara-s05a',
        projectId: 'aniara',
        title: 'ANIARA — S05A Wire Cyber',
        tag: '09 // ANIARA • S05A',
        videoUrl: `${r2Base}/aniara/behind_the_seams/weave_media/s05a_wire_cyber.mp4`,
        posterUrl: '/storyboard/aniara/s05a_cera_wire_composite.png',
      },
      {
        id: 'crabit-shot05',
        projectId: 'crabit-korea',
        title: 'Crabit Korea — Gate Takeoff',
        tag: '10 // CRABIT • SHOT 05',
        videoUrl: '/flow_plates/ready/flow_shot05_gate_takeoff.mp4',
        posterUrl: '/storyboard/Crabit/5.svg',
      },
      {
        id: 'puffy-act02',
        projectId: 'puffy',
        title: 'PUFFY® — Japandi Royal',
        tag: '11 // PUFFY • ACT 02',
        videoUrl: `${r2Base}/puffy/behind_the_seams/weave_media/act02_shot08_hero_classic_japandi_royal.mp4`,
        posterUrl: '/storyboard/puffy/plate_05_act02_bedroom_sanctuary.png',
      },
      {
        id: 'chai-cut05',
        projectId: 'chai-meritz-2611',
        title: 'Chai × Meritz — Cut 05',
        tag: '12 // CHAI • CUT 05',
        videoUrl: '/assets/chai/video/cut_05.mp4',
        posterUrl: '/assets/chai/storyboard/plate_05.png',
      },
    ];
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
                pinTrigger.start + (pinTrigger.end - pinTrigger.start) * 0.78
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
    },
    [orderedProjects, handleSelectProject, isReducedMotion, scrollToElement]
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
    const blueprintScenes = activeProject.productionBlueprint?.scenes ?? [];
    const matrixScenes = activeProject.sceneMatrix ?? [];

    // V1: Story / Scenes across 0% -> 100%
    const v1Clips: NleClipItem[] =
      blueprintScenes.length > 0
        ? blueprintScenes.map((scene, idx) => {
            const startPct = (idx / blueprintScenes.length) * 100;
            const endPct = ((idx + 1) / blueprintScenes.length) * 100;
            const stepNum = pad2(idx + 1);
            const tags = [
              scene.ratioTag,
              scene.sourceTag,
              scene.phaseTag?.[currentLang],
            ].filter((t): t is string => Boolean(t));

            return {
              id: `${activeProject.id}-v1-${scene.id}-${idx}`,
              trackId: 'V1',
              stepNumber: stepNum,
              label: scene.tabLabel || `S${stepNum}`,
              stepTitle: scene.title[currentLang],
              description: scene.visualActing[currentLang],
              startPct,
              endPct,
              timecodeIn: pctToSmpte(startPct, totalFrames, fps),
              timecodeOut: pctToSmpte(endPct, totalFrames, fps),
              accentColor: activeProject.themeColor,
              thumbnailUrl: encodeURI(scene.plateImageUrl),
              mediaUrl: encodeURI(scene.plateImageUrl),
              tags,
            };
          })
        : matrixScenes.map((cut, idx) => {
            const startPct = (idx / Math.max(1, matrixScenes.length)) * 100;
            const endPct = ((idx + 1) / Math.max(1, matrixScenes.length)) * 100;
            const stepNum = pad2(idx + 1);
            return {
              id: `${activeProject.id}-v1-${cut.cutNumber}-${idx}`,
              trackId: 'V1',
              stepNumber: stepNum,
              label: cut.cutNumber,
              stepTitle: cut.title[currentLang],
              description: cut.translation[currentLang] || cut.visualPrompt,
              startPct,
              endPct,
              timecodeIn: pctToSmpte(startPct, totalFrames, fps),
              timecodeOut: pctToSmpte(endPct, totalFrames, fps),
              accentColor: activeProject.themeColor,
              tags: [activeProject.aspectRatio, activeProject.architecture.codeTrack.tool],
            };
          });

    // V2: B-Roll & AI discrete production beats
    const v2Labels = [
      'THREE.JS DEPTH',
      'WEAVE V2V',
      'FLOW PLATES',
      '3D ANATOMY',
    ];
    const v2Windows: Array<[number, number]> = [
      [2, 24],
      [27, 49],
      [52, 74],
      [77, 98],
    ];
    const v2Clips: NleClipItem[] = v2Windows.map(([startPct, endPct], idx) => {
      const sceneRef = blueprintScenes[Math.min(idx * 2, Math.max(0, blueprintScenes.length - 1))];
      const label =
        sceneRef?.sourceTag?.split('+')[0]?.trim() ||
        v2Labels[idx % v2Labels.length];
      return {
        id: `${activeProject.id}-v2-beat-${idx}`,
        trackId: 'V2',
        stepNumber: pad2(idx + 1),
        label,
        stepTitle: `${activeProject.architecture.visualTrack.tool} // ${label}`,
        description:
          sceneRef?.motionSpecs?.[currentLang] ??
          activeProject.architecture.visualTrack.role[currentLang],
        startPct,
        endPct,
        timecodeIn: pctToSmpte(startPct, totalFrames, fps),
        timecodeOut: pctToSmpte(endPct, totalFrames, fps),
        accentColor: '#38BDF8',
        tags: [activeProject.architecture.visualTrack.tool, label],
      };
    });

    // V3: Captions / HUD discrete overlay beats
    const v3Beats = [
      { label: 'HUD RETICLE', start: 4, end: 22 },
      { label: 'KINETIC SUBTITLES', start: 25, end: 51 },
      { label: 'GUARDRAILS', start: 54, end: 76 },
      { label: 'OUTRO TRAILS', start: 79, end: 97 },
    ];
    const v3Clips: NleClipItem[] = v3Beats.map((beat, idx) => ({
      id: `${activeProject.id}-v3-beat-${idx}`,
      trackId: 'V3',
      stepNumber: pad2(idx + 1),
      label: beat.label,
      stepTitle: `${activeProject.architecture.codeTrack.tool} // ${beat.label}`,
      description: activeProject.architecture.codeTrack.role[currentLang],
      startPct: beat.start,
      endPct: beat.end,
      timecodeIn: pctToSmpte(beat.start, totalFrames, fps),
      timecodeOut: pctToSmpte(beat.end, totalFrames, fps),
      accentColor: 'var(--accent-sec)',
      tags: activeProject.architecture.guardrails.slice(0, 3),
    }));

    // A1: Voiceover discrete stems
    const a1Windows: Array<[number, number]> = [
      [3, 25],
      [28, 52],
      [55, 76],
      [79, 96],
    ];
    const a1Clips: NleClipItem[] = a1Windows.map(([startPct, endPct], idx) => {
      const sceneRef = blueprintScenes[Math.min(idx * 2, Math.max(0, blueprintScenes.length - 1))];
      const voLine =
        sceneRef?.voiceover?.[currentLang === 'vi' ? 'vn' : currentLang] ??
        sceneRef?.voiceover?.en ??
        sceneRef?.voiceover?.kr;
      return {
        id: `${activeProject.id}-a1-stem-${idx}`,
        trackId: 'A1',
        stepNumber: pad2(idx + 1),
        label: `VO STEM 0${idx + 1}`,
        stepTitle: `${activeProject.telemetry.audioSpec} // STEM 0${idx + 1}`,
        description:
          voLine ??
          'Frame-accurate dialogue & voiceover stem locked to SMPTE timecode.',
        startPct,
        endPct,
        timecodeIn: pctToSmpte(startPct, totalFrames, fps),
        timecodeOut: pctToSmpte(endPct, totalFrames, fps),
        accentColor: '#10B981',
        tags: [activeProject.telemetry.audioSpec, `STEM 0${idx + 1}`],
      };
    });

    // A2: Music & SFX discrete cues
    const a2Cues = [
      { label: 'EBU R128', start: 0, end: 23 },
      { label: 'FOLEY', start: 26, end: 48 },
      { label: 'RISER', start: 51, end: 73 },
      { label: 'IMPACT', start: 75, end: 99 },
    ];
    const a2Clips: NleClipItem[] = a2Cues.map((cue, idx) => {
      const sceneRef = blueprintScenes[Math.min(idx * 2, Math.max(0, blueprintScenes.length - 1))];
      return {
        id: `${activeProject.id}-a2-cue-${idx}`,
        trackId: 'A2',
        stepNumber: pad2(idx + 1),
        label: cue.label,
        stepTitle: `SFX & MASTER // ${cue.label}`,
        description:
          sceneRef?.audioSfxCue?.[currentLang] ??
          'Calibrated room tone, foley transients, and EBU R128 mastering bed.',
        startPct: cue.start,
        endPct: cue.end,
        timecodeIn: pctToSmpte(cue.start, totalFrames, fps),
        timecodeOut: pctToSmpte(cue.end, totalFrames, fps),
        accentColor: '#F59E0B',
        tags: ['EBU R128', cue.label],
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
    <div className="min-h-screen bg-[#070708] text-[#F4F2EE] relative selection:bg-[#5322FF] selection:text-[#F4F2EE] hud-sharp">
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

      {/* 2. ABOVE THE FOLD: CINEMA LOBBY (Pure CSS 3D Cylinder + GSAP Auto-Orbit) */}
      <section
        id="cinema-lobby"
        className="min-h-screen flex flex-col justify-center pt-20 pb-16 relative z-10 isolate overflow-hidden"
      >
        <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-10 mb-2 sm:mb-4">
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
      </section>

      {/* 3. SINGLE-TRACK 4-CHAPTER SCROLL RAIL */}
      <main className="relative">
        {/* CHAPTER 01: INTRO // MASTER SCREENING (PINNED) */}
        <section id="chapter-01-intro" className="scroll-mt-16 border-t border-white/[0.08]">
          <GsapScrollStage
            mode="intro-pin"
            pin={true}
            scrub={0.6}
            end="+=115%"
            syncHashReset={true}
            resetKey={activeProject.id}
            reducedMotion={isReducedMotion}
            className="min-h-[88vh] flex items-center"
          >
            <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-20 pb-16 sm:py-16">
              {/* Compact Top Emotional Hook */}
              <div
                data-gsap-stage="copy"
                className="flex flex-wrap items-center justify-between gap-3 mb-4"
              >
                <div className="inline-flex flex-wrap items-center gap-2.5 type-telemetry-tag text-[var(--accent-sec)]">
                  <Film size={14} />
                  <span>01 INTRO // MASTER SCREENING • {activeProject.id.toUpperCase()}</span>
                  <span className="hidden sm:inline text-[var(--fg-3)]">
                    • {activeProject.categoryBadge}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={scrollToLobby}
                  className="pointer-events-auto relative z-20 inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--surface-2)] border border-[var(--line-2)] hover:border-[var(--accent-sec)] type-telemetry-tag text-[var(--fg-2)] hover:text-[var(--accent-sec)] transition-colors cursor-pointer"
                >
                  <ArrowUp size={12} />
                  <span>Back to Cinema Lobby</span>
                </button>
              </div>

              <div className="mb-4 sm:mb-5">
                <EditorialMixText
                  as="h2"
                  text={`${activeProject.title} *screening*`}
                  lang={editorialLang}
                  className="type-section-display text-[var(--fg)]"
                />
                <p
                  data-gsap-stage="layer"
                  className="mt-1.5 type-body-readable max-w-3xl line-clamp-2"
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
            scrub={0.6}
            end="+=140%"
            syncHashReset={true}
            resetKey={activeProject.id}
            reducedMotion={isReducedMotion}
            onProgressChange={setNleProgress}
            className="min-h-[90vh] flex items-center"
          >
            <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
              <div
                data-gsap-stage="copy"
                className="flex flex-wrap items-center justify-between gap-3 mb-5"
              >
                <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--accent-sec)]">
                  <Layers size={14} />
                  <span>02 NLE PROCESS // FILM WORKSTATION</span>
                </div>
                <span className="type-telemetry-tag text-[var(--fg-2)]">
                  SCROLL SCRUB PLAYHEAD: {Math.round(nleProgress * 100)}%
                </span>
              </div>

              <div data-gsap-stage="hero">
                <NleProcessSimulator
                  clips={projectNleClips}
                  progress={nleProgress}
                  onProgressChange={(next) => setNleProgress(next)}
                  totalDurationLabel={totalDurationLabel}
                  fps={activeProject.video.fps}
                  timelineTabLabel="NLE TIMELINE"
                  pillarsTabLabel="STRATEGIC PILLARS"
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
                      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-6 relative overflow-hidden bg-[#0B0B0D]">
                        {/* Subtle Radial Ambient Glow */}
                        <div
                          className="pointer-events-none absolute inset-0"
                          aria-hidden="true"
                          style={{
                            background: `radial-gradient(65% 80% at 18% 25%, ${activeProject.themeColor}1F 0%, transparent 65%)`,
                          }}
                        />

                        {/* Left (lg:col-span-8): Ibad Step Spec Card */}
                        <div className="relative z-10 lg:col-span-8 flex flex-col justify-between gap-5 min-w-0">
                          <div className="flex items-start gap-4 sm:gap-6">
                            {/* Giant Hollow/Outlined Step Number */}
                            <div
                              className="font-display font-bold leading-none select-none shrink-0 tabular-nums"
                              style={{
                                WebkitTextStroke: '1px rgba(244, 242, 238, 0.22)',
                                color: 'transparent',
                                fontSize: 'clamp(3.5rem, 6vw, 5.5rem)',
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
                          <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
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
                        <div className="relative z-10 lg:col-span-4 flex flex-col border border-[var(--line)] bg-[var(--bg)] rounded-md overflow-hidden">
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

                          <div className="relative flex-1 min-h-[172px] flex items-center justify-center bg-[var(--bg)] overflow-hidden p-2">
                            {monitorMediaUrl ? (
                              <div
                                className={
                                  isVertical
                                    ? 'relative h-[168px] aspect-[9/16] overflow-hidden bg-black'
                                    : 'relative w-full aspect-video max-h-[188px] overflow-hidden bg-black'
                                }
                              >
                                <img
                                  key={monitorMediaUrl}
                                  src={monitorMediaUrl}
                                  alt={activeV1Scene?.stepTitle ?? activeProject.title}
                                  className="w-full h-full object-cover"
                                />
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-16 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-14 pb-4">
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
            className="scroll-mt-20 border-t border-[var(--line)] py-8 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto"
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
