import React, { useState } from 'react';
import { FileText, Download, Film, AlertTriangle, X, Mail, Sparkles, Gem, HardDriveDownload } from 'lucide-react';
import { ShowcaseDictionary } from '../../i18n/showcaseDict';
import { ProjectComprehensive, SupportedLang } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';

interface DeliverablesHubProps {
  dict: ShowcaseDictionary['deliverables'];
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
  onOpenStoryboard: () => void;
  onOpenTechSpecs?: () => void;
}

export const DeliverablesHub: React.FC<DeliverablesHubProps> = ({
  dict,
  activeProject,
  currentLang,
  onOpenStoryboard,
  onOpenTechSpecs,
}) => {
  const [showManualModal, setShowManualModal] = useState(false);
  const editorialLang = currentLang === 'kr' ? 'ko' : currentLang;
  const isChaiProject = activeProject.id === 'chai-meritz-2611';
  const isCrabitProject = activeProject.id === 'crabit-korea';
  const hasStoryboard = Boolean(activeProject.productionBlueprint?.scenes?.length);
  const clientLabel = activeProject.client.split('//')[0].trim();
  const isR2Master = activeProject.downloads.mp4Master.startsWith('http');

  const aeModalCopy = {
    tag: isChaiProject ? 'CHAI × MERITZ // MANUAL WORKFLOW ALERT' : dict.modal.tag,
    headline: activeProject.downloads.aeTrapConfig.title[currentLang],
    body: activeProject.downloads.aeTrapConfig.bodyText[currentLang],
    bodyHighlight: isChaiProject
      ? currentLang === 'kr'
        ? 'After Effects 수작업으로는 한국어 자막 키프레임과 오디오 싱크에만 수주가 소요됩니다.'
        : currentLang === 'en'
        ? 'Manual After Effects rebuilding would cost weeks of tedious keyframe & audio syncing.'
        : 'Dựng lại thủ công trên After Effects sẽ tiêu tốn hàng tuần căn keyframe phụ đề và âm thanh.'
      : dict.modal.bodyHighlight,
    btnHire: dict.modal.btnHire,
    orDivider: dict.modal.orDivider,
    btnAutomate: dict.modal.btnAutomate,
    mailto: activeProject.downloads.aeTrapConfig.hireUrl,
  };

  return (
    <div id="deliverables" className="py-12 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto text-center brutalist-strict">
      {/* SECTION HEADER */}
      <div className="mb-10 text-center max-w-3xl mx-auto border-b border-[var(--line)] pb-6">
        <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--fg-2)] px-2.5 py-1 bg-[var(--surface-2)] border border-[var(--line)] mb-3">
          <span className="w-1.5 h-1.5 bg-[var(--accent)] ac-rec-dot" />
          <span>{dict.sectionTag}</span>
        </div>
        <EditorialMixText
          as="h2"
          lang={editorialLang}
          className="type-section-display text-[var(--fg)] uppercase"
          text={dict.sectionTitle}
        />
        <p className="text-sm md:text-base text-[var(--fg-2)] mt-2 font-korean leading-[1.6]">
          {dict.sectionDesc}
        </p>
      </div>

      {/* GRID NÚT BÀN GIAO (90% MONOCHROME 1PX HAIRLINES) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
        {/* Nút 1: Storyboard Showcase */}
        <div className="p-6 bg-[var(--surface-2)]/80 border border-[var(--line)] hover:border-[var(--accent-sec)] transition-colors flex flex-col justify-between group relative">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="type-telemetry-tag text-[var(--fg-3)]">[ 01 // SPEC ]</span>
              <FileText size={18} strokeWidth={1.5} className="text-[var(--fg-3)] group-hover:text-[var(--accent-sec)] transition-colors" />
            </div>
            <h3 className="text-lg font-display font-bold text-[var(--fg)] mb-2">
              {dict.storyboard.title}
            </h3>
            <p className="text-[14px] text-[var(--fg-2)] font-korean leading-[1.6] mb-6">
              {dict.storyboard.desc}
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
            {hasStoryboard && (
              <button
                type="button"
                onClick={onOpenStoryboard}
                className="px-3 py-1.5 bg-[var(--bg)] border border-[var(--line)] text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent-sec)] type-telemetry-tag transition-colors cursor-pointer"
              >
                {dict.storyboard.action} ↗
              </button>
            )}
            {activeProject.downloads.storyboardPdf && (
              <a
                href={activeProject.downloads.storyboardPdf}
                download
                className="px-2.5 py-1.5 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--accent-sec)] text-[var(--accent-sec)] transition-colors flex items-center gap-1 type-telemetry-tag"
                title="Download Master Blueprint PDF"
              >
                <Download size={13} />
                <span>{isChaiProject ? '5-CUT PDF' : 'PDF'}</span>
              </a>
            )}
          </div>
        </div>

        {/* Nút 2: SVG Assets / Handover Bundle Zip */}
        {activeProject.downloads.assetsZip && (
          <a
            href={activeProject.downloads.assetsZip}
            download
            className="p-6 bg-[var(--surface-2)]/80 border border-[var(--line)] hover:border-[var(--accent-sec)] transition-colors flex flex-col justify-between group relative"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="type-telemetry-tag text-[var(--fg-3)]">
                  {isChaiProject ? '[ 02 // REMOTION ]' : isCrabitProject ? '[ 02 // VECTOR ]' : '[ 02 // BUNDLE ]'}
                </span>
                <Gem size={18} strokeWidth={1.5} className="text-[var(--fg-3)] group-hover:text-[var(--accent-sec)] transition-colors" />
              </div>
              <h3 className="text-lg font-display font-bold text-[var(--fg)] mb-2">
                {isChaiProject
                  ? 'Remotion Components & Brand Assets (.ZIP)'
                  : isCrabitProject
                  ? dict.svgAssets.title
                  : `${clientLabel} Handover Bundle (.ZIP)`}
              </h3>
              <p className="text-[14px] text-[var(--fg-2)] font-korean leading-[1.6] mb-6">
                {isChaiProject
                  ? 'ChaiTopBanner, ChaiDynamicSubtitle, ChaiMeritzEndingCard, ChaiSquareDramaScene & Meritz brand logos.'
                  : isCrabitProject
                  ? dict.svgAssets.desc
                  : `Full handover bundle: ${activeProject.characterCastRigs?.length ?? 0} character/entity rigs, ${activeProject.productionBlueprint?.scenes?.length ?? 0} storyboard plates & production spec.`}
              </p>
            </div>

            <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between type-telemetry-tag text-[var(--accent-sec)]">
              <span>{isCrabitProject ? dict.svgAssets.action : 'DOWNLOAD BUNDLE ZIP'}</span>
              <Download size={14} />
            </div>
          </a>
        )}

        {/* Nút 3: MP4 Master Commercial (Primary Focal Card with Subtle Project Ambient Shadow) */}
        <div
          style={{
            boxShadow: `0 20px 54px -20px color-mix(in srgb, ${activeProject.themeColor} 14%, transparent)`,
          }}
          className="p-6 bg-[var(--surface-2)] border border-[var(--accent)] transition-colors flex flex-col justify-between group relative"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="type-telemetry-tag text-[var(--accent-sec)]">[ 03 // MASTER ]</span>
              <Film size={18} strokeWidth={1.5} className="text-[var(--accent-sec)]" />
            </div>
            <h3 className="text-lg font-display font-bold text-[var(--fg)] mb-2">
              {dict.masterVideo.title}
            </h3>
            <p className="text-[14px] text-[var(--fg-2)] font-korean leading-[1.6] mb-6">
              {isCrabitProject
                ? dict.masterVideo.desc
                : `${activeProject.telemetry.resolution} • ${activeProject.telemetry.audioSpec}`}
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2 type-telemetry-tag text-[var(--fg)]">
            <a
              href={activeProject.downloads.mp4Master}
              target={activeProject.downloads.mp4Master.startsWith('http') ? '_blank' : undefined}
              rel={activeProject.downloads.mp4Master.startsWith('http') ? 'noopener noreferrer' : undefined}
              download
              className="flex items-center gap-1.5 hover:text-[var(--accent-sec)] transition-colors"
            >
              <span>
                {isCrabitProject
                  ? dict.masterVideo.action
                  : isChaiProject
                  ? '9:16 VERTICAL'
                  : `${activeProject.aspectRatio} MASTER${isR2Master ? ' (R2 CDN)' : ''}`}
              </span>
              <Download size={14} className="text-[var(--accent-sec)]" />
            </a>
            {activeProject.downloads.mp4Square && (
              <a
                href={activeProject.downloads.mp4Square}
                target={activeProject.downloads.mp4Square.startsWith('http') ? '_blank' : undefined}
                rel={activeProject.downloads.mp4Square.startsWith('http') ? 'noopener noreferrer' : undefined}
                download
                className="px-2 py-0.5 bg-[var(--bg)] border border-[var(--line)] text-[var(--accent-sec)] hover:border-[var(--accent-sec)] text-[10px] transition-colors"
              >
                ⬇ 1:1 SQUARE
              </a>
            )}
          </div>
        </div>

        {/* Nút 4: After Effects (.AEP) - TRIGGER POPUP */}
        <button
          type="button"
          onClick={() => setShowManualModal(true)}
          className="p-6 bg-[var(--surface-2)]/80 border border-[var(--line)] hover:border-[var(--accent)] transition-colors flex flex-col justify-between group cursor-pointer text-left relative"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="type-telemetry-tag text-[var(--fg-3)]">
                {dict.afterEffects.warningTag}
              </span>
              <AlertTriangle size={18} strokeWidth={1.5} className="text-[var(--fg-3)] group-hover:text-[var(--accent)] transition-colors" />
            </div>
            <h3 className="text-lg font-display font-bold text-[var(--fg)] mb-2">
              {dict.afterEffects.title}
            </h3>
            <p className="text-[14px] text-[var(--fg-2)] font-korean leading-[1.6] mb-6">
              {dict.afterEffects.desc}
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between type-telemetry-tag text-[var(--fg-2)] group-hover:text-[var(--accent-sec)] transition-colors">
            <span>{dict.afterEffects.action}</span>
            <span>↗</span>
          </div>
        </button>
      </div>

      {/* POPUP MODAL: "THE MANUAL TRAP" (CÚ TWIST CHIẾN LƯỢC) */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 brutalist-strict">
          <div className="bg-[var(--surface)] border-2 border-[var(--accent-sec)] p-6 sm:p-10 max-w-lg w-full text-center relative shadow-cyan-glow animate-in fade-in zoom-in duration-150">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowManualModal(false)}
              className="absolute top-4 right-4 p-1.5 bg-[var(--surface-2)] border border-[var(--line)] hover:border-[var(--accent-sec)] text-[var(--fg-3)] hover:text-[var(--fg)] transition-all cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Warning Icon Banner */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--surface-2)] border border-[var(--accent-sec)]/40 text-[var(--accent-sec)] font-mono text-[10px] font-bold uppercase mb-4">
              <span className="w-1.5 h-1.5 bg-amber-400 animate-ping" />
              <span>{aeModalCopy.tag}</span>
            </div>

            <div className="text-4xl my-3">⏳ ➔ ⚡</div>

            <h3 className="text-2xl font-display font-bold text-[var(--fg)] mb-3 tracking-tight uppercase">
              {aeModalCopy.headline}
            </h3>

            <p className="text-[var(--fg-2)] text-[15px] leading-[1.6] mb-2 font-korean">
              {aeModalCopy.body}
            </p>

            <div className="bg-[var(--bg)] border border-[var(--accent-sec)]/40 p-3 my-5 text-[14px] font-korean leading-[1.6] text-[var(--fg)] font-medium">
              {aeModalCopy.bodyHighlight}
            </div>

            {/* ACTION CTA BOX */}
            <div className="space-y-3">
              <a
                href={aeModalCopy.mailto}
                className="w-full py-3 px-6 bg-[var(--accent)] hover:bg-[var(--accent-sec)] text-[var(--fg)] hover:text-[var(--bg)] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Mail size={16} />
                <span>{aeModalCopy.btnHire}</span>
              </a>

              <div className="text-[10px] font-mono text-[var(--fg-3)] uppercase py-1">
                ── {aeModalCopy.orDivider} ──
              </div>

              {onOpenTechSpecs ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowManualModal(false);
                    onOpenTechSpecs();
                  }}
                  className="w-full py-3 px-6 bg-[var(--surface-2)] border border-[var(--accent-sec)]/60 hover:bg-[var(--accent-sec)]/20 text-[var(--accent-sec)] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Sparkles size={16} />
                  <span>{aeModalCopy.btnAutomate}</span>
                </button>
              ) : (
                <a
                  href="#pipeline"
                  onClick={() => setShowManualModal(false)}
                  className="w-full py-3 px-6 bg-[var(--surface-2)] border border-[var(--accent-sec)]/60 hover:bg-[var(--accent-sec)]/20 text-[var(--accent-sec)] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Sparkles size={16} />
                  <span>{aeModalCopy.btnAutomate}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
