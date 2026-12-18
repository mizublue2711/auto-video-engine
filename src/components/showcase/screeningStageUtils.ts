import {
  ProjectComprehensive,
  ProjectMode,
  SupportedLang,
} from '../../data/types';

export interface ParsedTimeRange {
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  hasExplicitRange: boolean;
}

export interface ScreeningStage {
  index: number;
  id: string;
  title: string;
  stageRole: string;
  stageGoal: string;
  journeyStage: string;
  journeyNote: string;
  motionSpec: string;
  audioCue: string;
  timecodeLabel: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  clipUrl?: string;
}

export interface ModePanelLabels {
  leftHeader: string;
  rightHeader: string;
  loopStageOn: string;
  loopStageOff: string;
  activeStageTag: string;
  telemetryTag: string;
  audioTag: string;
  rigTag: string;
  previewCut: string;
  stopPreview: string;
}

const AD_DEFAULT_ROLES: Record<SupportedLang, string[]> = {
  en: ['HOOK', 'PROBLEM', 'EXPLAIN', 'SOLUTION', 'CTA', 'PROOF', 'OUTRO'],
  vi: ['HOOK', 'VẤN ĐỀ', 'GIẢI THÍCH', 'GIẢI PHÁP', 'CTA', 'CHỨNG MINH', 'OUTRO'],
  kr: ['훅 (HOOK)', '문제 제기', '설명', '해결책', 'CTA', '검증', '아웃트로'],
};

const AD_DEFAULT_JOURNEY: Record<SupportedLang, Array<{ stage: string; note: string }>> = {
  en: [
    { stage: 'ATTENTION', note: 'Pattern-interrupt visual & hook stops the scroll within 2.5s.' },
    { stage: 'RETENTION', note: 'Escalating tension and kinetic pacing lock viewer focus.' },
    { stage: 'UNDERSTANDING', note: 'Core product mechanic demonstrated clearly in real context.' },
    { stage: 'DESIRE', note: 'Emotional payoff and proof points build conversion intent.' },
    { stage: 'ACTION', note: 'High-contrast brand end card drives immediate click-through.' },
  ],
  vi: [
    { stage: 'ATTENTION', note: 'Hook thị giác phá vỡ nhịp cuộn ngay trong 2.5 giây đầu.' },
    { stage: 'RETENTION', note: 'Đẩy cao kịch tính và nhịp cắt giữ chân người xem.' },
    { stage: 'UNDERSTANDING', note: 'Thể hiện rõ cơ chế sản phẩm trong bối cảnh thực tế.' },
    { stage: 'DESIRE', note: 'Điểm bùng nổ cảm xúc và bằng chứng tạo nhu cầu.' },
    { stage: 'ACTION', note: 'End-card tương phản cao thúc đẩy hành động ngay lập tức.' },
  ],
  kr: [
    { stage: 'ATTENTION', note: '초반 2.5초 내 스크롤을 멈추는 강력한 시각적 훅.' },
    { stage: 'RETENTION', note: '고조되는 긴장감과 키네틱 템포로 시청 몰입 유지.' },
    { stage: 'UNDERSTANDING', note: '실제 맥락 속에서 핵심 메커니즘을 명확히 전달.' },
    { stage: 'DESIRE', note: '감정적 클라이맥스와 근거로 전환 욕구 극대화.' },
    { stage: 'ACTION', note: '선명한 브랜드 엔드카드로 즉각적인 행동 유도.' },
  ],
};

