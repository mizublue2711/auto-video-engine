import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Download,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ImageOff,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ShowcaseDictionary } from '../../i18n/showcaseDict';
import { ProjectComprehensive, SupportedLang } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';
import {
  formatTimecodeSec,
  getModeLabels,
  parseTimeRange,
  resolveProjectMode,
} from './screeningStageUtils';

interface StoryboardBlueprintSectionProps {
  dict: ShowcaseDictionary['storyboardViewer'];
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  onOpenModal: () => void;
}

const CARD_LABELS: Record<
  SupportedLang,
  {
    voiceover: string;
    visual: string;
    motion: string;
    audio: string;
    prev: string;
    next: string;
    plateOf: (idx: number, total: number) => string;
    pdfBottom: string;
  }
> = {
  vi: {
    voiceover: '🗣️ LỜI DẪN (VOICEOVER NARRATION)',
    visual: '👁️ BỐI CẢNH & HÀNH ĐỘNG (VISUAL & ACTING)',
    motion: '📐 QUY CHUẨN ĐỘNG HỌC (MATHEMATICAL MOTION SPECS)',
    audio: '🔊 FRAME-SYNCED AUDIO CUE / SFX',
    prev: 'CẢNH TRƯỚC',
    next: 'CẢNH TIẾP',
    plateOf: (idx, total) => `PLATE ${idx} / ${total}`,
    pdfBottom: 'TẢI BẢN PDF BLUEPRINT',
  },
  kr: {
    voiceover: '🗣️ 내레이션 (VOICEOVER NARRATION)',
    visual: '👁️ 비주얼 & 액팅 (VISUAL & ACTING)',
    motion: '📐 수학적 모션 규격 (MATHEMATICAL MOTION SPECS)',
    audio: '🔊 프레임 싱크 오디오 큐 / SFX',
    prev: '이전 컷',
    next: '다음 컷',
    plateOf: (idx, total) => `PLATE ${idx} / ${total}`,
    pdfBottom: '블루프린트 PDF 다운로드',
  },
  en: {
    voiceover: '🗣️ VOICEOVER NARRATION',
    visual: '👁️ VISUAL & ACTING',
    motion: '📐 MATHEMATICAL MOTION SPECS',
    audio: '🔊 FRAME-SYNCED AUDIO CUE / SFX',
    prev: 'PREV SCENE',
    next: 'NEXT SCENE',
    plateOf: (idx, total) => `PLATE ${idx} OF ${total}`,
    pdfBottom: 'DOWNLOAD BLUEPRINT PDF',
  },
};

