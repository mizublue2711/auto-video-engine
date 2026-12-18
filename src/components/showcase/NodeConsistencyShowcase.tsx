import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, Film, ShieldCheck } from 'lucide-react';
import {
  BehindTheSeamsGroup,
  BehindTheSeamsItem,
  CharacterCastRig,
  ProductionBlueprintScene,
  ProjectComprehensive,
  SupportedLang,
} from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';
import { isSingleHeroThreeSheets } from './CharacterCastSection';

interface NodeConsistencyShowcaseProps {
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  progress?: number; // 0.0 -> 1.0
}

export type DagNodeId = 'character' | 'environment' | 'startFrame' | 'motion' | 'qa';

interface PipelineStepItem {
  index: string;
  nodeId: DagNodeId;
  kicker: string;
  title: Record<SupportedLang, string>;
  detail: Record<SupportedLang, string>;
}

const PIPELINE_STEPS: PipelineStepItem[] = [
  {
    index: '01',
    nodeId: 'character',
    kicker: '01 · CHARACTER & RIG',
    title: {
      vi: 'Character & Rig — Khóa nhân vật',
      en: 'Character & Rig — Identity Lock',
      kr: 'Character & Rig — 캐릭터 고정',
    },
    detail: {
      vi: 'Khóa tỷ lệ hình thể, bảng xoay 3 góc, biểu cảm và tư thế chuẩn trước khi dựng cảnh.',
      en: 'Lock character silhouette, orthographic turnaround, expressions, and action poses.',
      kr: '턴어라운드, 표정, 액션 포즈 등 캐릭터 표준 리그를 고정해 형태 붕괴를 차단합니다.',
    },
  },
  {
    index: '02',
    nodeId: 'environment',
    kicker: '02 · ENVIRONMENT & LIGHTING',
    title: {
      vi: 'Environment — Đồng bộ ánh sáng',
      en: 'Environment — Active Scene Mood',
      kr: 'Environment — 씬 공간·조명 동기화',
    },
    detail: {
      vi: 'Khóa không gian, hướng sáng và bảng màu của chính phân cảnh đang chọn.',
      en: 'Bind spatial mood, key-light direction, and color palette for the active scene.',
      kr: '선택된 현재 씬의 공간 무드, 주광 방향, 컬러 팔레트를 동일하게 동기화합니다.',
    },
  },
  {
    index: '03',
    nodeId: 'startFrame',
    kicker: '03 · START FRAME',
    title: {
      vi: 'Start Frame — Hội tụ khung hình',
      en: 'Start Frame — Still Convergence',
      kr: 'Start Frame — 기준 키프레임 수렴',
    },
    detail: {
      vi: 'Hợp nhất 01 Character + 02 Environment thành khung hình tĩnh chuẩn tỷ lệ.',
      en: 'Converge 01 Character + 02 Environment into a locked aspect-ratio keyframe anchor.',
      kr: '01 캐릭터와 02 환경 노드를 결합해 비율이 고정된 기준 시작 프레임을 생성합니다.',
    },
  },
  {
    index: '04',
    nodeId: 'motion',
    kicker: '04 · MOTION & SEED',
    title: {
      vi: 'Motion & Seed — Nhịp & chuyển động',
      en: 'Motion & Seed — Deterministic Pass',
      kr: 'Motion & Seed — 시드·프레임 패스',
    },
    detail: {
      vi: 'Dẫn xuất từ Start Frame với FPS, tổng frame và quỹ đạo chuyển động tái lập được.',
      en: 'Drive reproducible motion specs, seed locks, and FPS timing from the Start Frame.',
      kr: '고정된 시작 프레임에서 FPS, 프레임 길이, 모션 궤적을 재현 가능하게 구동합니다.',
    },
  },
  {
    index: '05',
    nodeId: 'qa',
    kicker: '05 · QA GATE & REMOTION CUT',
    title: {
      vi: 'QA Gate — Kiểm định & Remotion',
      en: 'QA Gate — Verified Remotion Cut',
      kr: 'QA Gate — 품질 검증 & 마스터 컷',
    },
    detail: {
      vi: 'Đối chiếu Safe-Zone, độ trôi nét (Zero Drift) và xuất thẳng sang chuỗi cảnh Remotion.',
      en: 'Audit frame-level drift and safe-zone compliance before feeding the Remotion timeline.',
      kr: '프레임 이탈 및 세이프존 검수를 통과한 컷만 멀티 씬 Remotion 타임라인으로 통합합니다.',
    },
  },
];

function formatScenePillLabel(scene: ProductionBlueprintScene, idx: number): string {
  const rawId = scene.id.trim();
  if (/^\d+$/.test(rawId)) {
    return `S${rawId.padStart(2, '0')}`;
  }
  if (/^s\d+[a-z]?$/i.test(rawId)) {
    return rawId.slice(0, 1).toUpperCase() + rawId.slice(1);
  }
  const compactTab = scene.tabLabel.split('·')[0]?.trim() ?? '';
  if (compactTab.length > 0 && compactTab.length <= 7) {
    return compactTab.toUpperCase();
  }
  return `S${String(idx + 1).padStart(2, '0')}`;
}