const PANEL_LABELS: Record<ProjectMode, Record<SupportedLang, ModePanelLabels>> = {
  performance_ad: {
    en: {
      leftHeader: 'ANATOMY OF THE AD',
      rightHeader: 'VIEWER JOURNEY',
      loopStageOn: 'LOOPING STAGE',
      loopStageOff: 'LOOP STAGE',
      activeStageTag: 'ACTIVE STAGE',
      telemetryTag: 'MOTION TELEMETRY',
      audioTag: 'AUDIO / SFX CUE',
      rigTag: 'ENGINE TRACK',
      previewCut: '▶ PREVIEW CUT',
      stopPreview: '■ STATIC PLATE',
    },
    vi: {
      leftHeader: 'CẤU TRÚC QUẢNG CÁO',
      rightHeader: 'HÀNH TRÌNH NGƯỜI XEM',
      loopStageOn: 'ĐANG LẶP PHÂN ĐOẠN',
      loopStageOff: 'LẶP PHÂN ĐOẠN',
      activeStageTag: 'PHÂN ĐOẠN ĐANG CHẠY',
      telemetryTag: 'THÔNG SỐ CHUYỂN ĐỘNG',
      audioTag: 'ÂM THANH / SFX',
      rigTag: 'LUỒNG XỬ LÝ',
      previewCut: '▶ XEM CẮT CẢNH',
      stopPreview: '■ ẢNH TĨNH PLATE',
    },
    kr: {
      leftHeader: 'ANATOMY OF THE AD',
      rightHeader: 'VIEWER JOURNEY',
      loopStageOn: '구간 반복 중',
      loopStageOff: '구간 반복',
      activeStageTag: '활성 스테이지',
      telemetryTag: '모션 텔레메트리',
      audioTag: '오디오 / SFX 큐',
      rigTag: '엔진 트랙',
      previewCut: '▶ 컷 미리보기',
      stopPreview: '■ 스태틱 플레이트',
    },
  },
  narrative_film: {
    en: {
      leftHeader: 'SCENE BREAKDOWN',
      rightHeader: 'MOTION TECH & RIG',
      loopStageOn: 'LOOPING SCENE',
      loopStageOff: 'LOOP SCENE',
      activeStageTag: 'ACTIVE SCENE',
      telemetryTag: 'CAMERA & RIG PHYSICS',
      audioTag: 'SOUND DESIGN CUE',
      rigTag: 'ACTIVE ENGINE TRACK',
      previewCut: '▶ PREVIEW CUT',
      stopPreview: '■ STATIC PLATE',
    },
    vi: {
      leftHeader: 'PHÂN RÃ CẢNH QUAY',
      rightHeader: 'CÔNG NGHỆ MOTION & RIG',
      loopStageOn: 'ĐANG LẶP CẢNH',
      loopStageOff: 'LẶP CẢNH',
      activeStageTag: 'CẢNH ĐANG CHẠY',
      telemetryTag: 'VẬT LÝ CAMERA & RIG',
      audioTag: 'THIẾT KẾ ÂM THANH',
      rigTag: 'LUỒNG ENGINE CHÍNH',
      previewCut: '▶ XEM CẮT CẢNH',
      stopPreview: '■ ẢNH TĨNH PLATE',
    },
    kr: {
      leftHeader: 'SCENE BREAKDOWN',
      rightHeader: 'MOTION TECH & RIG',
      loopStageOn: '씬 반복 중',
      loopStageOff: '씬 반복',
      activeStageTag: '활성 씬',
      telemetryTag: '카메라 & 리그 물리',
      audioTag: '사운드 디자인 큐',
      rigTag: '활성 엔진 트랙',
      previewCut: '▶ 컷 미리보기',
      stopPreview: '■ 스태틱 플레이트',
    },
  },
};

export function resolveProjectMode(project: ProjectComprehensive): ProjectMode {
  if (project.projectMode) {
    return project.projectMode;
  }
  const badge = project.categoryBadge || '';
  const isNarrativeToken = /\b(FILM|SHORT|CLAYMATION)\b/i.test(badge);
  const isAdToken = /\b(AD|COMMERCIAL)\b/i.test(badge);
  if (isNarrativeToken && !isAdToken) {
    return 'narrative_film';
  }
  return 'performance_ad';
}

export function getModeLabels(mode: ProjectMode, lang: SupportedLang): ModePanelLabels {
  return PANEL_LABELS[mode][lang];
}