export const StoryboardBlueprintSection: React.FC<StoryboardBlueprintSectionProps> = ({
  dict,
  activeProject,
  currentLang,
  onOpenModal,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [previewCut, setPreviewCut] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const cutVideoRef = useRef<HTMLVideoElement>(null);

  const blueprint = activeProject.productionBlueprint;
  const scenes = blueprint?.scenes ?? [];
  const fps = Math.max(1, activeProject.video.fps || activeProject.telemetry.fps || 24);
  const totalDurationSec = Math.max(1, activeProject.video.durationInFrames / fps);
  const modeLabels = useMemo(
    () => getModeLabels(resolveProjectMode(activeProject), currentLang),
    [activeProject, currentLang]
  );

  // Reset active scene index, image error & preview state when switching projects
  useEffect(() => {
    setActiveIdx(0);
    setImgError(false);
    setPreviewCut(false);
    setIsMuted(true);
  }, [activeProject.id]);

  // Reset image error state when switching scenes
  useEffect(() => {
    setImgError(false);
  }, [activeIdx]);

  const safeIdx = activeIdx < scenes.length ? activeIdx : 0;
  const activeScene = scenes[safeIdx];

  const cutRange = useMemo(
    () =>
      parseTimeRange(
        activeScene?.timecode,
        fps,
        totalDurationSec,
        safeIdx,
        Math.max(1, scenes.length)
      ),
    [activeScene?.timecode, fps, totalDurationSec, safeIdx, scenes.length]
  );

  const canPreviewCut =
    Boolean(activeScene?.clipUrl || activeProject.video.mp4Url) &&
    (Boolean(activeScene?.clipUrl) || cutRange.hasExplicitRange);

  useEffect(() => {
    if (!canPreviewCut && previewCut) {
      setPreviewCut(false);
    }
  }, [canPreviewCut, previewCut]);

  useEffect(() => {
    if (!previewCut) return;
    const vid = cutVideoRef.current;
    if (!vid) return;
    if (!activeScene?.clipUrl) {
      vid.currentTime = cutRange.startSec;
    }
    void vid.play().catch(() => {});
  }, [previewCut, safeIdx, activeScene?.clipUrl, cutRange.startSec]);

  if (scenes.length === 0) {
    return null;
  }

  const labels = CARD_LABELS[currentLang];
  const pdfUrl = activeProject.downloads.storyboardPdf;
  const pdfFileName = pdfUrl ? pdfUrl.split('/').pop() || 'Storyboard_Blueprint.pdf' : undefined;
  const themeColor = activeProject.themeColor || '#00E5FF';

  const handlePrev = () => {
    setActiveIdx((prev) => (prev > 0 ? prev - 1 : scenes.length - 1));
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev < scenes.length - 1 ? prev + 1 : 0));
  };

  const gridColsClass =
    scenes.length <= 5
      ? 'grid-cols-2 sm:grid-cols-5 lg:grid-cols-5'
      : 'grid-cols-2 sm:grid-cols-5 lg:grid-cols-10';
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;

  return (
    <div id="storyboard" className="py-12 layout-shell">
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-[var(--line)] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--fg-2)] px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--line)] mb-3">
            <span className="w-1.5 h-1.5 bg-[var(--accent)] ac-rec-dot" />
            <span>06 // PRODUCTION BLUEPRINT</span>
          </div>
          <EditorialMixText
            as="h2"
            lang={editorialLang}
            className="type-section-display text-[var(--fg)] uppercase"
            text={blueprint?.sectionTitle[currentLang] || dict.modalTitle}
          />
          <p className="text-sm md:text-base text-[var(--fg-3)] mt-2 font-korean leading-[1.6] max-w-2xl">
            {blueprint?.subtitle[currentLang] || dict.downloadSubtitle}
          </p>
        </div>

        {/* PROMINENT DIRECT PDF DOWNLOAD BUTTON */}
        <div className="flex flex-wrap items-center gap-3">
          {pdfUrl && (
            <a
              href={pdfUrl}
              download={pdfFileName}
              className="px-5 py-3 bg-[var(--surface-2)] border border-[var(--accent)] hover:bg-[var(--accent)] text-[var(--fg)] type-telemetry-tag flex items-center gap-2.5 transition-colors"
            >
              <Download size={15} />
              <span>{blueprint?.pdfLabel[currentLang] || dict.downloadBtn}</span>
            </a>
          )}

          <button
            type="button"
            onClick={onOpenModal}
            className="px-4 py-3 bg-[var(--surface-2)] border border-[var(--line)] hover:border-[var(--accent-sec)] text-[var(--fg-2)] hover:text-[var(--fg)] type-telemetry-tag flex items-center gap-2 transition-colors cursor-pointer"
            title="Open Fullscreen Viewer"
          >
            <Maximize2 size={15} />
            <span className="hidden sm:inline">FULLSCREEN</span>
          </button>
        </div>
      </div>

      {/* DYNAMIC SCENE TAB STRIP */}
      <div className={`grid ${gridColsClass} gap-1.5 mb-6 bg-[var(--bg)] p-2 border border-[var(--line)]`}>
        {scenes.map((scene, idx) => {
          const isActive = safeIdx === idx;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`p-2 text-left font-mono text-xs transition-all relative cursor-pointer ${
                isActive
                  ? 'bg-[var(--surface-2)] text-[var(--fg)] border font-bold'
                  : 'bg-[var(--surface)] text-[var(--fg-3)] hover:text-[var(--fg)] border border-[var(--line)]'
              }`}
              style={isActive ? { borderColor: `${themeColor}99`, color: themeColor } : undefined}
            >
              <div className="flex items-center justify-between text-[9px] opacity-80 mb-0.5">
                <span>{scene.id}</span>
                <span className="text-[8px] px-1 bg-[var(--bg)] border border-[var(--line)] text-[var(--fg-2)]">
                  {scene.tabLabel}
                </span>
              </div>
              <div className="truncate font-display font-semibold text-[11px] leading-tight text-[var(--fg)]">
                {scene.title[currentLang]}
              </div>
              {isActive && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{ backgroundColor: themeColor }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* MAIN INTERACTIVE FRAME: 2-COLUMN CAD VIEWER */}
      <div className="glass-panel p-4 sm:p-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: VISUAL PLATE MONITOR */}
          <div className="lg:col-span-7 flex flex-col space-y-3">
            <div className="aspect-video bg-[var(--bg)] border-2 border-[var(--line)] flex flex-col items-center justify-center p-3 relative overflow-hidden group">
              {/* Top CAD Plate Header */}
              <div className="absolute top-2 left-2 z-10 flex items-center gap-2 text-[10px] font-mono text-[var(--accent-sec)] bg-[var(--bg)]/90 px-2.5 py-1 border border-[var(--accent-sec)]/30">
                <span className="w-1.5 h-1.5 bg-[var(--accent-sec)] animate-pulse" />
                <span>
                  {previewCut
                    ? `LIVE CUT LOOP // ${activeScene.id} (${formatTimecodeSec(cutRange.startSec)}–${formatTimecodeSec(cutRange.endSec)})`
                    : `RAW SKETCH PLATE // ${activeScene.id}`}
                </span>
              </div>

              <div className="absolute top-2 right-2 z-10 text-[10px] font-mono text-[var(--fg-3)] bg-[var(--bg)]/90 px-2 py-1 border border-[var(--line)]">
                {activeScene.timecode}
              </div>

              {/* Storyboard Visual Plate Image or Live Cut Preview Video */}
              {previewCut && canPreviewCut ? (
                <video
                  ref={cutVideoRef}
                  key={activeScene.clipUrl || activeProject.video.mp4Url}
                  src={activeScene.clipUrl || activeProject.video.mp4Url}
                  autoPlay
                  playsInline
                  muted={isMuted}
                  loop={Boolean(activeScene.clipUrl)}
                  onLoadedMetadata={(e) => {
                    if (!activeScene.clipUrl) {
                      e.currentTarget.currentTime = cutRange.startSec;
                      void e.currentTarget.play().catch(() => {});
                    }
                  }}
                  onTimeUpdate={(e) => {
                    if (activeScene.clipUrl) return;
                    const vid = e.currentTarget;
                    if (
                      vid.currentTime >= cutRange.endSec ||
                      vid.currentTime < cutRange.startSec - 0.25
                    ) {
                      vid.currentTime = cutRange.startSec;
                    }
                  }}
                  className="w-full h-full object-contain bg-black"
                />
              ) : imgError ? (
                <div className="flex flex-col items-center justify-center text-[var(--fg-3)] gap-2 p-6 text-center">
                  <ImageOff size={32} className="opacity-60" />
                  <span className="font-mono text-xs">
                    PLATE_MISSING: {activeScene.plateImageUrl}
                  </span>
                </div>
              ) : (
                <img
                  src={activeScene.plateImageUrl}
                  alt={activeScene.title[currentLang]}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-contain filter drop-shadow-[0_0_25px_rgba(0,229,255,0.15)] transition-transform duration-200 group-hover:scale-[1.01]"
                />
              )}

              {/* Bottom CAD Overlay */}
              <div className="absolute bottom-2 left-2 z-10 text-[9px] font-mono text-emerald-400 bg-[var(--bg)]/90 px-2 py-0.5 border border-emerald-500/30">
                {activeScene.ratioTag || 'RATIO: 16:9 WIDESCREEN'}
              </div>

              <div className="absolute bottom-2 right-2 z-10 text-[9px] font-mono text-[var(--fg-3)] bg-[var(--bg)]/90 px-2 py-0.5 border border-[var(--line)]">
                SOURCE: {activeScene.sourceTag || 'AUTO-VIDEO-ENGINE / ANIMATIC'}
              </div>
            </div>

            {/* Navigation Switchers & Live Cut Preview Below Plate */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--fg-3)] pt-1">
              <button
                type="button"
                onClick={handlePrev}
                className="px-3 py-1.5 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--accent-sec)] hover:text-[var(--fg)] flex items-center gap-1 transition-all cursor-pointer"
              >
                <ChevronLeft size={14} />
                <span>{labels.prev}</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--fg-2)]">
                  {labels.plateOf(safeIdx + 1, scenes.length)}
                </span>

                {canPreviewCut && (
                  <button
                    type="button"
                    onClick={() => setPreviewCut((prev) => !prev)}
                    style={
                      previewCut
                        ? { borderColor: themeColor, backgroundColor: `${themeColor}22`, color: themeColor }
                        : undefined
                    }
                    className={`px-2.5 py-1.5 border type-telemetry-tag flex items-center gap-1.5 transition-all cursor-pointer ${
                      previewCut
                        ? 'font-bold'
                        : 'bg-[var(--bg)] border-[var(--line)] text-[var(--fg-2)] hover:border-[var(--accent-sec)] hover:text-[var(--accent-sec)]'
                    }`}
                  >
                    {previewCut ? <Square size={11} /> : <Play size={11} />}
                    <span>{previewCut ? modeLabels.stopPreview : modeLabels.previewCut}</span>
                  </button>
                )}

                {previewCut && canPreviewCut && (
                  <button
                    type="button"
                    onClick={() => setIsMuted((prev) => !prev)}
                    className="p-1.5 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--accent-sec)] text-[var(--fg-2)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                    title={isMuted ? 'Unmute Cut Preview' : 'Mute Cut Preview'}
                  >
                    {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="px-3 py-1.5 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--accent-sec)] hover:text-[var(--fg)] flex items-center gap-1 transition-all cursor-pointer"
              >
                <span>{labels.next}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: TECHNICAL SPECIFICATIONS & PRODUCTION BLUEPRINT */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div>
              {/* Scene Tag & Frame Timeline */}
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 bg-[var(--accent)] text-[var(--fg)] font-mono text-[10px] font-bold">
                  {activeScene.phaseTag[currentLang]}
                </span>
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  {activeScene.timecode}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-display font-bold text-[var(--fg)] mb-3 tracking-tight">
                {activeScene.title[currentLang]}
              </h3>

              {/* NARRATION BOX (Voiceover VN & KR) */}
              <div className="bg-[var(--bg)] border border-[var(--accent-sec)]/40 p-3.5 mb-3 space-y-2 relative">
                <div className="text-[10px] font-mono font-bold text-[var(--accent-sec)] flex items-center gap-1.5">
                  <span>{labels.voiceover}</span>
                </div>
                {activeScene.voiceover.vn && (
                  <p className="text-[14px] font-korean text-[var(--fg)]/90 italic leading-[1.6]">
                    VN: &ldquo;{activeScene.voiceover.vn}&rdquo;
                  </p>
                )}
                {activeScene.voiceover.kr && (
                  <p className="text-[14px] font-korean text-emerald-300 font-medium leading-[1.6]">
                    KR: &ldquo;{activeScene.voiceover.kr}&rdquo;
                  </p>
                )}
                {activeScene.voiceover.en && !activeScene.voiceover.vn && (
                  <p className="text-[14px] font-korean text-[var(--fg)]/90 italic leading-[1.6]">
                    EN: &ldquo;{activeScene.voiceover.en}&rdquo;
                  </p>
                )}
              </div>

              {/* VISUAL BLUEPRINT & ACTING */}
              <div className="space-y-3">
                <div className="bg-[var(--bg)] border border-[var(--line)] p-3">
                  <span className="text-[var(--accent-sec)] block type-telemetry-tag font-bold mb-1">
                    {labels.visual}
                  </span>
                  <span className="font-korean text-[14px] text-[var(--fg-2)] leading-[1.6] block">
                    {activeScene.visualActing[currentLang]}
                  </span>
                </div>

                {/* MATHEMATICAL MOTION SPEC */}
                <div className="bg-[var(--bg)] border border-[var(--line)] p-3">
                  <span className="text-[#10B981] block type-telemetry-tag font-bold mb-1">
                    {labels.motion}
                  </span>
                  <span className="font-korean text-[14px] text-[var(--fg-2)] leading-[1.6] block">
                    {activeScene.motionSpecs[currentLang]}
                  </span>
                </div>

                {/* AUDIO CUE */}
                <div className="bg-[var(--bg)] border border-[var(--line)] p-3">
                  <span className="text-[var(--accent)] block type-telemetry-tag font-bold mb-1">
                    {labels.audio}
                  </span>
                  <span className="font-korean text-[14px] text-[var(--fg-2)] leading-[1.6] block">
                    {activeScene.audioSfxCue[currentLang]}
                  </span>
                </div>
              </div>
            </div>

            {/* BOTTOM CAD SPECS & CTA */}
            <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
              <span className="text-[var(--fg-3)]">
                {activeScene.depthPerspective?.[currentLang] || 'LAYER: REMOTION COMPOSITE'}
              </span>

              {pdfUrl && (
                <a
                  href={pdfUrl}
                  download={pdfFileName}
                  className="text-[var(--accent-sec)] hover:underline font-bold flex items-center gap-1"
                >
                  <span>{labels.pdfBottom}</span>
                  <Download size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