function getHeroSheetBadgeLabel(rig: CharacterCastRig): string {
  const probe = `${rig.id} ${rig.fileName}`.toLowerCase();
  if (/turn_?around/.test(probe)) return 'Turnaround';
  if (/expression/.test(probe)) return 'Expressions';
  if (/pose/.test(probe)) return 'Pose';
  return rig.roleTag.en;
}

function extractCanonicalHeroName(
  rig: CharacterCastRig | undefined,
  lang: SupportedLang,
  fallback: string
): string {
  if (!rig) return fallback;
  const full = rig.name[lang] ?? fallback;
  const parts = full.split(/\s*[—–-]\s*/);
  return parts[0]?.trim() || full;
}

function findMatchingWeaveClip(
  groups: BehindTheSeamsGroup[] | undefined,
  activeScene: ProductionBlueprintScene | undefined,
  activeSceneIdx: number
): BehindTheSeamsItem | undefined {
  if (!groups || groups.length === 0) return undefined;

  const videoItems: BehindTheSeamsItem[] = [];
  for (const g of groups) {
    for (const item of g.items) {
      if (
        item.type === 'video' ||
        /weave_media/i.test(item.src) ||
        /\.mp4(?:\?|$)/i.test(item.src)
      ) {
        videoItems.push(item);
      }
    }
  }
  if (videoItems.length === 0) return undefined;
  if (!activeScene) return videoItems[0];

  const candidateTokens: string[] = [];
  const rawId = activeScene.id.trim();
  if (/^\d+$/.test(rawId)) {
    candidateTokens.push(`s${rawId.padStart(2, '0')}`);
  } else {
    candidateTokens.push(rawId.toLowerCase());
  }

  const actMatch = activeScene.tabLabel.match(/act\s*0?(\d+)/i);
  if (actMatch) {
    candidateTokens.push(`act0${actMatch[1]}`);
  }

  const sceneTabMatch = activeScene.tabLabel.match(/\b(s\d+[a-z]?)\b/i);
  if (sceneTabMatch) {
    const tok = sceneTabMatch[1].toLowerCase();
    if (!candidateTokens.includes(tok)) {
      candidateTokens.push(tok);
    }
  }

  for (const token of candidateTokens) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const boundaryRe = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`, 'i');
    const exact = videoItems.find(
      (item) => boundaryRe.test(item.src) || boundaryRe.test(item.label)
    );
    if (exact) return exact;
  }

  for (const token of candidateTokens) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const prefixRe = new RegExp(`(?:^|/|_|\\s)${escaped}`, 'i');
    const prefixed = videoItems.find(
      (item) => prefixRe.test(item.src) || prefixRe.test(item.label)
    );
    if (prefixed) return prefixed;
  }

  return videoItems[Math.min(activeSceneIdx, videoItems.length - 1)];
}

function findQaSheetAsset(
  groups: BehindTheSeamsGroup[] | undefined
): BehindTheSeamsItem | undefined {
  if (!groups || groups.length === 0) return undefined;

  for (const g of groups) {
    const folderIsQa = /qa/i.test(g.folder) || /qa/i.test(g.title.en);
    for (const item of g.items) {
      const isImage =
        item.type === 'image' || /\.(?:png|jpe?g|webp|svg)(?:\?|$)/i.test(item.src);
      if (!isImage) continue;
      if (folderIsQa || /qa_sheets|qa_|contact_sheet|safezone|matchcut/i.test(item.src)) {
        return item;
      }
    }
  }
  return undefined;
}

interface DagWireGeometry {
  width: number;
  height: number;
  w01_03: { d: string; x1: number; y1: number; x2: number; y2: number };
  w02_03: { d: string; x1: number; y1: number; x2: number; y2: number };
  w03_04: { d: string; x1: number; y1: number; x2: number; y2: number };
  w04_05: { d: string; x1: number; y1: number; x2: number; y2: number };
}

export const NodeConsistencyShowcase: React.FC<NodeConsistencyShowcaseProps> = ({
  activeProject,
  currentLang,
  progress,
}) => {
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const manualOverrideBucketRef = useRef<number | null>(null);
  const lastScrollBucketRef = useRef<number>(0);

  const dagContainerRef = useRef<HTMLDivElement | null>(null);
  const node01Ref = useRef<HTMLButtonElement | null>(null);
  const node02Ref = useRef<HTMLButtonElement | null>(null);
  const node03Ref = useRef<HTMLButtonElement | null>(null);
  const node04Ref = useRef<HTMLButtonElement | null>(null);
  const node05Ref = useRef<HTMLButtonElement | null>(null);
  const [wireGeom, setWireGeom] = useState<DagWireGeometry | null>(null);

  // Reset active scene to S01 (scenes[0]) whenever project switches
  useEffect(() => {
    setActiveSceneIdx(0);
  }, [activeProject.id]);

  // Scroll-driven 1-to-1 step & DAG node synchronization (01/05 -> 05/05)
  useEffect(() => {
    if (typeof progress !== 'number' || !Number.isFinite(progress)) {
      return;
    }
    const clamped = Math.max(0, Math.min(0.999, progress));
    const bucket = Math.min(
      PIPELINE_STEPS.length - 1,
      Math.floor(clamped * PIPELINE_STEPS.length)
    );

    if (manualOverrideBucketRef.current !== null) {
      if (bucket === lastScrollBucketRef.current) {
        return;
      }
      manualOverrideBucketRef.current = null;
    }

    lastScrollBucketRef.current = bucket;
    setActiveStepIdx(bucket);
  }, [progress]);

  const selectStep = useCallback((idx: number) => {
    manualOverrideBucketRef.current = lastScrollBucketRef.current;
    setActiveStepIdx(idx);
  }, []);

  const scenes = activeProject.productionBlueprint?.scenes ?? [];
  const safeSceneIdx = scenes.length > 0 ? Math.min(activeSceneIdx, scenes.length - 1) : 0;
  const activeScene = scenes[safeSceneIdx];
  const activeScenePill = activeScene
    ? formatScenePillLabel(activeScene, safeSceneIdx)
    : 'S01';

  const rigs = activeProject.characterCastRigs ?? [];
  const singleHeroSheets = useMemo(() => isSingleHeroThreeSheets(rigs), [rigs]);

  const castDisplayRigs = useMemo(() => {
    if (singleHeroSheets) return rigs;
    const filtered = rigs.filter(
      (r) => r.id !== 'pipeline-arch' && r.id !== 'camera-hud'
    );
    const pool = filtered.length > 0 ? filtered : rigs;
    return pool.slice(0, 2);
  }, [rigs, singleHeroSheets]);

  const matchingWeaveClip = useMemo(
    () => findMatchingWeaveClip(activeProject.behindTheSeams, activeScene, safeSceneIdx),
    [activeProject.behindTheSeams, activeScene, safeSceneIdx]
  );

  const qaSheetAsset = useMemo(
    () => findQaSheetAsset(activeProject.behindTheSeams),
    [activeProject.behindTheSeams]
  );

  const activeStep = PIPELINE_STEPS[activeStepIdx] ?? PIPELINE_STEPS[0];
  const activeNodeId: DagNodeId = activeStep.nodeId;

  const measureWires = useCallback(() => {
    const container = dagContainerRef.current;
    const n1 = node01Ref.current;
    const n2 = node02Ref.current;
    const n3 = node03Ref.current;
    const n4 = node04Ref.current;
    const n5 = node05Ref.current;
    if (!container || !n1 || !n2 || !n3 || !n4 || !n5) return;

    const cr = container.getBoundingClientRect();
    if (cr.width <= 0 || cr.height <= 0) return;

    const r1 = n1.getBoundingClientRect();
    const r2 = n2.getBoundingClientRect();
    const r3 = n3.getBoundingClientRect();
    const r4 = n4.getBoundingClientRect();
    const r5 = n5.getBoundingClientRect();

    // Only render horizontal 4-stage wires when all 4 stage columns sit left-to-right (lg+)
    if (r3.left <= r1.left + 20 || r4.left <= r3.left + 20 || r5.left <= r4.left + 20) {
      setWireGeom(null);
      return;
    }

    const p1OutX = r1.right - cr.left;
    const p1OutY = r1.top - cr.top + r1.height / 2;

    const p2OutX = r2.right - cr.left;
    const p2OutY = r2.top - cr.top + r2.height / 2;

    const p3InX = r3.left - cr.left;
    const p3InY = r3.top - cr.top + r3.height / 2;
    const p3OutX = r3.right - cr.left;
    const p3OutY = p3InY;

    const p4InX = r4.left - cr.left;
    const p4InY = r4.top - cr.top + r4.height / 2;
    const p4OutX = r4.right - cr.left;
    const p4OutY = p4InY;

    const p5InX = r5.left - cr.left;
    const p5InY = r5.top - cr.top + r5.height / 2;

    const mid13 = p1OutX + (p3InX - p1OutX) * 0.52;
    const mid23 = p2OutX + (p3InX - p2OutX) * 0.52;
    const mid34 = p3OutX + (p4InX - p3OutX) * 0.5;
    const mid45 = p4OutX + (p5InX - p4OutX) * 0.5;

    setWireGeom({
      width: cr.width,
      height: cr.height,
      w01_03: {
        d: `M ${p1OutX} ${p1OutY} C ${mid13} ${p1OutY}, ${mid13} ${p3InY}, ${p3InX} ${p3InY}`,
        x1: p1OutX,
        y1: p1OutY,
        x2: p3InX,
        y2: p3InY,
      },
      w02_03: {
        d: `M ${p2OutX} ${p2OutY} C ${mid23} ${p2OutY}, ${mid23} ${p3InY}, ${p3InX} ${p3InY}`,
        x1: p2OutX,
        y1: p2OutY,
        x2: p3InX,
        y2: p3InY,
      },
      w03_04: {
        d: `M ${p3OutX} ${p3OutY} C ${mid34} ${p3OutY}, ${mid34} ${p4InY}, ${p4InX} ${p4InY}`,
        x1: p3OutX,
        y1: p3OutY,
        x2: p4InX,
        y2: p4InY,
      },
      w04_05: {
        d: `M ${p4OutX} ${p4OutY} C ${mid45} ${p4OutY}, ${mid45} ${p5InY}, ${p5InX} ${p5InY}`,
        x1: p4OutX,
        y1: p4OutY,
        x2: p5InX,
        y2: p5InY,
      },
    });
  }, []);

  useLayoutEffect(() => {
    measureWires();
  }, [measureWires, activeProject.id, currentLang, safeSceneIdx]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const container = dagContainerRef.current;
    if (!container) return;

    const handleResize = () => measureWires();
    window.addEventListener('resize', handleResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measureWires());
      ro.observe(container);
      if (node01Ref.current) ro.observe(node01Ref.current);
      if (node02Ref.current) ro.observe(node02Ref.current);
      if (node03Ref.current) ro.observe(node03Ref.current);
      if (node04Ref.current) ro.observe(node04Ref.current);
      if (node05Ref.current) ro.observe(node05Ref.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      ro?.disconnect();
    };
  }, [measureWires]);

  const activeFooterNote = useMemo(() => {
    const primaryRig = castDisplayRigs[0];
    switch (activeNodeId) {
      case 'character':
        if (singleHeroSheets) {
          return (
            primaryRig?.specs[currentLang]?.structure ??
            '1 Hero · 3 canonical sheets (Turnaround, Expressions, Pose) locked.'
          );
        }
        return (
          primaryRig?.specs[currentLang]?.structure ??
          (currentLang === 'vi'
            ? 'Khóa tỷ lệ nhân vật, trang phục & cấu trúc rig gốc.'
            : currentLang === 'kr'
              ? '캐릭터 비율, 의상 및 표준 리그 구조 고정.'
              : 'Locks canonical character silhouette, material & rig proportions.')
        );
      case 'environment':
        return (
          activeScene?.visualActing[currentLang] ??
          (currentLang === 'vi'
            ? 'Khóa ánh sáng bối cảnh, chiều sâu & bảng màu phân cảnh hiện tại.'
            : currentLang === 'kr'
              ? '현재 씬의 배경 조명, 깊이감 및 컬러 팔레트 고정.'
              : 'Locks active scene lighting, spatial mood & master palette.')
        );
      case 'startFrame':
        return `${activeScenePill} — ${activeScene?.title[currentLang] ?? activeProject.title} (${activeProject.aspectRatio})`;
      case 'motion':
        return (
          activeScene?.motionSpecs[currentLang] ??
          `${activeProject.video.fps} FPS · ${activeProject.video.durationInFrames} frames deterministic motion pass.`
        );
      case 'qa':
        return (
          activeProject.architecture.guardrails[0] ??
          `${activeProject.telemetry.fps} FPS · ${activeProject.telemetry.resolution} · Zero Drift Remotion Cut`
        );
    }
  }, [
    activeNodeId,
    castDisplayRigs,
    singleHeroSheets,
    currentLang,
    activeScene,
    activeScenePill,
    activeProject,
  ]);

  const isVertical = activeProject.aspectRatio === '9:16';
  const isSquare = activeProject.aspectRatio === '1:1';
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;

  const headlineText =
    currentLang === 'vi'
      ? 'ĐƠN GIẢN HÓA *node graph* THÀNH *nhất quán*'
      : currentLang === 'kr'
        ? '복잡한 노드를 *단순한 일관성*으로'
        : 'SIMPLIFIED *node* TO *frame consistency*';

  const subtitleText =
    currentLang === 'vi'
      ? 'Quy trình chưng cất thành luồng DAG 5 bước một chiều từ khóa Rig & Bối cảnh đến Start Frame, Motion và QA Gate.'
      : currentLang === 'kr'
        ? '복잡한 노드 그래프를 5단계 단방향 DAG(캐릭터·환경 → 시작 프레임 → 모션 → QA 게이트)로 압축해 일관성을 보장합니다.'
        : 'Production flows left-to-right across a deterministic 5-stage DAG from Character & Environment locks into Start Frame, Motion, and QA Gate.';

  const stepIndexLabel = `0${activeStepIdx + 1} / 0${PIPELINE_STEPS.length}`;

  const highlightW01_03 = activeNodeId === 'character' || activeNodeId === 'startFrame';
  const highlightW02_03 = activeNodeId === 'environment' || activeNodeId === 'startFrame';
  const highlightW03_04 = activeNodeId === 'startFrame' || activeNodeId === 'motion';
  const highlightW04_05 = activeNodeId === 'motion' || activeNodeId === 'qa';

  const getCardClasses = (isSelected: boolean) =>
    `w-full text-left border p-3 transition-colors cursor-pointer relative ${
      isSelected
        ? 'bg-[var(--surface-2)] border-[var(--line-3)]'
        : 'bg-[var(--surface)] border-[var(--line)] hover:border-[var(--line-3)]'
    }`;

  const getCardStyle = (isSelected: boolean): React.CSSProperties | undefined =>
    isSelected ? { borderTop: `1.5px solid ${activeProject.themeColor}` } : undefined;

  const heroBaseName = extractCanonicalHeroName(
    rigs[0],
    currentLang,
    activeProject.title
  );

  return (
    <div className="layout-shell py-6 flex flex-col gap-5 w-full">
      {/* LAYER 1: Compact Horizontal Header Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
        <div>
          <div className="type-telemetry-tag text-[var(--fg-3)] mb-1.5">
            NODE PIPELINE // 5-STAGE DAG
          </div>
          <EditorialMixText
            as="h3"
            text={headlineText}
            lang={editorialLang}
            className="type-subsection-display text-[var(--fg)]"
          />
        </div>

        <div className="flex flex-col lg:items-end gap-1.5 max-w-xl">
          <span
            className="type-mono-readout font-bold"
            style={{ color: activeProject.themeColor }}
          >
            {stepIndexLabel}
          </span>
          <p className="type-body-readable text-sm lg:text-right leading-snug">
            {subtitleText}
          </p>
        </div>
      </div>

      {/* LAYER 2: Full-Width .glass-panel 4-Stage Left-to-Right DAG */}
      <div className="w-full relative glass-panel p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
        {/* Subtle 18px Viewfinder Dot-Grid Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(rgba(244, 242, 238, 0.08) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        {/* 4 Corner Viewfinder Cropmarks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[var(--fg-3)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[var(--fg-3)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[var(--fg-3)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[var(--fg-3)]"
        />

        {/* Top Header Bar: [ REFERENCES ] + Scene Switcher Pills + 5 / 5 DAG LOCKED */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-2.5 py-1 border border-[var(--line)] bg-[var(--surface-2)] type-telemetry-tag text-[var(--fg-2)]">
              [ REFERENCES ]
            </span>

            {scenes.length > 0 && (
              <div
                role="tablist"
                aria-label="Active production scene selector"
                className="inline-flex flex-wrap items-center gap-1"
              >
                {scenes.map((scene, idx) => {
                  const pillLabel = formatScenePillLabel(scene, idx);
                  const isSceneActive = idx === safeSceneIdx;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={isSceneActive}
                      title={`${scene.tabLabel} — ${scene.title[currentLang]}`}
                      onClick={() => setActiveSceneIdx(idx)}
                      className={`px-2 py-0.5 border font-mono text-[10px] tracking-[0.06em] uppercase transition-colors cursor-pointer inline-flex items-center gap-1 ${
                        isSceneActive
                          ? 'bg-[var(--surface-2)] text-[var(--fg)] font-semibold'
                          : 'bg-[var(--bg)] border-[var(--line)] text-[var(--fg-3)] hover:text-[var(--fg)] hover:border-[var(--line-3)]'
                      }`}
                      style={
                        isSceneActive
                          ? { borderColor: activeProject.themeColor }
                          : undefined
                      }
                    >
                      {isSceneActive && (
                        <span
                          className="w-1 h-1 rounded-full shrink-0"
                          style={{ backgroundColor: activeProject.themeColor }}
                        />
                      )}
                      {pillLabel}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 type-telemetry-tag text-[var(--fg-2)] shrink-0">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: activeProject.themeColor }}
            />
            5 / 5 DAG LOCKED
          </span>
        </div>

        {/* 4-Stage Left-to-Right DAG Canvas */}
        <div
          ref={dagContainerRef}
          className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 lg:gap-x-14 xl:gap-x-16 items-center my-1"
        >
          {/* Desktop SVG Bezier Wires Overlay (56px–64px gaps across 4 stage columns) */}
          {wireGeom && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${wireGeom.width} ${wireGeom.height}`}
              className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full overflow-visible z-10"
            >
              {[
                { key: 'w01_03', geom: wireGeom.w01_03, active: highlightW01_03 },
                { key: 'w02_03', geom: wireGeom.w02_03, active: highlightW02_03 },
                { key: 'w03_04', geom: wireGeom.w03_04, active: highlightW03_04 },
                { key: 'w04_05', geom: wireGeom.w04_05, active: highlightW04_05 },
              ]
                .sort((a, b) => Number(a.active) - Number(b.active))
                .map(({ key, geom, active }) => {
                  const strokeColor = active
                    ? activeProject.themeColor
                    : 'rgba(244, 242, 238, 0.20)';
                  const dotColor = active
                    ? activeProject.themeColor
                    : 'rgba(244, 242, 238, 0.36)';
                  return (
                    <g key={key}>
                      <path
                        d={geom.d}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={active ? 2.2 : 1.25}
                      />
                      <circle
                        cx={geom.x1}
                        cy={geom.y1}
                        r={active ? 3.8 : 2.4}
                        fill={dotColor}
                      />
                      <circle
                        cx={geom.x2}
                        cy={geom.y2}
                        r={active ? 4 : 2.6}
                        fill={dotColor}
                      />
                    </g>
                  );
                })}
            </svg>
          )}

          {/* STAGE COL 1: [01 CHARACTER & RIG] stacked above [02 ENVIRONMENT] */}
          <div className="relative z-20 flex flex-col gap-3">
            {/* NODE 01: CHARACTER & RIG */}
            <button
              ref={node01Ref}
              type="button"
              data-dag-node="01-character"
              onMouseEnter={() => selectStep(0)}
              onClick={() => selectStep(0)}
              className={getCardClasses(activeNodeId === 'character')}
              style={getCardStyle(activeNodeId === 'character')}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="font-mono text-[10px] tracking-[0.08em] uppercase font-semibold"
                  style={{
                    color:
                      activeNodeId === 'character'
                        ? activeProject.themeColor
                        : 'var(--fg-2)',
                  }}
                >
                  01 · CHARACTER & RIG
                </span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  {singleHeroSheets && (
                    <span className="px-1.5 py-0.5 border border-[var(--line)] bg-[var(--bg)] font-mono text-[9px] tracking-[0.06em] text-[var(--fg-2)]">
                      1 HERO · 3 SHEETS
                    </span>
                  )}
                  <Check
                    size={12}
                    style={{
                      color:
                        activeNodeId === 'character'
                          ? activeProject.themeColor
                          : 'var(--fg-3)',
                    }}
                  />
                </span>
              </div>

              {singleHeroSheets ? (
                <div>
                  <div className="font-display font-semibold text-xs text-[var(--fg)] mb-2">
                    {heroBaseName}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {rigs.map((sheet) => {
                      const badge = getHeroSheetBadgeLabel(sheet);
                      return (
                        <div
                          key={sheet.id}
                          title={sheet.name[currentLang]}
                          className="border border-[var(--line)] bg-[var(--bg)] p-1 flex flex-col gap-1"
                        >
                          <div className="w-full aspect-[4/3] bg-[var(--bg)] overflow-hidden flex items-center justify-center">
                            <img
                              src={encodeURI(sheet.svgUrl)}
                              alt={sheet.name[currentLang]}
                              onLoad={measureWires}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="font-mono text-[9px] tracking-[0.04em] text-[var(--fg-2)] text-center leading-tight">
                            {badge}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {castDisplayRigs.length > 0 ? (
                    castDisplayRigs.map((rig) => (
                      <div
                        key={rig.id}
                        className="flex items-center gap-2.5 border border-[var(--line-2)] bg-[var(--bg)] p-1.5"
                      >
                        <div className="w-16 h-12 shrink-0 border border-[var(--line)] bg-[var(--surface)] overflow-hidden flex items-center justify-center">
                          <img
                            src={encodeURI(rig.svgUrl)}
                            alt={rig.name[currentLang]}
                            onLoad={measureWires}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[9px] tracking-[0.05em] uppercase text-[var(--fg-3)] leading-tight">
                            {rig.roleTag[currentLang]}
                          </div>
                          <div className="font-display font-semibold text-xs text-[var(--fg)] leading-snug mt-0.5 line-clamp-2">
                            {rig.name[currentLang]}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="font-display font-semibold text-xs text-[var(--fg)]">
                      {activeProject.title}
                    </div>
                  )}
                </div>
              )}
            </button>

            {/* NODE 02: ENVIRONMENT & LIGHTING (Synchronized to activeScene) */}
            <button
              ref={node02Ref}
              type="button"
              data-dag-node="02-environment"
              onMouseEnter={() => selectStep(1)}
              onClick={() => selectStep(1)}
              className={getCardClasses(activeNodeId === 'environment')}
              style={getCardStyle(activeNodeId === 'environment')}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="font-mono text-[10px] tracking-[0.08em] uppercase font-semibold"
                  style={{
                    color:
                      activeNodeId === 'environment'
                        ? activeProject.themeColor
                        : 'var(--fg-2)',
                  }}
                >
                  02 · ENVIRONMENT
                </span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  <span
                    className="px-1.5 py-0.5 border border-[var(--line)] bg-[var(--bg)] font-mono text-[9px] tracking-[0.06em]"
                    style={{ color: activeProject.themeColor }}
                  >
                    {activeScenePill}
                  </span>
                  <Check
                    size={12}
                    style={{
                      color:
                        activeNodeId === 'environment'
                          ? activeProject.themeColor
                          : 'var(--fg-3)',
                    }}
                  />
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-20 h-14 shrink-0 border border-[var(--line)] bg-[var(--bg)] overflow-hidden flex items-center justify-center">
                  {activeScene?.plateImageUrl ? (
                    <img
                      src={encodeURI(activeScene.plateImageUrl)}
                      alt={activeScene.title[currentLang]}
                      onLoad={measureWires}
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="font-mono text-[9px] text-[var(--fg-3)]">ENV</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[9px] tracking-[0.05em] uppercase text-[var(--fg-3)] leading-tight">
                    {activeScene?.phaseTag[currentLang] ?? activeProject.categoryBadge}
                  </div>
                  <div className="font-korean text-[11px] text-[var(--fg-2)] leading-snug mt-1 line-clamp-3">
                    {activeScene?.visualActing[currentLang] ?? activeProject.title}
                  </div>
                </div>
              </div>

              <div className="mt-2 pt-1.5 border-t border-[var(--line-2)] flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1">
                  <span
                    className="w-2.5 h-2.5 border border-[var(--line)]"
                    style={{ backgroundColor: activeProject.themeColor }}
                  />
                  <span className="w-2.5 h-2.5 border border-[var(--line)] bg-[var(--fg)]" />
                  <span className="w-2.5 h-2.5 border border-[var(--line)] bg-[var(--surface-2)]" />
                  <span className="font-mono text-[9px] text-[var(--fg-3)] ml-1">
                    LIGHT & PALETTE
                  </span>
                </div>
                <span className="font-mono text-[9px] text-[var(--fg-3)] shrink-0">
                  {activeScene?.timecode.split('(')[0]?.trim() ?? 'LOCKED'}
                </span>
              </div>
            </button>
          </div>

          {/* STAGE COL 2: [03 START FRAME] (Convergence of 01 + 02) */}
          <div className="relative z-20 flex flex-col justify-center">
            <button
              ref={node03Ref}
              type="button"
              data-dag-node="03-start-frame"
              onMouseEnter={() => selectStep(2)}
              onClick={() => selectStep(2)}
              className={getCardClasses(activeNodeId === 'startFrame')}
              style={getCardStyle(activeNodeId === 'startFrame')}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className="font-mono text-[10px] tracking-[0.08em] uppercase font-semibold"
                  style={{
                    color:
                      activeNodeId === 'startFrame'
                        ? activeProject.themeColor
                        : 'var(--fg-2)',
                  }}
                >
                  03 · START FRAME
                </span>
                <span className="font-mono text-[10px] text-[var(--fg-3)] shrink-0">
                  {activeScenePill} · {activeProject.aspectRatio}
                </span>
              </div>

              <div className="font-mono text-[9px] tracking-[0.06em] uppercase text-[var(--fg-3)] mb-2">
                CONTROLLED STILL // 01 + 02 MERGE
              </div>

              <div className="relative w-full aspect-video bg-[var(--bg)] border border-[var(--line)] flex items-center justify-center overflow-hidden p-1">
                {activeScene?.plateImageUrl ? (
                  <img
                    src={encodeURI(activeScene.plateImageUrl)}
                    alt={activeScene.title[currentLang]}
                    onLoad={measureWires}
                    loading="lazy"
                    className={
                      isVertical
                        ? 'h-full w-auto aspect-[9/16] object-cover'
                        : isSquare
                          ? 'h-full w-auto aspect-square object-cover'
                          : 'w-full h-full object-cover'
                    }
                  />
                ) : (
                  <span className="font-mono text-[11px] text-[var(--fg-3)]">
                    {activeProject.title}
                  </span>
                )}
              </div>

              <div className="font-display font-semibold text-xs text-[var(--fg)] leading-snug mt-2 line-clamp-2">
                {activeScene?.title[currentLang] ?? activeProject.title}
              </div>
              <div className="font-mono text-[9px] text-[var(--fg-3)] mt-1">
                {activeScene?.timecode ?? `${activeProject.video.fps} FPS KEYFRAME`}
              </div>
            </button>
          </div>

          {/* STAGE COL 3: [04 MOTION & SEED] */}
          <div className="relative z-20 flex flex-col justify-center">
            <button
              ref={node04Ref}
              type="button"
              data-dag-node="04-motion"
              onMouseEnter={() => selectStep(3)}
              onClick={() => selectStep(3)}
              className={getCardClasses(activeNodeId === 'motion')}
              style={getCardStyle(activeNodeId === 'motion')}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className="font-mono text-[10px] tracking-[0.08em] uppercase font-semibold"
                  style={{
                    color:
                      activeNodeId === 'motion'
                        ? activeProject.themeColor
                        : 'var(--fg-2)',
                  }}
                >
                  04 · MOTION & SEED
                </span>
                <span className="font-mono text-[10px] text-[var(--fg-3)] shrink-0">
                  {activeProject.video.fps} FPS · {activeProject.video.durationInFrames}F
                </span>
              </div>

              <div className="font-mono text-[9px] tracking-[0.06em] uppercase text-[var(--fg-3)] mb-2 flex items-center gap-1.5">
                <Film size={10} />
                <span>
                  {matchingWeaveClip
                    ? `WEAVE_MEDIA // ${matchingWeaveClip.label}`
                    : `${activeProject.architecture.visualTrack.tool} // SEED LOCKED`}
                </span>
              </div>

              <div className="relative w-full aspect-video bg-[var(--bg)] border border-[var(--line)] overflow-hidden flex items-center justify-center">
                {matchingWeaveClip ? (
                  <video
                    key={matchingWeaveClip.src}
                    src={matchingWeaveClip.src}
                    poster={
                      activeScene?.plateImageUrl
                        ? encodeURI(activeScene.plateImageUrl)
                        : undefined
                    }
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : activeScene?.plateImageUrl ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={encodeURI(activeScene.plateImageUrl)}
                      alt={activeScene.title[currentLang]}
                      onLoad={measureWires}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-70"
                    />
                    <span
                      className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-[var(--bg)]/90 border border-[var(--line)] font-mono text-[9px]"
                      style={{ color: activeProject.themeColor }}
                    >
                      SEED LOCKED
                    </span>
                  </div>
                ) : (
                  <span className="font-mono text-[10px] text-[var(--fg-3)]">
                    {activeProject.video.fps} FPS · {activeProject.video.durationInFrames}F
                  </span>
                )}
              </div>

              <div className="font-korean text-[11px] text-[var(--fg-2)] leading-snug mt-2 line-clamp-3">
                {activeScene?.motionSpecs[currentLang] ??
                  `${activeProject.video.fps} FPS deterministic motion trajectory.`}
              </div>
            </button>
          </div>

          {/* STAGE COL 4: [05 QA GATE & CUT] */}
          <div className="relative z-20 flex flex-col justify-center">
            <button
              ref={node05Ref}
              type="button"
              data-dag-node="05-qa-gate"
              onMouseEnter={() => selectStep(4)}
              onClick={() => selectStep(4)}
              className={getCardClasses(activeNodeId === 'qa')}
              style={getCardStyle(activeNodeId === 'qa')}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className="font-mono text-[10px] tracking-[0.08em] uppercase font-semibold"
                  style={{
                    color:
                      activeNodeId === 'qa'
                        ? activeProject.themeColor
                        : 'var(--fg-2)',
                  }}
                >
                  05 · QA GATE & CUT
                </span>
                <Check
                  size={12}
                  style={{
                    color:
                      activeNodeId === 'qa'
                        ? activeProject.themeColor
                        : 'var(--fg-3)',
                  }}
                />
              </div>

              <div className="font-mono text-[9px] tracking-[0.06em] uppercase text-[var(--fg-3)] mb-2">
                {qaSheetAsset ? `QA_SHEETS // ${qaSheetAsset.label}` : 'QA GATE // ZERO DRIFT'}
              </div>

              <div className="relative w-full aspect-video bg-[var(--bg)] border border-[var(--line)] overflow-hidden flex items-center justify-center">
                {qaSheetAsset ? (
                  <img
                    src={encodeURI(qaSheetAsset.src)}
                    alt={qaSheetAsset.label}
                    onLoad={measureWires}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-3 bg-[var(--surface)]">
                    <ShieldCheck size={20} style={{ color: activeProject.themeColor }} />
                    <span className="font-mono text-[11px] font-semibold text-[var(--fg)] text-center">
                      {activeProject.telemetry.fps} FPS · ZERO DRIFT
                    </span>
                    <span className="font-mono text-[9px] text-[var(--fg-3)] text-center">
                      {activeProject.telemetry.resolution}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--fg-2)]">
                <span className="leading-snug">
                  {activeProject.architecture.codeTrack.tool}
                </span>
                <span style={{ color: activeProject.themeColor }} className="shrink-0 font-semibold">
                  → REMOTION CUT
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Active Node Telemetry Readout Footer */}
        <div className="relative z-20 mt-4 pt-3 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="font-korean text-xs text-[var(--fg-2)]">
            <strong
              className="type-telemetry-tag mr-2"
              style={{ color: activeProject.themeColor }}
            >
              {activeStep.kicker}:
            </strong>
            {activeFooterNote}
          </span>
          <span className="type-telemetry-tag text-[var(--fg-3)] shrink-0">
            {activeScenePill} · 1-TO-1 DAG SYNC
          </span>
        </div>
      </div>

      {/* LAYER 3: 5-Column Horizontal Hairline Step Strip (01–05) */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-[var(--line)] border-b border-[var(--line)]">
        {PIPELINE_STEPS.map((step, idx) => {
          const isActive = activeStepIdx === idx;
          return (
            <button
              key={step.index}
              type="button"
              onMouseEnter={() => selectStep(idx)}
              onClick={() => selectStep(idx)}
              className={`w-full text-left px-3.5 py-3 border-t transition-colors flex flex-col gap-1.5 cursor-pointer ${
                isActive
                  ? 'bg-[var(--surface-2)]'
                  : 'bg-transparent hover:bg-[var(--surface)]'
              }`}
              style={{
                borderTopColor: isActive ? activeProject.themeColor : 'var(--line)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-[11px] font-bold tabular-nums"
                  style={{
                    color: isActive ? activeProject.themeColor : 'var(--fg-3)',
                  }}
                >
                  {step.index}
                </span>
                <span
                  className="font-mono text-[9px] tracking-[0.06em] uppercase"
                  style={{
                    color: isActive ? activeProject.themeColor : 'var(--fg-3)',
                  }}
                >
                  {isActive ? 'ACTIVE' : 'LOCKED'}
                </span>
              </div>
              <div className="font-display font-semibold text-[13px] leading-snug text-[var(--fg)]">
                {step.title[currentLang]}
              </div>
              <div className="font-korean text-[11px] sm:text-[12px] text-[var(--fg-2)] leading-relaxed">
                {step.detail[currentLang]}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