export function formatTimecodeSec(sec: number): string {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const rem = clamped - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

/**
 * Maps Chapter 01 scroll progress (0..1) to a discrete stage index.
 * Reserves 0.00 -> 0.25 for Stage 0 (opening Hook buffer) and maps 0.25 -> 1.00
 * evenly across stages 1 .. stageCount - 1.
 */
export function progressToScrollBucket(progress: number, stageCount: number): number {
  if (stageCount <= 1 || !Number.isFinite(progress)) return 0;
  const clamped = Math.min(1, Math.max(0, progress));
  if (clamped < 0.25) return 0;
  const remainingStages = stageCount - 1;
  const normalized = (clamped - 0.25) / 0.75;
  return Math.min(stageCount - 1, Math.max(1, 1 + Math.floor(normalized * remainingStages)));
}

export function parseTimeRange(
  raw: string | undefined,
  defaultFps: number,
  totalDurationSec: number,
  idx: number,
  totalCount: number
): ParsedTimeRange {
  const safeFps = Math.max(1, defaultFps || 24);
  const safeDuration = Math.max(1, totalDurationSec || 30);
  const text = (raw || '').trim();

  if (text && !/\bAUDIT\b/i.test(text)) {
    const fpsMatch = text.match(/@\s*(\d+(?:\.\d+)?)\s*fps/i);
    const localFps = fpsMatch ? Math.max(1, parseFloat(fpsMatch[1])) : safeFps;

    // 1. Explicit seconds range: e.g. "0.00s – 4.00s" or "(0.0s – 2.5s)"
    const secMatch = text.match(/(\d+(?:\.\d+)?)\s*s\s*[–—-]\s*(\d+(?:\.\d+)?)\s*s/i);
    if (secMatch) {
      const startSec = Math.max(0, parseFloat(secMatch[1]));
      const endSec = Math.max(startSec + 0.25, parseFloat(secMatch[2]));
      return {
        startSec,
        endSec,
        startFrame: Math.round(startSec * safeFps),
        endFrame: Math.round(endSec * safeFps),
        hasExplicitRange: true,
      };
    }

    // 2. Frame range: e.g. "000 – 120 (5.0s @ 24fps)" or "Frame 0 - 120"
    const frameMatch = text.match(/(?:Frame\s*)?(\d+)\s*[–—-]\s*(\d+)/i);
    if (frameMatch) {
      const startFrameRaw = parseInt(frameMatch[1], 10);
      const endFrameRaw = parseInt(frameMatch[2], 10);
      const startSec = Math.max(0, startFrameRaw / localFps);
      const endSec = Math.max(startSec + 0.25, endFrameRaw / localFps);
      return {
        startSec,
        endSec,
        startFrame: Math.round(startSec * safeFps),
        endFrame: Math.round(endSec * safeFps),
        hasExplicitRange: true,
      };
    }
  }

  const count = Math.max(1, totalCount);
  const slice = safeDuration / count;
  const startSec = idx * slice;
  const endSec = (idx + 1) * slice;
  return {
    startSec,
    endSec,
    startFrame: Math.round(startSec * safeFps),
    endFrame: Math.round(endSec * safeFps),
    hasExplicitRange: false,
  };
}

function mapAdStageRole(idx: number, total: number, lang: SupportedLang): string {
  const roles = AD_DEFAULT_ROLES[lang];
  if (total <= 5) {
    return roles[Math.min(idx, 4)];
  }
  if (idx === 0) return roles[0];
  if (idx === total - 1) return roles[4];
  const mappedIdx = Math.min(3, Math.max(1, Math.round((idx / (total - 1)) * 4)));
  return roles[mappedIdx];
}

function mapAdJourney(
  idx: number,
  total: number,
  lang: SupportedLang
): { stage: string; note: string } {
  const list = AD_DEFAULT_JOURNEY[lang];
  if (total <= 5) {
    return list[Math.min(idx, 4)];
  }
  if (idx === 0) return list[0];
  if (idx === total - 1) return list[4];
  const mappedIdx = Math.min(3, Math.max(1, Math.round((idx / (total - 1)) * 4)));
  return list[mappedIdx];
}

export interface JourneyMilestone {
  index: number;
  id: string;
  label: string;
  note: string;
  linkedStageIndex: number;
}

export function buildJourneyMilestones(
  project: ProjectComprehensive,
  stages: ScreeningStage[],
  lang: SupportedLang
): JourneyMilestone[] {
  const mode = resolveProjectMode(project);
  const safeStages = stages.length > 0 ? stages : [];
  const total = Math.max(1, safeStages.length);

  if (mode === 'performance_ad') {
    const defaults = AD_DEFAULT_JOURNEY[lang];
    return defaults.map((item, idx) => {
      const linkedStageIndex = Math.min(
        total - 1,
        Math.round((idx / Math.max(1, defaults.length - 1)) * (total - 1))
      );
      const matchedStage = safeStages[linkedStageIndex];
      return {
        index: idx,
        id: String(idx + 1).padStart(2, '0'),
        label: item.stage.charAt(0) + item.stage.slice(1).toLowerCase(),
        note: matchedStage?.journeyNote || item.note,
        linkedStageIndex,
      };
    });
  }

  // narrative_film: 5 clean Motion Tech & Rig milestones mapped across the film's stages
  const filmLabels: Record<SupportedLang, string[]> = {
    en: ['Preprod Blocking', 'Optical POV & HUD', 'Macro & Rig Drift', 'Composite & Cadence', 'Orbital Outro'],
    vi: ['Blocking Tiền Kỳ', 'Góc Nhìn & HUD', 'Chuyển Động Macro', 'Composite & Nhịp Frame', 'Kết Quỹ Đạo'],
    kr: ['프리프로덕션 블로킹', '옵티컬 POV & HUD', '매크로 & 리그 드리프트', '합성 & 프레임 케이던스', '오비탈 아웃트로'],
  };

  return filmLabels[lang].map((label, idx) => {
    const linkedStageIndex = Math.min(
      total - 1,
      Math.round((idx / 4) * (total - 1))
    );
    const matchedStage = safeStages[linkedStageIndex];
    return {
      index: idx,
      id: String(idx + 1).padStart(2, '0'),
      label,
      note: matchedStage?.motionSpec || matchedStage?.journeyNote || project.architecture.visualTrack.role[lang],
      linkedStageIndex,
    };
  });
}

export function buildScreeningStages(
  project: ProjectComprehensive,
  lang: SupportedLang,
  totalDurationSec: number,
  fps: number
): ScreeningStage[] {
  const mode = resolveProjectMode(project);
  const matrix = project.sceneMatrix ?? [];
  const blueprintScenes = project.productionBlueprint?.scenes ?? [];
  const useMatrix = matrix.length > 0;
  const rawCount = useMatrix ? matrix.length : blueprintScenes.length;

  if (rawCount === 0) {
    return [
      {
        index: 0,
        id: '01',
        title: project.title,
        stageRole: mode === 'performance_ad' ? AD_DEFAULT_ROLES[lang][0] : 'ACT 01',
        stageGoal: project.tagline[lang],
        journeyStage: mode === 'performance_ad' ? AD_DEFAULT_JOURNEY[lang][0].stage : project.architecture.visualTrack.tool,
        journeyNote: mode === 'performance_ad' ? AD_DEFAULT_JOURNEY[lang][0].note : project.architecture.codeTrack.role[lang],
        motionSpec: `${fps} FPS // ${project.telemetry.resolution}`,
        audioCue: project.telemetry.audioSpec,
        timecodeLabel: `00:00.0 – ${formatTimecodeSec(totalDurationSec)}`,
        startSec: 0,
        endSec: totalDurationSec,
        startFrame: 0,
        endFrame: Math.round(totalDurationSec * fps),
        durationSec: totalDurationSec,
      },
    ];
  }

  // Filter out non-timecode QA audit plates when falling back to blueprintScenes
  const effectiveBlueprint = blueprintScenes.filter(
    (s) => !/^QA/i.test(s.id) && !/\bAUDIT\b/i.test(s.timecode)
  );
  const itemsCount = useMatrix ? matrix.length : effectiveBlueprint.length;

  const stages: ScreeningStage[] = [];
  for (let i = 0; i < itemsCount; i++) {
    const cut = useMatrix ? matrix[i] : undefined;
    const bpMatch =
      effectiveBlueprint[
        Math.min(
          effectiveBlueprint.length - 1,
          Math.round((i / Math.max(1, itemsCount - 1)) * Math.max(0, effectiveBlueprint.length - 1))
        )
      ];

    const parsed = parseTimeRange(
      cut?.frameRange ?? bpMatch?.timecode,
      fps,
      totalDurationSec,
      i,
      itemsCount
    );

    const title = cut?.title[lang] ?? bpMatch?.title[lang] ?? `Stage ${i + 1}`;
    const defaultRole =
      mode === 'performance_ad'
        ? mapAdStageRole(i, itemsCount, lang)
        : `ACT ${String(i + 1).padStart(2, '0')}`;
    const stageRole =
      cut?.stageRole?.[lang] ??
      bpMatch?.stageRole?.[lang] ??
      defaultRole;

    const stageGoal =
      cut?.translation[lang] ||
      cut?.visualPrompt ||
      bpMatch?.visualActing[lang] ||
      project.tagline[lang];

    const adJourney = mapAdJourney(i, itemsCount, lang);
    const customJourney = cut?.viewerJourney?.[lang] ?? bpMatch?.viewerJourney?.[lang];

    const journeyStage =
      customJourney?.stage ??
      (mode === 'performance_ad'
        ? adJourney.stage
        : bpMatch?.sourceTag || project.architecture.visualTrack.tool);

    const journeyNote =
      customJourney?.note ??
      (mode === 'performance_ad'
        ? adJourney.note
        : bpMatch?.visualActing[lang] || project.architecture.visualTrack.role[lang]);

    const motionSpec =
      cut?.remotionPhysics ||
      bpMatch?.motionSpecs[lang] ||
      `${fps} FPS // ${project.telemetry.resolution}`;

    const audioCue =
      bpMatch?.audioSfxCue[lang] || project.telemetry.audioSpec;

    stages.push({
      index: i,
      id: String(i + 1).padStart(2, '0'),
      title,
      stageRole,
      stageGoal,
      journeyStage,
      journeyNote,
      motionSpec,
      audioCue,
      timecodeLabel: `${formatTimecodeSec(parsed.startSec)} – ${formatTimecodeSec(parsed.endSec)}`,
      startSec: parsed.startSec,
      endSec: parsed.endSec,
      startFrame: parsed.startFrame,
      endFrame: parsed.endFrame,
      durationSec: Math.max(0.25, parsed.endSec - parsed.startSec),
      clipUrl: cut?.clipUrl ?? bpMatch?.clipUrl,
    });
  }

  return stages;
}
