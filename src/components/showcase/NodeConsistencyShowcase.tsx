import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { ProjectComprehensive, SupportedLang } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';

interface NodeConsistencyShowcaseProps {
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  progress?: number; // 0.0 -> 1.0
}

type RefNodeId = 'character' | 'prop' | 'environment';

interface ReferenceNodeData {
  id: RefNodeId;
  kicker: string;
  title: string;
  imageUrl?: string;
  lockNote: string;
}

interface PipelineStepItem {
  index: string;
  linkedNode: RefNodeId;
  title: Record<SupportedLang, string>;
  detail: Record<SupportedLang, string>;
}

const PIPELINE_STEPS: PipelineStepItem[] = [
  {
    index: '01',
    linkedNode: 'environment',
    title: {
      vi: 'Controlled Still — Khóa khung hình gốc',
      en: 'Controlled Still — Base Keyframe Anchor',
      kr: 'Controlled Still — 기준 키프레임 고정',
    },
    detail: {
      vi: 'Tách riêng bố cục tĩnh trước khi đưa vào chuyển động để giữ 100% tỷ lệ khung hình.',
      en: 'Lock composition and lens geometry in a deterministic still before motion synthesis.',
      kr: '모션 생성 전 정적 구도와 카메라 비율을 먼저 고정해 변형을 차단합니다.',
    },
  },
  {
    index: '02',
    linkedNode: 'character',
    title: {
      vi: 'Character & Prop Lock — Khóa nhân vật & đạo cụ',
      en: 'Character & Prop Lock — Identity Anchors',
      kr: 'Character & Prop Lock — 캐릭터·소품 고정',
    },
    detail: {
      vi: 'Ghim trực tiếp rig nhân vật và prop chuẩn vào node tham chiếu, triệt tiêu biến dạng.',
      en: 'Bind canonical character rigs and hero props directly into reference conditioning.',
      kr: '표준 캐릭터 리그와 소품을 참조 노드에 직접 연결해 형태 붕괴를 방지합니다.',
    },
  },
  {
    index: '03',
    linkedNode: 'environment',
    title: {
      vi: 'Environment & Lighting — Đồng bộ ánh sáng',
      en: 'Environment & Lighting — Spatial Continuity',
      kr: 'Environment & Lighting — 공간·조명 연속성',
    },
    detail: {
      vi: 'Khóa chất liệu, hướng sáng và độ sâu không gian xuyên suốt toàn bộ chuỗi cảnh.',
      en: 'Preserve surface texture, key-light direction, and depth cues across every cut.',
      kr: '모든 컷에서 질감, 주광 방향, 공간 깊이감을 일관되게 유지합니다.',
    },
  },
  {
    index: '04',
    linkedNode: 'prop',
    title: {
      vi: 'Motion & Seed Control — Kiểm soát seed & nhịp',
      en: 'Motion & Seed Control — Deterministic Passes',
      kr: 'Motion & Seed Control — 시드·모션 제어',
    },
    detail: {
      vi: 'Đóng gói mạng node ComfyUI / Figmaweave thành tham số seed & fps tái lập được.',
      en: 'Distill complex ComfyUI / Figmaweave graphs into reproducible seed & fps locks.',
      kr: '복잡한 ComfyUI·Figmaweave 노드 그래프를 재현 가능한 시드·프레임으로 압축합니다.',
    },
  },
  {
    index: '05',
    linkedNode: 'character',
    title: {
      vi: 'QA Gate — Kiểm duyệt từng frame',
      en: 'QA Gate — Frame-Level Verification',
      kr: 'QA Gate — 프레임 단위 품질 검증',
    },
    detail: {
      vi: 'Đối chiếu khớp nối hình thể, đường chân trời và điểm tiếp đất trước khi xuất master.',
      en: 'Audit silhouette fidelity, ground contact, and palette drift prior to assembly.',
      kr: '마스터 합성 전 실루엣 정합성과 접지 피벗, 색감 이탈을 검증합니다.',
    },
  },
  {
    index: '06',
    linkedNode: 'environment',
    title: {
      vi: 'Multi-Scene Integration — Ghép nối đa cảnh',
      en: 'Multi-Scene Integration — Carried Across Cuts',
      kr: 'Multi-Scene Integration — 멀티 씬 통합',
    },
    detail: {
      vi: 'Tái sử dụng bộ 3 tham chiếu đã khóa sang Remotion timeline cho toàn bộ chiến dịch.',
      en: 'Carry the locked 3-node reference set into Remotion compositions at scale.',
      kr: '고정된 3노드 레퍼런스를 전체 Remotion 타임라인과 후속 컷으로 확장합니다.',
    },
  },
];

