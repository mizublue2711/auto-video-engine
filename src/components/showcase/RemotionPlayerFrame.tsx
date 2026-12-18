import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import {
  Play,
  Pause,
  RotateCcw,
  Activity,
  Layers,
  Crosshair,
  Eye,
  Download,
  Repeat,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MasterCompositeScene } from '../../scenes/MasterCompositeScene';
import { StudyGearConvergenceScene } from '../../scenes/StudyGearConvergenceScene';
import { ShowcaseDictionary } from '../../i18n/showcaseDict';
import { ProjectComprehensive, SupportedLang } from '../../data/types';
import {
  buildJourneyMilestones,
  buildScreeningStages,
  formatTimecodeSec,
  getModeLabels,
  progressToScrollBucket,
  resolveProjectMode,
  ScreeningStage,
} from './screeningStageUtils';

class PlayerErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: unknown) {
    console.warn('Remotion Player encountered an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--bg)] p-6 text-center font-mono">
          <div className="text-4xl mb-3 text-[var(--fg)]">🎬</div>
          <div className="text-[var(--fg)] font-bold text-sm mb-1">[ ⏣ CANVAS INITIALIZING ]</div>
          <div className="text-xs text-[var(--fg-3)] max-w-md">
            Remotion Virtual Canvas is mounting visual sequences. Click below to retry.
          </div>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-4 px-4 py-1.5 bg-[var(--surface-2)] border border-[var(--line)] text-[var(--fg)] text-xs font-bold hover:bg-[var(--fg)] hover:text-[var(--bg)] transition-all"
          >
            RELOAD CANVAS
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface RemotionPlayerFrameProps {
  dict: ShowcaseDictionary['hero']['player'];
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  progress?: number;
}

export const RemotionPlayerFrame: React.FC<RemotionPlayerFrameProps> = ({
  dict,
  activeProject,
  currentLang,
  progress,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const lastScrollBucketRef = useRef<number>(0);
  const isManualWatchRef = useRef<boolean>(false);
  const userPausedRef = useRef<boolean>(false);
  const programmaticPlayRef = useRef<boolean>(false);
  const programmaticPauseRef = useRef<boolean>(false);
  const isMutedRef = useRef<boolean>(true);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  isMutedRef.current = isMuted;
  const [currentFrame, setCurrentFrame] = useState(0);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [mediaDurationSec, setMediaDurationSec] = useState<number | null>(null);
  const [telemetryMode, setTelemetryMode] = useState(false);
  const [selectedComp, setSelectedComp] = useState<'commercial' | 'convergence'>('commercial');
  const [mp4Format, setMp4Format] = useState<'9:16' | '1:1'>('9:16');
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const [loopStage, setLoopStage] = useState(false);

  const fps = Math.max(1, activeProject.video.fps || activeProject.telemetry.fps || 24);
  const nominalDurationSec = Math.max(1, activeProject.video.durationInFrames / fps);
  const totalDurationSec =
    mediaDurationSec && mediaDurationSec > 0 ? mediaDurationSec : nominalDurationSec;

  const projectMode = useMemo(() => resolveProjectMode(activeProject), [activeProject]);
  const modeLabels = useMemo(
    () => getModeLabels(projectMode, currentLang),
    [projectMode, currentLang]
  );

  const stages = useMemo(
    () => buildScreeningStages(activeProject, currentLang, totalDurationSec, fps),
    [activeProject, currentLang, totalDurationSec, fps]
  );

  const journeyMilestones = useMemo(
    () => buildJourneyMilestones(activeProject, stages, currentLang),
    [activeProject, stages, currentLang]
  );

  useEffect(() => {
    setMp4Format('9:16');
    setIsPlaying(false);
    setIsMuted(true);
    setCurrentFrame(0);
    setCurrentTimeSec(0);
    setMediaDurationSec(null);
    setSelectedStageIdx(0);
    setLoopStage(false);
    isManualWatchRef.current = false;
    userPausedRef.current = false;
    programmaticPlayRef.current = false;
    programmaticPauseRef.current = false;
    lastScrollBucketRef.current = 0;
  }, [activeProject.id]);

  // Active Remotion composition specs
  const activeConfig =
    selectedComp === 'commercial'
      ? {
          component: MasterCompositeScene,
          durationInFrames: 894,
          fps: 24,
          width: 1920,
          height: 1080,
          title: dict.compCommercial,
        }
      : {
          component: StudyGearConvergenceScene,
          durationInFrames: 180,
          fps: 30,
          width: 1920,
          height: 1080,
          title: dict.compConvergence,
        };

  // STEP 1: Viewport Autoplay (threshold 0.35) & Leave-Pause
  useEffect(() => {
    const container = playerContainerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        setIsInView(visible);

        if (visible) {
          if (userPausedRef.current) return;
          if (activeProject.video.type === 'remotion-comp') {
            const player = playerRef.current;
            if (player && !player.isPlaying()) {
              try {
                player.play();
                setIsPlaying(true);
              } catch {
                // Ignore before mount
              }
            }
          } else {
            const vid = videoRef.current;
            if (vid && vid.paused) {
              vid.muted = isMutedRef.current;
              programmaticPlayRef.current = true;
              void vid.play().catch(() => {
                programmaticPlayRef.current = false;
              });
            }
          }
        } else {
          isManualWatchRef.current = false;
          userPausedRef.current = false;
          if (activeProject.video.type === 'remotion-comp') {
            const player = playerRef.current;
            if (player && player.isPlaying()) {
              try {
                player.pause();
                setIsPlaying(false);
              } catch {
                // Ignore before mount
              }
            }
          } else {
            const vid = videoRef.current;
            if (vid && !vid.paused) {
              programmaticPauseRef.current = true;
              vid.pause();
            }
          }
        }
      },
      { threshold: [0, 0.35, 0.5] }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [
    activeProject.id,
    activeProject.video.type,
    activeProject.aspectRatio,
    mp4Format,
  ]);

  // STEP 2: Edge-triggered one-shot stage jump (never pixel-lock playback)
  useEffect(() => {
    if (progress === undefined || !Number.isFinite(progress) || stages.length === 0) return;

    const scrollBucket = progressToScrollBucket(progress, stages.length);
    if (scrollBucket === lastScrollBucketRef.current) return;
    lastScrollBucketRef.current = scrollBucket;

    if (isManualWatchRef.current || !isInView) return;

    const targetStage = stages[scrollBucket];
    if (!targetStage) return;

    setSelectedStageIdx(targetStage.index);
    setCurrentTimeSec(targetStage.startSec);

    if (activeProject.video.type === 'remotion-comp') {
      const targetFrame = Math.min(
        activeConfig.durationInFrames - 1,
        Math.max(0, targetStage.startFrame)
      );
      setCurrentFrame(targetFrame);
      const player = playerRef.current;
      if (player) {
        try {
          player.seekTo(targetFrame);
          if (!userPausedRef.current && !player.isPlaying()) {
            player.play();
            setIsPlaying(true);
          }
        } catch {
          // Ignore before mount
        }
      }
      return;
    }

    const vid = videoRef.current;
    if (vid) {
      if (vid.readyState >= 1) {
        vid.currentTime = Math.min(
          Math.max(0, targetStage.startSec),
          Math.max(0, (vid.duration || totalDurationSec) - 0.1)
        );
      }
      if (!userPausedRef.current && vid.paused) {
        vid.muted = isMutedRef.current;
        programmaticPlayRef.current = true;
        void vid.play().catch(() => {
          programmaticPlayRef.current = false;
        });
      }
    }
  }, [
    progress,
    stages,
    isInView,
    totalDurationSec,
    activeProject.video.type,
    activeConfig.durationInFrames,
  ]);

  // Resolve active stage from currentTimeSec
  const activeStageIndex = useMemo(() => {
    if (stages.length === 0) return 0;
    const foundIdx = stages.findIndex(
      (s, i) =>
        currentTimeSec >= s.startSec - 0.05 &&
        (currentTimeSec < s.endSec - 0.02 || i === stages.length - 1)
    );
    return foundIdx >= 0 ? foundIdx : selectedStageIdx;
  }, [stages, currentTimeSec, selectedStageIdx]);

  const activeStage: ScreeningStage = stages[activeStageIndex] ?? stages[0];
  const themeColor = activeProject.themeColor || '#FFFFFF';

  const activeMilestoneIndex = useMemo(() => {
    if (journeyMilestones.length === 0) return 0;
    let bestIdx = 0;
    let bestDist = Infinity;
    journeyMilestones.forEach((m, idx) => {
      const dist = Math.abs(m.linkedStageIndex - activeStageIndex);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [journeyMilestones, activeStageIndex]);

  // Track Remotion Player playback frame
  useEffect(() => {
    if (activeProject.video.type !== 'remotion-comp') return;
    const player = playerRef.current;
    if (!player) return;

    const interval = setInterval(() => {
      try {
        if (!player.isPlaying()) return;
        const frame = player.getCurrentFrame();
        setCurrentFrame(frame);
        setCurrentTimeSec(frame / activeConfig.fps);

        if (loopStage && activeStage && selectedComp === 'commercial') {
          const endFrame = Math.min(activeConfig.durationInFrames - 1, activeStage.endFrame);
          if (frame >= endFrame || frame < activeStage.startFrame) {
            player.seekTo(activeStage.startFrame);
          }
        }
      } catch {
        // Safe fallback
      }
    }, 1000 / activeConfig.fps);
    return () => clearInterval(interval);
  }, [
    activeProject.video.type,
    activeConfig.fps,
    activeConfig.durationInFrames,
    selectedComp,
    loopStage,
    activeStage,
  ]);

  const seekToStage = useCallback(
    (stage: ScreeningStage, autoPlay = true) => {
      isManualWatchRef.current = true;
      userPausedRef.current = false;
      setSelectedStageIdx(stage.index);
      setCurrentTimeSec(stage.startSec);

      if (activeProject.video.type === 'remotion-comp') {
        if (playerRef.current) {
          const targetFrame = Math.min(
            activeConfig.durationInFrames - 1,
            Math.max(0, stage.startFrame)
          );
          playerRef.current.seekTo(targetFrame);
          setCurrentFrame(targetFrame);
          if (autoPlay && !playerRef.current.isPlaying()) {
            playerRef.current.play();
            setIsPlaying(true);
          }
        }
        return;
      }

      const vid = videoRef.current;
      if (vid) {
        if (!stage.clipUrl) {
          vid.currentTime = Math.min(
            Math.max(0, stage.startSec),
            Math.max(0, (vid.duration || totalDurationSec) - 0.1)
          );
        }
        if (autoPlay) {
          vid.muted = isMuted;
          programmaticPlayRef.current = true;
          void vid.play().catch(() => {
            programmaticPlayRef.current = false;
          });
        }
      }
    },
    [activeProject.video.type, activeConfig.durationInFrames, totalDurationSec, isMuted]
  );

  const toggleMute = useCallback(() => {
    isManualWatchRef.current = true;
    setIsMuted((prev) => {
      const next = !prev;
      if (activeProject.video.type === 'remotion-comp') {
        try {
          if (next) {
            playerRef.current?.mute();
          } else {
            playerRef.current?.unmute();
          }
        } catch {
          // Ignore before mount
        }
      } else if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  }, [activeProject.video.type]);

  const handleVideoLoadedData = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = isMuted;
    if (isInView && !userPausedRef.current && vid.paused) {
      programmaticPlayRef.current = true;
      void vid.play().catch(() => {
        programmaticPlayRef.current = false;
      });
    }
  };

  const handleVideoPlay = () => {
    if (programmaticPlayRef.current) {
      programmaticPlayRef.current = false;
    } else {
      isManualWatchRef.current = true;
      userPausedRef.current = false;
    }
    setIsPlaying(true);
  };

  const handleVideoPause = () => {
    if (programmaticPauseRef.current) {
      programmaticPauseRef.current = false;
    } else if (videoRef.current && !videoRef.current.ended) {
      userPausedRef.current = true;
      isManualWatchRef.current = true;
    }
    setIsPlaying(false);
  };

  const handleVideoTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const t = vid.currentTime;
    setCurrentTimeSec(t);

    if (loopStage && activeStage && !activeStage.clipUrl) {
      if (t >= activeStage.endSec || t < activeStage.startSec - 0.25) {
        vid.currentTime = activeStage.startSec;
      }
    }
  };

  const getSequenceLabel = (frame: number): string => {
    if (selectedComp === 'convergence') {
      return 'SEQ 03 // STUDY_GEAR_CONVERGENCE (180f @ 30FPS)';
    }
    if (frame < 120) return 'SEQ 01 // ACADEMY_STRUGGLE (0-119f)';
    if (frame < 240) return 'SEQ 02 // MOBILE_HANDOVER (120-239f)';
    if (frame < 540) return 'SEQ 03 // STUDY_GEAR_CONVERGENCE (240-539f)';
    if (frame < 660) return 'SEQ 04 // BLACKBOARD_MATH_CHALLENGE (540-659f)';
    if (frame < 780) return 'SEQ 05 // GATE_TAKEOFF_FLIP (660-779f)';
    return 'SEQ 06 // K-FINTECH_DECOUPLED_OUTRO (780-894f)';
  };

  const togglePlay = () => {
    if (!playerRef.current) return;
    isManualWatchRef.current = true;
    if (playerRef.current.isPlaying()) {
      userPausedRef.current = true;
      playerRef.current.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      playerRef.current.play();
      setIsPlaying(true);
    }
  };

  const restartVideo = () => {
    if (!playerRef.current) return;
    isManualWatchRef.current = true;
    userPausedRef.current = false;
    playerRef.current.seekTo(0);
    playerRef.current.play();
    setIsPlaying(true);
  };

  const soundOnLabel =
    currentLang === 'kr'
      ? '소리 켜기'
      : currentLang === 'en'
        ? 'Sound On'
        : 'Bật tiếng / Sound On';
  const soundOffLabel =
    currentLang === 'kr'
      ? '음소거'
      : currentLang === 'en'
        ? 'Mute'
        : 'Tắt tiếng / Mute';

  const renderSoundTogglePill = () => (
    <button
      type="button"
      onClick={toggleMute}
      aria-pressed={!isMuted}
      data-sound-toggle="true"
      className={`px-3 py-1 rounded-full border type-telemetry-tag inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
        !isMuted
          ? 'bg-[var(--fg)] border-[var(--fg)] text-[var(--bg)] font-bold'
          : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--fg)] hover:border-[var(--fg-2)]'
      }`}
    >
      {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
      <span>{isMuted ? soundOnLabel : soundOffLabel}</span>
    </button>
  );

  const seconds = Math.floor(currentFrame / activeConfig.fps);
  const framesMod = currentFrame % activeConfig.fps;
  const timecode = `00:${String(seconds).padStart(2, '0')}:${String(framesMod).padStart(2, '0')}`;
  const progressPercent = ((currentFrame / activeConfig.durationInFrames) * 100).toFixed(1);

  // Full-width segmented scrubber (strict monochrome track; themeColor ONLY at active segment/playhead)
  const renderFullWidthScrubber = () => {
    const totalSpan = Math.max(
      0.5,
      stages.reduce((acc, s) => acc + s.durationSec, 0)
    );

    return (
      <div className="w-full mt-5 pt-4 border-t border-[var(--line)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-3 type-telemetry-tag text-[var(--fg-2)]">
            <span className="text-[var(--fg)] font-semibold">
              {activeStage.id} // {activeStage.stageRole}
            </span>
            <span className="text-[var(--fg-3)] tabular-nums">
              {formatTimecodeSec(currentTimeSec)} / {formatTimecodeSec(totalDurationSec)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setLoopStage((prev) => !prev)}
            className={`px-2.5 py-1 border type-telemetry-tag flex items-center gap-1.5 transition-colors cursor-pointer ${
              loopStage
                ? 'bg-[var(--fg)] border-[var(--fg)] text-[var(--bg)] font-bold'
                : 'bg-transparent border-[var(--line)] text-[var(--fg-3)] hover:border-[var(--fg-2)] hover:text-[var(--fg)]'
            }`}
          >
            <Repeat size={11} />
            <span>{loopStage ? modeLabels.loopStageOn : modeLabels.loopStageOff}</span>
          </button>
        </div>

        <div className="flex items-stretch gap-1 w-full">
          {stages.map((stage) => {
            const isActive = stage.index === activeStageIndex;
            const widthPct = Math.max(6, (stage.durationSec / totalSpan) * 100);
            const localProgress = isActive
              ? Math.min(
                  100,
                  Math.max(
                    0,
                    ((currentTimeSec - stage.startSec) / stage.durationSec) * 100
                  )
                )
              : currentTimeSec > stage.endSec
                ? 100
                : 0;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => seekToStage(stage)}
                style={{ flexBasis: `${widthPct}%`, flexGrow: 1 }}
                title={`${stage.id} ${stage.stageRole}: ${stage.title} (${stage.timecodeLabel})`}
                className={`group relative flex flex-col justify-between text-left px-2.5 py-2 border transition-colors cursor-pointer overflow-hidden ${
                  isActive
                    ? 'bg-white/[0.06] border-white/30 text-[var(--fg)]'
                    : 'bg-transparent border-[var(--line)] text-[var(--fg-3)] hover:text-[var(--fg)] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 font-mono text-[10px] leading-none mb-1.5">
                  <span
                    className="font-bold tabular-nums"
                    style={isActive ? { color: themeColor } : undefined}
                  >
                    {stage.id}
                  </span>
                  <span className="truncate opacity-75 hidden sm:inline">
                    {stage.stageRole}
                  </span>
                </div>

                {/* Monochrome Track; Brand Color ONLY on active segment fill + playhead */}
                <div className="relative w-full h-[3px] bg-white/[0.08]">
                  <div
                    className="h-full transition-all duration-100"
                    style={{
                      width: `${localProgress}%`,
                      backgroundColor: isActive ? themeColor : 'rgba(244,242,238,0.28)',
                    }}
                  />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-y-1/2 w-[2px] h-2.5"
                      style={{
                        left: `calc(${localProgress}% - 1px)`,
                        backgroundColor: themeColor,
                      }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Borderless 5-column horizontal hairline strip for 16:9 widescreen
  const renderWidescreenStageStrip = () => (
    <div className="w-full mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {stages.map((stage) => {
        const isActive = stage.index === activeStageIndex;
        return (
          <button
            key={stage.id}
            type="button"
            onClick={() => seekToStage(stage)}
            style={{
              borderTopColor: isActive ? themeColor : 'rgba(255,255,255,0.12)',
            }}
            className={`text-left pt-3 pb-2 border-t-2 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
              isActive ? 'text-[var(--fg)]' : 'text-[var(--fg-3)] hover:text-[var(--fg-2)]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className="type-telemetry-tag font-bold"
                  style={{ color: isActive ? themeColor : 'var(--fg-3)' }}
                >
                  {stage.id} · {stage.stageRole}
                </span>
                <span className="font-mono text-[10px] text-[var(--fg-3)] tabular-nums">
                  {stage.timecodeLabel}
                </span>
              </div>
              <div className="font-display font-semibold text-xs sm:text-sm text-[var(--fg)] leading-snug line-clamp-2">
                {stage.title}
              </div>
            </div>

            <div className="font-mono text-[10px] text-[var(--fg-3)] truncate">
              {stage.journeyStage} · {stage.motionSpec}
            </div>
          </button>
        );
      })}
    </div>
  );

  // ───────────────────────────────────────────────────────────────────────────
  // MP4-DIRECT PROJECTS (9:16, 1:1, or 16:9)
  // ───────────────────────────────────────────────────────────────────────────
  if (activeProject.video.type === 'mp4-direct') {
    const isSquare =
      (mp4Format === '1:1' && Boolean(activeProject.video.mp4SquareUrl)) ||
      activeProject.aspectRatio === '1:1';
    const isVertical = !isSquare && activeProject.aspectRatio === '9:16';

    const baseMp4Src =
      mp4Format === '1:1' && activeProject.video.mp4SquareUrl
        ? activeProject.video.mp4SquareUrl
        : activeProject.video.mp4Url;
    const activeMp4Src =
      loopStage && activeStage.clipUrl ? activeStage.clipUrl : baseMp4Src;

    const downloadLabel =
      currentLang === 'kr'
        ? 'MP4 다운로드'
        : currentLang === 'en'
          ? 'Download MP4'
          : 'Tải MP4';

    // MODE A: 9:16 VERTICAL OR 1:1 SQUARE -> BORDERLESS 3-COLUMN ASYMMETRIC STAGE
    if (isVertical || isSquare) {
      return (
        <div className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3.2fr)_minmax(0,5.6fr)_minmax(0,3.2fr)] gap-8 lg:gap-12 items-center">
            {/* LEFT COLUMN: BORDERLESS ANATOMY / SCENE BREAKDOWN */}
            <div className="flex flex-col justify-between gap-6 min-w-0">
              <div>
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-4 border-b border-[var(--line)]">
                  <span className="type-telemetry-tag text-[var(--fg-2)]">
                    01 // {modeLabels.leftHeader}
                  </span>
                  <span className="type-telemetry-tag text-[var(--fg-3)] tabular-nums">
                    {activeStage.id} / {String(stages.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Unboxed Active Stage Typographic Spotlight */}
                <div className="mb-5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="type-telemetry-tag text-[var(--fg-2)]">
                      {activeStage.stageRole}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--fg-3)] tabular-nums">
                      {activeStage.timecodeLabel}
                    </span>
                  </div>
                  <h3
                    className="font-display font-bold text-[var(--fg)] tracking-tight leading-[1.08] mb-2"
                    style={{ fontSize: 'clamp(1.5rem, 2.3vw, 2.25rem)' }}
                  >
                    {activeStage.title}
                  </h3>
                  <p className="font-korean text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed line-clamp-2">
                    {activeStage.stageGoal}
                  </p>
                </div>

                {/* Borderless 1px Horizontal Hairline Stage List */}
                <div className="border-b border-[var(--line)]">
                  {stages.map((stage) => {
                    const isActive = stage.index === activeStageIndex;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => seekToStage(stage)}
                        className={`relative w-full text-left py-2.5 border-t border-[var(--line)] transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                          isActive
                            ? 'text-[var(--fg)]'
                            : 'text-[var(--fg-3)] hover:text-[var(--fg-2)]'
                        }`}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-2 bottom-2 w-[2px]"
                            style={{ backgroundColor: themeColor }}
                          />
                        )}
                        <div className={`min-w-0 ${isActive ? 'pl-3' : 'pl-0'} transition-all`}>
                          <div className="font-mono text-[10px] uppercase tracking-wider flex items-center gap-2">
                            <span
                              className="font-bold tabular-nums"
                              style={isActive ? { color: themeColor } : undefined}
                            >
                              {stage.id}
                            </span>
                            <span>{stage.stageRole}</span>
                          </div>
                          <div className="font-korean text-xs truncate mt-0.5">
                            {stage.title}
                          </div>
                        </div>
                        <span className="font-mono text-[10px] shrink-0 opacity-70 tabular-nums">
                          {formatTimecodeSec(stage.startSec)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CENTER COLUMN: TALL, UNOBSTRUCTED 9:16 / 1:1 MASTER VIDEO */}
            <div className="order-first lg:order-none flex flex-col items-center justify-center min-w-0">
              <div
                ref={playerContainerRef}
                className={`relative overflow-hidden border border-white/[0.14] bg-black flex items-center justify-center transition-all duration-300 ${
                  isSquare
                    ? 'w-auto h-[56vh] max-h-[560px] max-w-full aspect-square'
                    : 'w-auto h-[64vh] max-h-[640px] max-w-full aspect-[9/16]'
                }`}
              >
                <video
                  ref={videoRef}
                  key={activeMp4Src}
                  src={activeMp4Src}
                  data-chapter-player="true"
                  controls
                  muted={isMuted}
                  playsInline
                  preload="auto"
                  loop={loopStage && Boolean(activeStage.clipUrl)}
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur) && dur > 0) {
                      setMediaDurationSec(dur);
                    }
                  }}
                  onLoadedData={handleVideoLoadedData}
                  onTimeUpdate={handleVideoTimeUpdate}
                  onPlay={handleVideoPlay}
                  onPause={handleVideoPause}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Clean Monochrome Interactive Controls Under Video */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {renderSoundTogglePill()}
                {activeProject.video.mp4SquareUrl && (
                  <>
                    <button
                      type="button"
                      onClick={() => setMp4Format('9:16')}
                      className={`px-3 py-1 border type-telemetry-tag transition-colors cursor-pointer ${
                        mp4Format === '9:16'
                          ? 'bg-[var(--fg)] border-[var(--fg)] text-[var(--bg)] font-bold'
                          : 'bg-transparent border-[var(--line)] text-[var(--fg-3)] hover:border-[var(--fg-2)] hover:text-[var(--fg)]'
                      }`}
                    >
                      9:16
                    </button>
                    <button
                      type="button"
                      onClick={() => setMp4Format('1:1')}
                      className={`px-3 py-1 border type-telemetry-tag transition-colors cursor-pointer ${
                        mp4Format === '1:1'
                          ? 'bg-[var(--fg)] border-[var(--fg)] text-[var(--bg)] font-bold'
                          : 'bg-transparent border-[var(--line)] text-[var(--fg-3)] hover:border-[var(--fg-2)] hover:text-[var(--fg)]'
                      }`}
                    >
                      1:1
                    </button>
                  </>
                )}

                <a
                  href={baseMp4Src}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="px-3 py-1 border border-[var(--line)] text-[var(--fg-2)] hover:border-[var(--fg)] hover:text-[var(--fg)] type-telemetry-tag inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download size={11} />
                  <span>{downloadLabel}</span>
                </a>
              </div>
            </div>

            {/* RIGHT COLUMN: 100% BORDERLESS VIEWER JOURNEY / MOTION TECH */}
            <div className="flex flex-col justify-between gap-6 min-w-0">
              <div>
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-5 border-b border-[var(--line)]">
                  <span className="type-telemetry-tag text-[var(--fg-2)]">
                    02 // {modeLabels.rightHeader}
                  </span>
                  <span className="type-telemetry-tag text-[var(--fg-3)]">
                    {fps} FPS · {activeProject.aspectRatio}
                  </span>
                </div>

                {/* 5 Stacked Borderless Editorial Progression Keywords */}
                <div className="space-y-2.5 mb-6">
                  {journeyMilestones.map((milestone) => {
                    const isActive = milestone.index === activeMilestoneIndex;
                    const linkedStage = stages[milestone.linkedStageIndex] ?? activeStage;
                    return (
                      <button
                        key={milestone.id}
                        type="button"
                        onClick={() => seekToStage(linkedStage)}
                        className={`w-full text-left flex items-center gap-3 transition-opacity duration-200 cursor-pointer ${
                          isActive ? 'opacity-100' : 'opacity-25 hover:opacity-60'
                        }`}
                      >
                        <span
                          className="w-2 h-2 shrink-0 transition-colors"
                          style={{
                            backgroundColor: isActive ? themeColor : 'rgba(244,242,238,0.4)',
                          }}
                        />
                        <span className="font-mono text-xs text-[var(--fg-3)] tabular-nums">
                          {milestone.id}
                        </span>
                        <span
                          className="font-display font-bold tracking-tight leading-tight text-[var(--fg)]"
                          style={{ fontSize: 'clamp(1.25rem, 1.8vw, 1.75rem)' }}
                        >
                          {milestone.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Single Clean Unboxed 2-Line Insight + Spec Note */}
                <div className="pt-4 border-t border-[var(--line)] space-y-1.5">
                  <p className="font-korean text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed line-clamp-2">
                    {activeStage.journeyNote}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--fg-3)] truncate">
                    {activeStage.motionSpec} · {activeStage.audioCue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* FULL-WIDTH SEGMENTED SCRUBBER ACROSS ALL 3 COLUMNS */}
          {renderFullWidthScrubber()}
        </div>
      );
    }

    // MODE B: 16:9 WIDESCREEN MP4 -> WIDE CINEMATIC PLAYER + FULL-WIDTH SCRUBBER + 5-COL HAIRLINE STRIP
    return (
      <div className="flex flex-col items-center justify-center w-full">
        <div
          ref={playerContainerRef}
          className="relative w-full max-w-[1220px] max-h-[48vh] aspect-video overflow-hidden border border-white/[0.14] bg-black flex items-center justify-center"
        >
          <video
            ref={videoRef}
            key={activeMp4Src}
            src={activeMp4Src}
            data-chapter-player="true"
            controls
            muted={isMuted}
            playsInline
            preload="auto"
            loop={loopStage && Boolean(activeStage.clipUrl)}
            onLoadedMetadata={(e) => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) {
                setMediaDurationSec(dur);
              }
            }}
            onLoadedData={handleVideoLoadedData}
            onTimeUpdate={handleVideoTimeUpdate}
            onPlay={handleVideoPlay}
            onPause={handleVideoPause}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="w-full mt-3 flex flex-wrap items-center justify-between gap-2">
          {renderSoundTogglePill()}
          <a
            href={baseMp4Src}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="px-3 py-1 border border-[var(--line)] text-[var(--fg-2)] hover:border-[var(--fg)] hover:text-[var(--fg)] type-telemetry-tag inline-flex items-center gap-1.5 transition-colors"
          >
            <Download size={11} />
            <span>{downloadLabel}</span>
          </a>
        </div>

        {renderFullWidthScrubber()}
        {renderWidescreenStageStrip()}
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // REMOTION-COMP PROJECTS (e.g. crabit-korea 16:9) — STRICT MONOCHROME
  // ───────────────────────────────────────────────────────────────────────────
  return (
    <div className="w-full">
      <div className="w-full max-w-[1220px] mx-auto">
        {/* 1. TOP TELEMETRY CONTROL BAR */}
        <div className="bg-[var(--surface-2)] border border-[var(--line)] border-b-0 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="flex items-center border border-[var(--line)] bg-[var(--bg)]">
              <button
                onClick={() => setTelemetryMode(false)}
                className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  !telemetryMode
                    ? 'bg-[var(--fg)] text-[var(--bg)] font-semibold'
                    : 'text-[var(--fg-3)] hover:text-[var(--fg)]'
                }`}
              >
                <Eye size={14} strokeWidth={1.5} />
                <span>{dict.modeMaster}</span>
              </button>
              <button
                onClick={() => setTelemetryMode(true)}
                className={`px-3 py-1.5 flex items-center gap-1.5 transition-colors cursor-pointer border-l border-[var(--line)] ${
                  telemetryMode
                    ? 'bg-[var(--fg)] text-[var(--bg)] font-semibold'
                    : 'text-[var(--fg-3)] hover:text-[var(--fg)]'
                }`}
              >
                <Activity size={14} strokeWidth={1.5} />
                <span>{dict.modeTelemetry}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[var(--fg-2)] border border-[var(--line)] bg-[var(--bg)] px-2 py-1">
              <Layers size={13} className="text-[var(--fg-2)]" />
              <select
                value={selectedComp}
                onChange={(e) => {
                  setSelectedComp(e.target.value as 'commercial' | 'convergence');
                  setCurrentFrame(0);
                  setCurrentTimeSec(0);
                }}
                className="bg-transparent text-[var(--fg)] text-[11px] font-mono outline-none cursor-pointer"
              >
                <option value="commercial" className="bg-[var(--surface-2)] text-[var(--fg)]">
                  [ 01 ] {dict.compCommercial}
                </option>
                <option value="convergence" className="bg-[var(--surface-2)] text-[var(--fg)]">
                  [ 02 ] {dict.compConvergence}
                </option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2.5 type-telemetry-tag text-[var(--fg-2)]">
            <div className="flex items-center gap-1.5 text-[var(--fg)] bg-[var(--bg)] border border-[var(--line)] px-2.5 py-1">
              <span className="w-1.5 h-1.5 bg-[var(--fg)] ac-rec-dot" />
              <span>{dict.fpsGauge}</span>
            </div>
            <div className="hidden sm:block text-[var(--fg-3)] border border-[var(--line)] px-2 py-1">
              {dict.resolution}
            </div>
            <div className="text-[var(--fg)] border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 tabular-nums">
              {dict.frameLabel}: {String(currentFrame).padStart(4, '0')} / {activeConfig.durationInFrames} ({progressPercent}%)
            </div>
          </div>
        </div>

        {/* 2. REMOTION PLAYER VIEWPORT */}
        <div
          ref={playerContainerRef}
          className="relative w-full aspect-video max-h-[48vh] bg-[var(--bg)] border border-[var(--line)] overflow-hidden group"
        >
          <div className="w-full h-full cursor-pointer" onClick={togglePlay}>
            <PlayerErrorBoundary>
              <Player
                ref={playerRef}
                component={activeConfig.component as any}
                durationInFrames={activeConfig.durationInFrames}
                compositionWidth={activeConfig.width}
                compositionHeight={activeConfig.height}
                fps={activeConfig.fps}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                }}
                loop
                autoPlay={false}
                initiallyMuted={true}
                showVolumeControls={false}
                acknowledgeRemotionLicense
              />
            </PlayerErrorBoundary>
          </div>

          {telemetryMode && (
            <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 sm:p-6 font-mono text-[10px] sm:text-xs">
              <div className="absolute inset-5 sm:inset-10 border border-dashed border-white/25 pointer-events-none">
                <span className="absolute -top-3 left-3 text-[9px] text-[var(--fg-2)] bg-[var(--bg)] px-1">
                  [ 80PX FRUSTUM SAFE MARGIN ]
                </span>
                <span className="absolute -bottom-3 right-3 text-[9px] text-[var(--fg-2)] bg-[var(--bg)] px-1">
                  [ BOUNDARY LOCK: CLAMPED ]
                </span>
              </div>

              <div className="flex justify-between items-start z-10">
                <div className="bg-[var(--bg)]/90 border border-[var(--line)] p-2.5 backdrop-blur-md max-w-xs space-y-1">
                  <div className="text-[var(--fg)] font-bold flex items-center gap-1.5">
                    <Crosshair size={12} />
                    <span>{getSequenceLabel(currentFrame)}</span>
                  </div>
                  <div className="text-[var(--fg-3)] text-[10px]">
                    <span>TIMECODE: </span>
                    <span className="text-[var(--fg)] font-bold">{timecode}</span>
                    <span className="ml-2">FPS: </span>
                    <span className="text-[var(--fg)] font-bold">{activeConfig.fps}.0</span>
                  </div>
                </div>

                <div className="bg-[var(--bg)]/90 border border-[var(--line)] p-2.5 backdrop-blur-md space-y-1 text-right">
                  <div className="text-[var(--fg)] font-bold">[ ⏣ MOTION_LOCKED ]</div>
                  <div className="text-[10px] text-[var(--fg-2)]">
                    SPRING DAMPING: 14 // MASS: 0.8
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-end z-10">
                <div className="bg-[var(--bg)]/90 border border-[var(--line)] p-2.5 backdrop-blur-md space-y-0.5">
                  <div className="text-[var(--fg)] font-bold">3D SPATIAL TELEMETRY</div>
                  <div className="text-[var(--fg-3)] text-[10px]">PITCH: -18.5° | DOLLY Z: 1000px</div>
                </div>
                <div className="bg-[var(--bg)]/90 border border-[var(--line)] p-2.5 backdrop-blur-md text-right space-y-0.5">
                  <div className="text-[var(--fg)] font-bold">AUDIO BUS: 15 CHANNELS</div>
                  <div className="text-[var(--fg-3)] text-[10px]">SFX SYNCHRONIZED PER FRAME</div>
                </div>
              </div>
            </div>
          )}

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[var(--bg)]/80 border border-[var(--line)] px-3 py-1 text-[10px] font-mono text-[var(--fg-3)] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-30">
            {dict.clickHint}
          </div>
        </div>

        {/* 3. MONOCHROME CONTROL STRIP */}
        <div className="bg-[var(--surface-2)] border border-[var(--line)] border-t-0 p-3 sm:p-4 flex items-center justify-between gap-4 font-mono text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="px-4 py-2 bg-[var(--fg)] hover:bg-white text-[var(--bg)] font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause size={14} strokeWidth={2} />
                  <span>PAUSE</span>
                </>
              ) : (
                <>
                  <Play size={14} strokeWidth={2} />
                  <span>PLAY</span>
                </>
              )}
            </button>

            <button
              onClick={restartVideo}
              className="p-2 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--fg)] text-[var(--fg-3)] hover:text-[var(--fg)] transition-all cursor-pointer"
              title="Restart Video from Frame 0"
            >
              <RotateCcw size={14} strokeWidth={1.5} />
            </button>

            {renderSoundTogglePill()}
          </div>

          <div className="flex-1 hidden sm:flex items-center gap-3">
            <span className="text-[11px] text-[var(--fg-3)] tabular-nums">{timecode}</span>
            <div className="flex-1 relative h-1 bg-white/[0.10]">
              <div
                className="h-full transition-all"
                style={{ width: `${progressPercent}%`, backgroundColor: themeColor }}
              />
            </div>
            <span className="text-[11px] text-[var(--fg-2)] tabular-nums">{progressPercent}%</span>
          </div>

          <a
            href={activeProject.downloads.mp4Master}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="px-2.5 py-1.5 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--fg)] text-[var(--fg-2)] hover:text-[var(--fg)] text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all"
            title="Download Master MP4"
          >
            <Download size={12} strokeWidth={2} />
            <span className="hidden sm:inline">MP4</span>
          </a>
        </div>
      </div>

      {/* 4. FULL-WIDTH SEGMENTED SCRUBBER + BORDERLESS 5-COL HAIRLINE STRIP */}
      {renderFullWidthScrubber()}
      {renderWidescreenStageStrip()}
    </div>
  );
};
