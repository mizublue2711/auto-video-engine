import React, { useEffect, useMemo, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { ShowcaseDictionary } from '../../i18n/showcaseDict';
import { ProjectComprehensive, SupportedLang } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';

interface TelemetrySectionProps {
  dict: ShowcaseDictionary['telemetrySection'];
  activeProject: ProjectComprehensive;
  currentLang?: SupportedLang;
  progress?: number;
  reducedMotion?: boolean;
}

interface VerificationGate {
  id: string;
  code: string;
  label: string;
  metric: string;
  detail: Record<SupportedLang, string>;
}

const V1_MANUAL_STEPS = [
  'Brief',
  'Manual Keyframes',
  'Manual Sync',
  'Re-export',
  'Drift Risk',
];

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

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

// Evaluate cubic bezier at parameter t in [0, 1]
function cubicAt(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

// Approximate y on the Spring SVG path:
// M 20 100 C 150 10, 220 28, 300 18 C 380 21, 500 20, 780 20
function evalSpringSvgPoint(t: number): { x: number; y: number } {
  const u = clamp01(t);
  if (u <= 0.42) {
    const localT = u / 0.42;
    return {
      x: cubicAt(20, 150, 220, 300, localT),
      y: cubicAt(100, 10, 28, 18, localT),
    };
  }
  const localT = (u - 0.42) / 0.58;
  return {
    x: cubicAt(300, 380, 500, 780, localT),
    y: cubicAt(18, 21, 20, 20, localT),
  };
}

// Evaluate Bezier SVG path: M 20 100 C 200 20, 400 20, 780 20
function evalBezierSvgPoint(t: number): { x: number; y: number } {
  const u = clamp01(t);
  return {
    x: cubicAt(20, 200, 400, 780, u),
    y: cubicAt(100, 20, 20, 20, u),
  };
}

export const TelemetrySection: React.FC<TelemetrySectionProps> = ({
  dict,
  activeProject,
  currentLang = 'en',
  progress,
  reducedMotion = false,
}) => {
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;
  const [manualGateIdx, setManualGateIdx] = useState<number | null>(null);

  // Clear manual gate inspection when external scroll progress advances
  useEffect(() => {
    setManualGateIdx(null);
  }, [progress, activeProject.id]);

  const v2Gates = useMemo<VerificationGate[]>(
    () => [
      {
        id: 'zod-schema',
        code: '01',
        label: 'Zod Schema',
        metric: `${activeProject.telemetry.linesOfCode} LOC · STRICT`,
        detail: {
          vi: 'Khóa cấu trúc dữ liệu props & scene matrix bằng Zod trước khi render.',
          kr: '렌더링 전 Zod 스키마로 모든 씬 및 프롭스 타입 무결성을 검증.',
          en: 'Strict Zod schema lock validates all scene timings and props pre-render.',
        },
      },
      {
        id: 'audio-ebu',
        code: '02',
        label: 'Audio EBU R128',
        metric: activeProject.telemetry.audioSpec,
        detail: {
          vi: 'Chuẩn hóa độ ồn EBU R128 và triệt tiêu tạp âm nền video gốc.',
          kr: 'EBU R128 라우드니스 정규화 및 원본 플레이트 오디오 리크 제로화.',
          en: 'EBU R128 loudness normalization with zero raw-plate audio bleed.',
        },
      },
      {
        id: 'asset-audit',
        code: '03',
        label: 'Asset Audit',
        metric: `${activeProject.telemetry.resolution}`,
        detail: {
          vi: 'Kiểm tra toàn bộ plate 3D, font và luồng MP4 không lỗi CORS.',
          kr: '모든 3D 플레이트, 폰트 및 무결성 MP4 스트림 CORS 프리 검증.',
          en: 'Audits all 3D plates, fonts, and CORS-safe MP4 streams pre-bundle.',
        },
      },
      {
        id: 'static-guard',
        code: '04',
        label: 'Static Guard',
        metric: 'qa:showcase PASS',
        detail: {
          vi: 'Đảm bảo 0 màu kế thừa, 0 sticky-hero trap và đúng token Obsidian.',
          kr: '레거시 컬러 0건, 스티키 히어로 트랩 0건 및 Obsidian 토큰 준수.',
          en: 'Zero legacy hex drift, zero sticky-hero traps, strict Obsidian tokens.',
        },
      },
      {
        id: 'browser-probe',
        code: '05',
        label: 'Browser Probe',
        metric: '4/4 CHECKS PASS',
        detail: {
          vi: 'Đo lường thực tế 1440×900 & 390×844: 0 console error, 0 blank void.',
          kr: '데스크톱/모바일 실측 프로브: 콘솔 에러 0건, 블랭크 보이드 0건.',
          en: 'Headless CDP probe at 1440×900 & 390×844 with 0 errors or voids.',
        },
      },
      {
        id: 'master-export',
        code: '06',
        label: 'Master Export',
        metric: `${activeProject.telemetry.fps}FPS · ${activeProject.telemetry.renderTime}`,
        detail: {
          vi: 'Xuất bản master tất định không lệch keyframe trên từng khung hình.',
          kr: '프레임 단위 결정론적 마스터 렌더링 완료 (키프레임 드리프트 0.00%).',
          en: 'Deterministic headless master render with 0.00% keyframe drift.',
        },
      },
    ],
    [activeProject]
  );

  const scrollProgress =
    typeof progress === 'number' && !reducedMotion ? clamp01(progress) : 1;

  const effectiveProgress =
    manualGateIdx !== null
      ? manualGateIdx / Math.max(1, v2Gates.length - 1)
      : scrollProgress;

  const activeGateIdx =
    manualGateIdx !== null
      ? manualGateIdx
      : Math.min(
          v2Gates.length - 1,
          Math.max(0, Math.round(effectiveProgress * (v2Gates.length - 1)))
        );

  const activeGate = v2Gates[activeGateIdx];
  const currentFrame = Math.round(
    effectiveProgress * activeProject.video.durationInFrames
  );
  const playheadSmpte = formatFramesToSmpte(
    currentFrame,
    activeProject.video.fps
  );

  const springPt = evalSpringSvgPoint(effectiveProgress);
  const bezierPt = evalBezierSvgPoint(effectiveProgress);
  const linearX = 20 + effectiveProgress * 760;

  return (
    <div
      id="telemetry"
      className="py-10 sm:py-12 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto w-full brutalist-strict"
    >
      {/* SECTION HEADER */}
      <div className="mb-8 border-b border-[var(--line)] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 type-telemetry-tag font-bold text-[var(--accent-sec)] px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--accent-sec)]/40 mb-3">
            <span className="w-1.5 h-1.5 bg-[var(--accent-sec)]" />
            <span>{dict.sectionTag}</span>
          </div>
          <EditorialMixText
            as="h2"
            lang={editorialLang}
            className="type-section-display text-[var(--fg)] uppercase"
            text={dict.sectionTitle}
          />
          <p className="text-sm md:text-base text-[var(--fg-2)] mt-2 max-w-2xl font-korean leading-[1.6]">
            {dict.sectionDesc}
          </p>
        </div>

        <div className="flex items-center gap-3 type-telemetry-tag text-[var(--fg-2)]">
          <span className="px-2.5 py-1 border border-[var(--line)] bg-[var(--surface)] tabular-nums">
            TC {playheadSmpte}
          </span>
          <span className="text-[#10B981] hidden sm:inline">
            [ ZERO_KEYFRAME_COLLAPSE ]
          </span>
        </div>
      </div>

      {/* 1. 4-COLUMN MEGA-KPI STRIP (11.28.34 AM STYLE) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--line)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--line)] mb-8 font-mono">
        <div className="py-5 pr-4 lg:px-5 first:lg:pl-0">
          <div className="type-telemetry-tag text-[var(--fg-3)]">FPS LOCKED</div>
          <div className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold text-[var(--accent-sec)] mt-1 tabular-nums leading-none">
            {activeProject.telemetry.fps}
            <span className="text-base ml-1 text-[var(--fg-3)]">FPS</span>
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-2 truncate">
            {activeProject.telemetry.resolution}
          </div>
        </div>

        <div className="py-5 pl-4 lg:px-5">
          <div className="type-telemetry-tag text-[var(--fg-3)]">TOTAL FRAMES</div>
          <div className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold text-[var(--fg)] mt-1 tabular-nums leading-none">
            {activeProject.telemetry.totalFrames.toLocaleString()}
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-2 truncate">
            RENDER {activeProject.telemetry.renderTime}
          </div>
        </div>

        <div className="py-5 pr-4 lg:px-5">
          <div className="type-telemetry-tag text-[var(--fg-3)]">QA GATES</div>
          <div className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold text-[var(--fg)] mt-1 tabular-nums leading-none">
            6/6
            <span className="text-base ml-1.5 text-[#10B981]">PASS</span>
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-2 truncate">
            AUTOMATED CI GUARD
          </div>
        </div>

        <div className="py-5 pl-4 lg:px-5 last:lg:pr-0">
          <div className="type-telemetry-tag text-[var(--fg-3)]">KEYFRAME DRIFT</div>
          <div className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold text-[var(--accent)] mt-1 tabular-nums leading-none">
            0.00%
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-2 truncate">
            {activeProject.telemetry.linesOfCode} LOC DETERMINISTIC
          </div>
        </div>
      </div>

      {/* 2. INTERACTIVE V1 VS V2 VERIFICATION TIMELINE (11.28.50 AM STYLE) */}
      <div className="bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-7 mb-8 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={16} className="text-[var(--accent)]" />
            <span className="type-telemetry-tag text-[var(--fg)] font-semibold">
              V1 VS V2 // DETERMINISTIC VERIFICATION TIMELINE
            </span>
          </div>
          <div className="flex items-center gap-3 type-mono-readout text-[var(--fg-2)]">
            <span>PLAYHEAD: {playheadSmpte}</span>
            <span className="text-[var(--accent)] font-semibold">
              GATE {activeGate.code} / 06
            </span>
          </div>
        </div>

        <div className="relative space-y-6">
          {/* Live vertical scrubbing playhead */}
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-0 bottom-0 w-px bg-[var(--accent)] z-10"
            style={{
              left: `${(effectiveProgress * 100).toFixed(2)}%`,
              boxShadow: '0 0 10px var(--accent-glow)',
            }}
          />

          {/* Track V1: Traditional AE (Muted) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-2 flex items-center justify-between md:block">
              <span className="type-telemetry-tag text-[var(--fg-3)]">V1 // LEGACY AE</span>
              <span className="text-[11px] font-mono text-[var(--fg-3)] block">
                Manual Workflow
              </span>
            </div>
            <div className="md:col-span-10 grid grid-cols-2 sm:grid-cols-5 gap-2">
              {V1_MANUAL_STEPS.map((step, idx) => (
                <div
                  key={step}
                  className="px-3 py-2 border border-[var(--line)] bg-[var(--bg)] text-[var(--fg-3)] font-mono text-[11px] flex items-center justify-between gap-2"
                >
                  <span className="truncate">{step}</span>
                  <span className="text-[10px] opacity-60">0{idx + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Track V2: Video-as-Code + Automated QA (Lit by var(--accent)) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-2 flex items-center justify-between md:block">
              <span className="type-telemetry-tag text-[var(--accent-sec)]">
                V2 // AUTO ENGINE
              </span>
              <span className="text-[11px] font-mono text-[var(--fg-2)] block">
                6-Gate Lock
              </span>
            </div>
            <div className="md:col-span-10 relative">
              {/* Progress rail behind V2 nodes */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 bg-[var(--line)]"
              >
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{ width: `${(effectiveProgress * 100).toFixed(2)}%` }}
                />
              </div>

              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {v2Gates.map((gate, idx) => {
                  const gateThreshold = idx / Math.max(1, v2Gates.length - 1);
                  const isPassed = effectiveProgress + 0.02 >= gateThreshold;
                  const isActive = idx === activeGateIdx;
                  return (
                    <button
                      key={gate.id}
                      type="button"
                      onClick={() => setManualGateIdx(idx)}
                      onMouseEnter={() => setManualGateIdx(idx)}
                      className={`text-left px-3 py-2.5 border transition-colors cursor-pointer font-mono ${
                        isActive
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--fg)]'
                          : isPassed
                          ? 'bg-[var(--surface-2)] border-[var(--accent)]/60 text-[var(--fg)]'
                          : 'bg-[var(--bg)] border-[var(--line)] text-[var(--fg-3)] hover:text-[var(--fg)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] mb-1">
                        <span
                          className={
                            isActive || isPassed
                              ? 'text-[var(--accent-sec)] font-bold'
                              : 'text-[var(--fg-3)]'
                          }
                        >
                          {gate.code}
                        </span>
                        <Check
                          size={11}
                          className={
                            isPassed ? 'text-[#10B981]' : 'text-[var(--fg-4)]'
                          }
                        />
                      </div>
                      <div className="text-[11px] font-semibold truncate">
                        {gate.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Active Gate Verification Readout */}
        <div className="mt-6 pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="px-2 py-0.5 bg-[var(--accent)] text-[var(--fg)] type-telemetry-tag shrink-0">
              GATE {activeGate.code} · {activeGate.label}
            </span>
            <p className="text-xs sm:text-sm font-korean text-[var(--fg-2)] truncate">
              {activeGate.detail[currentLang]}
            </p>
          </div>
          <span className="type-mono-readout text-[#10B981] shrink-0">
            {activeGate.metric}
          </span>
        </div>
      </div>

      {/* 3. SCROLL-SYNCED MOTION CURVE GRAPH */}
      <div className="bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-lg sm:text-xl font-display font-bold text-[var(--fg)]">
              {dict.curvesTitle}
            </h3>
            <p className="text-[13px] sm:text-[14px] font-korean text-[var(--fg-2)] leading-[1.6] mt-1">
              {dict.curvesDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-[var(--accent-sec)]" />
              <span className="text-[var(--accent-sec)]">Spring (damping: 14)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-[var(--accent)]" />
              <span className="text-[var(--accent)]">Bezier (0.16, 1, 0.3, 1)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-red-500/60" />
              <span className="text-[var(--fg-3)]">Linear AE</span>
            </div>
          </div>
        </div>

        {/* SVG Motion Graph with live playhead & markers */}
        <div className="h-40 w-full bg-[var(--bg)] border border-[var(--line)] p-4 relative flex items-center justify-center">
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 800 120"
            preserveAspectRatio="none"
          >
            {/* Grid Lines */}
            <line x1="0" y1="20" x2="800" y2="20" stroke="var(--line)" strokeWidth="1" />
            <line x1="0" y1="60" x2="800" y2="60" stroke="var(--line)" strokeWidth="1" />
            <line x1="0" y1="100" x2="800" y2="100" stroke="var(--line)" strokeWidth="1" />

            {/* Linear Curve (Legacy AE) */}
            <line
              x1="20"
              y1="100"
              x2="780"
              y2="20"
              stroke="#EF4444"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.4"
            />

            {/* Bezier Curve */}
            <path
              d="M 20 100 C 200 20, 400 20, 780 20"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
            />

            {/* Spring Harmonic Curve */}
            <path
              d="M 20 100 C 150 10, 220 28, 300 18 C 380 21, 500 20, 780 20"
              fill="none"
              stroke="var(--accent-sec)"
              strokeWidth="2.5"
            />

            {/* Live Scrubbed Playhead Line */}
            <line
              x1={linearX}
              y1="8"
              x2={linearX}
              y2="112"
              stroke="var(--accent)"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />

            {/* Glowing Marker Dots */}
            <circle
              cx={bezierPt.x}
              cy={bezierPt.y}
              r="4.5"
              fill="var(--accent)"
              stroke="var(--fg)"
              strokeWidth="1.5"
            />
            <circle
              cx={springPt.x}
              cy={springPt.y}
              r="5"
              fill="var(--accent-sec)"
              stroke="var(--bg)"
              strokeWidth="1.5"
            />
          </svg>

          <div className="absolute top-2 left-4 text-[10px] font-mono text-[var(--fg-3)] tabular-nums">
            SCRUB: {(effectiveProgress * 100).toFixed(0)}%
          </div>
          <div className="absolute bottom-2 right-4 text-[10px] font-mono text-[var(--fg-3)] tabular-nums">
            FRAME T: [ {currentFrame} / {activeProject.video.durationInFrames} ]
          </div>
        </div>
      </div>
    </div>
  );
};