export const NodeConsistencyShowcase: React.FC<NodeConsistencyShowcaseProps> = ({
  activeProject,
  currentLang,
  progress,
}) => {
  const [selectedNode, setSelectedNode] = useState<RefNodeId>('character');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const manualOverrideBucketRef = useRef<number | null>(null);
  const lastScrollBucketRef = useRef<number>(0);

  // Scroll-driven step & SVG wire synchronization
  useEffect(() => {
    if (typeof progress !== 'number' || !Number.isFinite(progress)) {
      return;
    }
    const clamped = Math.max(0, Math.min(0.999, progress));
    const bucket = Math.min(PIPELINE_STEPS.length - 1, Math.floor(clamped * PIPELINE_STEPS.length));

    if (manualOverrideBucketRef.current !== null) {
      // Hold manual selection until scroll moves into a new step bucket
      if (bucket === lastScrollBucketRef.current) {
        return;
      }
      manualOverrideBucketRef.current = null;
    }

    lastScrollBucketRef.current = bucket;
    setActiveStepIdx(bucket);
    setSelectedNode(PIPELINE_STEPS[bucket].linkedNode);
  }, [progress]);

  const scenes = activeProject.productionBlueprint?.scenes ?? [];
  const rigs = activeProject.characterCastRigs ?? [];
  const startFrameScene = scenes[0];
  const envScene = scenes[Math.min(1, Math.max(0, scenes.length - 1))] ?? startFrameScene;

  const nodes: ReferenceNodeData[] = useMemo(() => {
    const primaryRig = rigs[0];
    const secondaryRig = rigs[1] ?? rigs[0];

    const charLockNote =
      primaryRig?.specs[currentLang]?.structure ??
      (currentLang === 'vi'
        ? 'Khóa tỷ lệ nhân vật, chất liệu bề mặt & đường nét.'
        : currentLang === 'kr'
          ? '캐릭터 비율, 표면 질감 및 실루엣 고정.'
          : 'Locks character silhouette, material & proportions.');

    const propLockNote =
      secondaryRig?.specs[currentLang]?.metrics ??
      (currentLang === 'vi'
        ? 'Khóa hình khối đạo cụ, tỷ lệ cầm nắm & điểm tiếp đất.'
        : currentLang === 'kr'
          ? '소품 형태, 비율 및 접지 피벗 고정.'
          : 'Locks prop geometry, scale & ground contact.');

    const envLockNote =
      envScene?.visualActing[currentLang] ??
      (currentLang === 'vi'
        ? 'Khóa ánh sáng bối cảnh, chiều sâu & bảng màu chủ đạo.'
        : currentLang === 'kr'
          ? '배경 조명, 깊이감 및 메인 컬러 팔레트 고정.'
          : 'Locks environment lighting, depth & master palette.');

    return [
      {
        id: 'character',
        kicker: 'CHARACTER',
        title: primaryRig?.name[currentLang] ?? activeProject.title,
        imageUrl: primaryRig ? encodeURI(primaryRig.svgUrl) : startFrameScene?.plateImageUrl,
        lockNote: charLockNote,
      },
      {
        id: 'prop',
        kicker: 'PROP / RIG',
        title: secondaryRig?.name[currentLang] ?? activeProject.architecture.visualTrack.tool,
        imageUrl: secondaryRig ? encodeURI(secondaryRig.svgUrl) : startFrameScene?.plateImageUrl,
        lockNote: propLockNote,
      },
      {
        id: 'environment',
        kicker: 'ENVIRONMENT',
        title: envScene?.title[currentLang] ?? activeProject.categoryBadge,
        imageUrl: envScene?.plateImageUrl ?? startFrameScene?.plateImageUrl,
        lockNote: envLockNote,
      },
    ];
  }, [rigs, envScene, startFrameScene, activeProject, currentLang]);

  const activeNodeObj = nodes.find((n) => n.id === selectedNode) ?? nodes[0];
  const isVertical = activeProject.aspectRatio === '9:16';
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;

  const headlineText =
    currentLang === 'vi'
      ? 'ĐƠN GIẢN HÓA *node graph* THÀNH *nhất quán*'
      : currentLang === 'kr'
        ? '복잡한 노드를 *단순한 일관성*으로'
        : 'SIMPLIFIED *node* TO *frame consistency*';

  const subtitleText =
    currentLang === 'vi'
      ? 'Thay vì ma trận node ComfyUI / Figmaweave rối rắm, hệ thống chưng cất thành 3 điểm neo tham chiếu cố định dẫn thẳng vào Start Frame.'
      : currentLang === 'kr'
        ? '복잡한 Figmaweave · ComfyUI 노드 스파게티를 3개의 고정 레퍼런스로 압축해 시작 프레임의 일관성을 보장합니다.'
        : 'Instead of sprawling Figmaweave / ComfyUI node spaghetti, references are distilled into three deterministic locks feeding every Start Frame.';

  const stepIndexLabel = `0${activeStepIdx + 1} / 0${PIPELINE_STEPS.length}`;

  // Curve endpoints in viewBox 0..100 x 0..300
  const wirePaths: Record<RefNodeId, { d: string; endY: number }> = {
    character: { d: 'M 0 150 C 48 150, 52 46, 100 46', endY: 46 },
    prop: { d: 'M 0 150 C 48 150, 52 150, 100 150', endY: 150 },
    environment: { d: 'M 0 150 C 48 150, 52 254, 100 254', endY: 254 },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pb-20 pt-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* LEFT COLUMN: Simplified Node Graph Card (Viewfinder Frame) */}
        <div
          className="lg:col-span-7 relative border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
          style={{
            backgroundImage:
              'radial-gradient(rgba(244, 242, 238, 0.08) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {/* 4 Corner Viewfinder Cropmarks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#F4F2EE]/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#F4F2EE]/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#F4F2EE]/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#F4F2EE]/45"
          />

          {/* Top Header Pill */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <span className="inline-flex items-center gap-2 px-2.5 py-1 border border-[var(--line-2)] bg-[var(--surface-2)] type-telemetry-tag text-[var(--fg-2)]">
              [ REFERENCES ]
            </span>
            <span className="inline-flex items-center gap-1.5 type-telemetry-tag text-[var(--fg-2)]">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: activeProject.themeColor }}
              />
              3 / 3 LOCKED
            </span>
          </div>

          {/* Node Wiring Grid: Start Frame (Left) + SVG Connectors + 3 Stacked Nodes (Right) */}
          <div className="relative grid grid-cols-1 sm:grid-cols-[minmax(0,1.05fr)_56px_minmax(0,1fr)] items-center gap-4 sm:gap-0 my-2">
            {/* Start Frame Node */}
            <div className="border border-[var(--line-2)] bg-[var(--bg)] p-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between type-telemetry-tag text-[var(--fg-2)]">
                <span>START FRAME</span>
                <span className="text-[var(--fg-3)]">{activeProject.aspectRatio}</span>
              </div>
              <div className="relative w-full min-h-[168px] bg-[var(--bg)] border border-[var(--line)] flex items-center justify-center overflow-hidden">
                {startFrameScene?.plateImageUrl ? (
                  <img
                    src={encodeURI(startFrameScene.plateImageUrl)}
                    alt={startFrameScene.title[currentLang]}
                    className={
                      isVertical
                        ? 'h-[190px] w-auto object-cover'
                        : 'w-full aspect-video object-cover'
                    }
                    loading="lazy"
                  />
                ) : (
                  <span className="font-mono text-[11px] text-[#F4F2EE]/40">
                    {activeProject.title}
                  </span>
                )}
              </div>
              <div className="font-korean text-[11px] text-[#F4F2EE]/70 truncate">
                {startFrameScene?.title[currentLang] ?? activeProject.title}
              </div>
            </div>

            {/* Desktop SVG Bezier Connectors */}
            <div className="hidden sm:block h-[240px] w-full relative" aria-hidden="true">
              <svg
                viewBox="0 0 100 300"
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
              >
                {(Object.keys(wirePaths) as RefNodeId[]).map((nodeId) => {
                  const isHighlighted = selectedNode === nodeId;
                  const { d, endY } = wirePaths[nodeId];
                  return (
                    <g key={nodeId}>
                      <path
                        d={d}
                        fill="none"
                        stroke={
                          isHighlighted
                            ? activeProject.themeColor
                            : 'rgba(244, 242, 238, 0.16)'
                        }
                        strokeWidth={isHighlighted ? 2.2 : 1.2}
                      />
                      <circle
                        cx={100}
                        cy={endY}
                        r={isHighlighted ? 4 : 2.5}
                        fill={
                          isHighlighted
                            ? activeProject.themeColor
                            : 'rgba(244, 242, 238, 0.35)'
                        }
                      />
                    </g>
                  );
                })}
                <circle
                  cx={0}
                  cy={150}
                  r={4}
                  fill={activeProject.themeColor}
                />
              </svg>
            </div>

            {/* 3 Stacked Reference Nodes */}
            <div className="flex flex-col gap-2.5">
              {nodes.map((node) => {
                const isSelected = selectedNode === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onMouseEnter={() => {
                      manualOverrideBucketRef.current = lastScrollBucketRef.current;
                      setSelectedNode(node.id);
                    }}
                    onClick={() => {
                      manualOverrideBucketRef.current = lastScrollBucketRef.current;
                      setSelectedNode(node.id);
                    }}
                    className={`w-full text-left border p-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#131318] border-white/[0.24]'
                        : 'bg-[#0D0D10] border-white/[0.08] hover:border-white/[0.16]'
                    }`}
                    style={
                      isSelected
                        ? { borderTop: `1.5px solid ${activeProject.themeColor}` }
                        : undefined
                    }
                  >
                    <div className="w-11 h-11 shrink-0 border border-white/[0.10] bg-[#070708] overflow-hidden flex items-center justify-center">
                      {node.imageUrl ? (
                        <img
                          src={node.imageUrl}
                          alt={node.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="font-mono text-[9px] text-[#F4F2EE]/40">
                          REF
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-[9px] tracking-[0.1em] uppercase"
                          style={{
                            color: isSelected
                              ? activeProject.themeColor
                              : 'rgba(244, 242, 238, 0.50)',
                          }}
                        >
                          {node.kicker}
                        </span>
                        <Check
                          size={12}
                          style={{
                            color: isSelected
                              ? activeProject.themeColor
                              : 'rgba(244, 242, 238, 0.35)',
                          }}
                        />
                      </div>
                      <div className="font-display font-semibold text-xs text-[#F4F2EE] truncate mt-0.5">
                        {node.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Lock Note + Mono Footer */}
          <div className="mt-4 pt-3 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-korean text-xs text-[var(--fg-2)] truncate">
              <strong
                className="type-telemetry-tag mr-2"
                style={{ color: activeProject.themeColor }}
              >
                {activeNodeObj.kicker}:
              </strong>
              {activeNodeObj.lockNote}
            </span>
            <span className="type-telemetry-tag text-[var(--fg-3)] shrink-0">
              CARRIED INTO EVERY SCENE
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: Plain-Language Node Pipeline Steps */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="type-telemetry-tag text-[var(--fg-3)]">
                NODE PIPELINE // SIMPLIFIED
              </span>
              <span
                className="type-mono-readout font-bold"
                style={{ color: activeProject.themeColor }}
              >
                {stepIndexLabel}
              </span>
            </div>

            <EditorialMixText
              as="h3"
              text={headlineText}
              lang={editorialLang}
              className="type-subsection-display text-[var(--fg)]"
            />
            <p className="type-body-readable mt-2">
              {subtitleText}
            </p>
          </div>

          <div className="border-t border-b border-[var(--line)] divide-y divide-[var(--line)]">
            {PIPELINE_STEPS.map((step, idx) => {
              const isActive = activeStepIdx === idx;
              return (
                <button
                  key={step.index}
                  type="button"
                  onMouseEnter={() => {
                    manualOverrideBucketRef.current = lastScrollBucketRef.current;
                    setActiveStepIdx(idx);
                    setSelectedNode(step.linkedNode);
                  }}
                  onClick={() => {
                    manualOverrideBucketRef.current = lastScrollBucketRef.current;
                    setActiveStepIdx(idx);
                    setSelectedNode(step.linkedNode);
                  }}
                  className={`w-full text-left py-2.5 px-2 transition-colors flex items-start gap-3 cursor-pointer ${
                    isActive ? 'bg-[#121216]' : 'hover:bg-[#0D0D10]'
                  }`}
                >
                  <span
                    className="font-mono text-[11px] font-bold tabular-nums mt-0.5 shrink-0"
                    style={{
                      color: isActive
                        ? activeProject.themeColor
                        : 'rgba(244, 242, 238, 0.40)',
                    }}
                  >
                    {step.index}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-xs sm:text-sm text-[#F4F2EE]">
                      {step.title[currentLang]}
                    </div>
                    <div className="font-korean text-[11px] text-[#F4F2EE]/60 mt-0.5 leading-snug">
                      {step.detail[currentLang]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
