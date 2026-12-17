import React, { useState } from 'react';
import { Cpu, Film, Volume2, Check, X, Terminal, Copy } from 'lucide-react';
import { ShowcaseDictionary } from '../../i18n/showcaseDict';
import { PipelineCodeSnippet, ProjectComprehensive, SupportedLang } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';

interface DualTrackPipelineProps {
  dict: ShowcaseDictionary['pipeline'];
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  compactRunbook?: boolean;
}

const LANGUAGE_BADGE_LABELS: Record<PipelineCodeSnippet['language'], string> = {
  tsx: '[ TSX // REMOTION ]',
  ts: '[ TYPESCRIPT // ZOD ]',
  json: '[ JSON // CONFIG ]',
  bash: '[ BASH // CLI ]',
};

export const DualTrackPipeline: React.FC<DualTrackPipelineProps> = ({
  dict,
  activeProject,
  currentLang,
  compactRunbook = false,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<'track1' | 'track2' | 'track3'>('track2');
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  const runbook = activeProject.pipelineRunbook;
  const hasCustomRunbook = Boolean(runbook && runbook.snippets.length > 0);

  const handleCopySnippet = async (snippetId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedSnippetId(snippetId);
      setTimeout(() => {
        setCopiedSnippetId((prev) => (prev === snippetId ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable in non-secure context
    }
  };

  const codeSnippets = {
    track1: `// Track A: Google Flow AI Plate Ingestion
const flowPlate = staticFile('flow_plates/ready/flow_shot01_struggle.mp4');

// Zero-hallucination background layer with camera zoom-out
<AbsoluteFill>
  <Video
    src={flowPlate}
    style={{
      transform: \`scale(\${cameraZoom})\`,
      filter: 'contrast(1.05) saturate(1.1)',
    }}
  />
</AbsoluteFill>`,
    track2: `// Track B: Remotion + React Mathematical Physics
const springScale = spring({
  frame,
  fps: 24,
  config: { damping: 14, mass: 0.8 },
});

// Clamped Bezier Easing
const rotY = interpolate(frame, [0, 48], [0, 360], {
  easing: Easing.bezier(0.16, 1, 0.3, 1),
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});`,
    track3: `// Track C: Frame-Exact Deterministic SFX Audio Bus
<Audio
  src={staticFile('audio/sfx/crystal_sparkle_chime.mp3')}
  startFrom={0}
  volume={0.85}
/>
<Audio
  src={staticFile('audio/sfx/swapping_chimes.mp3')}
  startFrom={12} // 12-frame offset sync
/>`,
  };

  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;

  return (
    <div id="pipeline" className="py-8 sm:py-10 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto brutalist-strict">
      {!compactRunbook && (
        <>
          {/* SECTION HEADER */}
          <div className="mb-10 text-center md:text-left border-b border-[var(--line)] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 type-telemetry-tag font-bold text-[var(--accent)] px-2.5 py-1 bg-[var(--accent)]/10 border border-[var(--accent)]/40 mb-3">
            <span className="w-1.5 h-1.5 bg-[var(--accent)]" />
            <span>{dict.sectionTag}</span>
          </div>
          <EditorialMixText
            as="h2"
            lang={editorialLang}
            className="type-section-display text-[var(--fg)] uppercase"
            text={dict.sectionTitle}
          />
          <p className="type-telemetry-tag text-[var(--fg-3)] mt-2">
            {activeProject.architecture.visualTrack.tool} + {activeProject.architecture.codeTrack.tool} • {activeProject.architecture.visualTrack.role[currentLang]}
          </p>
          <p className="text-sm md:text-base text-[var(--fg-2)] mt-2 max-w-2xl font-korean leading-[1.6]">
            {dict.sectionDesc}
          </p>
        </div>

        <div className="hidden md:flex items-center gap-2 type-telemetry-tag text-[var(--fg-3)]">
          <span className="text-[var(--accent-sec)]">[ 0.00ms DETERMINISTIC DRIFT ]</span>
        </div>
      </div>

      {/* 1. COMPARISON MATRIX: AFTER EFFECTS VS VIDEO-AS-CODE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* OLD WAY: AFTER EFFECTS */}
        <div className="bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8 relative">
          <div className="flex items-center justify-between mb-4">
            <span className="type-telemetry-tag text-[var(--fg-3)] flex items-center gap-1.5">
              <X size={13} className="text-[var(--fg-3)]" />
              <span>LEGACY MANUAL WORKFLOW</span>
            </span>
            <span className="type-telemetry-tag text-[var(--fg-3)]">AFTER EFFECTS (.AEP)</span>
          </div>

          <h3 className="text-xl font-display font-bold text-[var(--fg)]/80 mb-2">
            {dict.oldWayTitle}
          </h3>
          <p className="text-[14px] text-[var(--fg-2)] mb-6 leading-[1.6] font-korean">
            {dict.oldWayDesc}
          </p>

          <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)] text-[14px] font-korean leading-[1.6] text-[var(--fg-2)]">
            {dict.oldWayPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2.5 py-2.5">
                <span className="text-[var(--fg-3)] shrink-0 mt-0.5">✕</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* NEW WAY: VIDEO-AS-CODE */}
        <div
          style={{
            boxShadow: `0 20px 54px -20px color-mix(in srgb, ${activeProject.themeColor} 14%, transparent)`,
          }}
          className="bg-[var(--surface-2)] border border-[var(--accent)] p-6 sm:p-8 relative"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="type-telemetry-tag text-[var(--accent-sec)] flex items-center gap-1.5">
              <Check size={13} className="text-[var(--accent-sec)]" />
              <span>THE FUTURE ARCHITECTURE</span>
            </span>
            <span className="type-telemetry-tag text-[var(--fg-2)] border border-[var(--line)] px-2 py-0.5">
              REMOTION 4.0 // 60FPS
            </span>
          </div>

          <h3 className="text-xl font-display font-bold text-[var(--fg)] mb-2">
            {dict.newWayTitle}
          </h3>
          <p className="text-[14px] text-[var(--fg-2)] mb-6 leading-[1.6] font-korean">
            {dict.newWayDesc}
          </p>

          <div className="grid grid-cols-2 border-t border-l border-[var(--line)] text-xs font-mono">
            <div className="border-r border-b border-[var(--line)] p-3.5">
              <span className="type-telemetry-tag text-[var(--accent-sec)] block mb-1">REVISION SPEED</span>
              <span className="text-[var(--fg)] text-base font-display font-bold">1 LINE OF CODE</span>
              <span className="text-[11px] text-[var(--fg-3)] block mt-0.5">Instant CI/CD re-render</span>
            </div>
            <div className="border-r border-b border-[var(--line)] p-3.5">
              <span className="type-telemetry-tag text-[var(--fg-3)] block mb-1">TIMELINE PRECISION</span>
              <span className="text-[var(--fg)] text-base font-display font-bold">1/60s (16.6ms)</span>
              <span className="text-[11px] text-[var(--fg-3)] block mt-0.5">Deterministic frames</span>
            </div>
            <div className="border-r border-b border-[var(--line)] p-3.5">
              <span className="type-telemetry-tag text-[var(--fg-3)] block mb-1">MULTI-TENANT REUSE</span>
              <span className="text-[var(--fg)] text-base font-display font-bold">JSON SCHEMA</span>
              <span className="text-[11px] text-[var(--fg-3)] block mt-0.5">Zod verified props</span>
            </div>
            <div className="border-r border-b border-[var(--line)] p-3.5">
              <span className="type-telemetry-tag text-[var(--accent)] block mb-1">RENDER INFRA</span>
              <span className="text-[var(--fg)] text-base font-display font-bold">CLOUD / DOCKER</span>
              <span className="text-[11px] text-[var(--fg-3)] block mt-0.5">Headless concurrency</span>
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {/* 2. DUAL-TRACK ARCHITECTURE INFOGRAPHIC TABS & CODE EXPLORER */}
      <div className="bg-[var(--surface)] border border-[var(--line)] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-8 border-b border-[var(--line)] pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <EditorialMixText
                as="h3"
                lang={editorialLang}
                className="text-2xl font-display font-bold text-[var(--fg)] tracking-tight"
                text="INTERACTIVE *pipeline* *runbook*"
              />
              {runbook?.sectionBadge && (
                <span className="type-telemetry-tag font-bold text-[var(--accent-sec)] px-2 py-0.5 bg-[var(--surface-2)] border border-[var(--accent-sec)]/40">
                  {runbook.sectionBadge}
                </span>
              )}
            </div>
            <p className="text-[14px] font-korean text-[var(--fg-2)] leading-[1.6] mt-1">
              Select any pipeline track to inspect the mathematical execution and Remotion logic.
            </p>
          </div>

          {/* Track Segmented Selector */}
          <div className="flex flex-wrap items-center border border-[var(--line)] bg-[var(--bg)]">
            <button
              type="button"
              onClick={() => setSelectedTrack('track1')}
              className={`px-4 py-2 font-mono text-xs flex items-center gap-2 transition-all cursor-pointer ${
                selectedTrack === 'track1'
                  ? 'bg-[var(--surface-2)] text-[var(--accent-sec)] font-bold border-r border-[var(--accent-sec)]/40'
                  : 'text-[var(--fg-3)] hover:text-[var(--fg)] border-r border-[var(--line)]'
              }`}
            >
              <Film size={14} />
              <span>TRACK A: VISUAL AI</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedTrack('track2')}
              className={`px-4 py-2 font-mono text-xs flex items-center gap-2 transition-all cursor-pointer ${
                selectedTrack === 'track2'
                  ? 'bg-[var(--surface-2)] text-[var(--accent-sec)] font-bold border-r border-[var(--accent-sec)]/40'
                  : 'text-[var(--fg-3)] hover:text-[var(--fg)] border-r border-[var(--line)]'
              }`}
            >
              <Cpu size={14} />
              <span>TRACK B: CODE ENGINE</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedTrack('track3')}
              className={`px-4 py-2 font-mono text-xs flex items-center gap-2 transition-all cursor-pointer ${
                selectedTrack === 'track3'
                  ? 'bg-[var(--surface-2)] text-[var(--accent-sec)] font-bold'
                  : 'text-[var(--fg-3)] hover:text-[var(--fg)]'
              }`}
            >
              <Volume2 size={14} />
              <span>TRACK C: SFX BUS</span>
            </button>
          </div>
        </div>

        {/* Selected Track Details & Code Inspector */}
        {hasCustomRunbook && runbook ? (
          <div className="space-y-8">
            <div className="bg-[var(--bg)] border border-[var(--line)] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="inline-block text-[10px] font-mono text-[var(--accent-sec)] px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--accent-sec)]/30 mb-2">
                  {dict.tracks[selectedTrack].badge}
                </div>
                <h4 className="text-xl font-display font-bold text-[var(--fg)] mb-1">
                  {dict.tracks[selectedTrack].title}
                </h4>
                <div className="text-xs font-mono text-[#10B981] mb-2">
                  ENGINE: {dict.tracks[selectedTrack].engine}
                </div>
                <p className="text-[14px] text-[var(--fg-2)] leading-[1.6] font-korean max-w-3xl">
                  {dict.tracks[selectedTrack].desc}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono text-[var(--fg-3)] shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[#10B981]" />
                  <span>Deterministic Execution</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[var(--accent-sec)]" />
                  <span>Zero Render Drift</span>
                </div>
              </div>
            </div>

            {/* Dynamic 2-Snippet Project Code Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {runbook.snippets.map((snippet) => {
                const isCopied = copiedSnippetId === snippet.id;
                return (
                  <div
                    key={snippet.id}
                    className="bg-[var(--bg)] border border-[var(--line)] p-4 font-mono text-xs shadow-2xl flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2 mb-2 text-[11px] text-[var(--fg-3)]">
                      <div className="flex items-center gap-2 min-w-0">
                        <Terminal size={14} className="text-[var(--accent-sec)] shrink-0" />
                        <span className="truncate text-[var(--fg-2)]">{snippet.filePath}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[#10B981] text-[10px]">
                          {LANGUAGE_BADGE_LABELS[snippet.language]}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopySnippet(snippet.id, snippet.code)}
                          aria-label={`Copy ${snippet.filePath}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent-sec)]/60 text-[10px] text-[var(--fg-2)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check size={12} className="text-[#10B981]" />
                              <span className="text-[#10B981]">COPIED</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>COPY</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-xs font-display font-semibold text-[var(--fg)] mb-2">
                      {snippet.title[currentLang]}
                    </div>

                    <pre className="text-[var(--fg-2)] overflow-x-auto text-[11px] leading-relaxed p-3 bg-[var(--surface)] border border-[var(--line)]/60 flex-1">
                      <code>{snippet.code}</code>
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-block text-[10px] font-mono text-[var(--accent-sec)] px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--accent-sec)]/30 mb-3">
                {dict.tracks[selectedTrack].badge}
              </div>
              <h4 className="text-2xl font-display font-bold text-[var(--fg)] mb-2">
                {dict.tracks[selectedTrack].title}
              </h4>
              <div className="text-xs font-mono text-[#10B981] mb-4">
                ENGINE: {dict.tracks[selectedTrack].engine}
              </div>
              <p className="text-[14px] text-[var(--fg-2)] leading-[1.6] mb-6 font-korean">
                {dict.tracks[selectedTrack].desc}
              </p>

              <div className="flex items-center gap-4 text-xs font-mono text-[var(--fg-3)]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[#10B981]" />
                  <span>Deterministic Execution</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[var(--accent-sec)]" />
                  <span>Zero Render Drift</span>
                </div>
              </div>
            </div>

            {/* Fallback Live Code Preview Frame (Crabit MasterCompositeScene.tsx) */}
            <div className="bg-[var(--bg)] border border-[var(--line)] p-4 font-mono text-xs shadow-2xl relative">
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-2 mb-3 text-[11px] text-[var(--fg-3)]">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-[var(--accent-sec)]" />
                  <span>src/scenes/MasterCompositeScene.tsx</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#10B981]">[ TYPESCRIPT // COMPILED ]</span>
                  <button
                    type="button"
                    onClick={() => handleCopySnippet(`fallback-${selectedTrack}`, codeSnippets[selectedTrack])}
                    aria-label="Copy src/scenes/MasterCompositeScene.tsx"
                    className="inline-flex items-center gap-1 px-2 py-0.5 border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent-sec)]/60 text-[10px] text-[var(--fg-2)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                  >
                    {copiedSnippetId === `fallback-${selectedTrack}` ? (
                      <>
                        <Check size={12} className="text-[#10B981]" />
                        <span className="text-[#10B981]">COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>COPY</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <pre className="text-[var(--fg-2)] overflow-x-auto text-[11px] leading-relaxed p-2 bg-[var(--surface)] border border-[var(--line)]/60">
                <code>{codeSnippets[selectedTrack]}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
