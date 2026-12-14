import React, { useState, useEffect } from 'react';
import { Film, Image as ImageIcon, Layers } from 'lucide-react';
import { ProjectComprehensive, SupportedLang } from '../../data/types';

interface BehindTheSeamsSectionProps {
  activeProject: ProjectComprehensive;
  currentLang: SupportedLang;
}

export const BehindTheSeamsSection: React.FC<BehindTheSeamsSectionProps> = ({
  activeProject,
  currentLang,
}) => {
  const groups = activeProject.behindTheSeams ?? [];
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);

  useEffect(() => {
    setActiveGroupIdx(0);
  }, [activeProject.id]);

  if (groups.length === 0) {
    return null;
  }

  const safeIdx = activeGroupIdx < groups.length ? activeGroupIdx : 0;
  const activeGroup = groups[safeIdx];
  const accent = activeProject.themeColor || '#00E5FF';

  return (
    <section
      id="behind-the-seams"
      className="py-16 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto brutalist-strict"
    >
      <div className="mb-8 border-b border-[#1F1F2E] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div
            className="inline-flex items-center gap-2 text-xs font-mono font-bold px-2.5 py-1 border mb-3"
            style={{
              color: accent,
              borderColor: `${accent}66`,
              backgroundColor: `${accent}14`,
            }}
          >
            <Layers size={13} />
            <span>BEHIND THE SEAMS // {activeProject.id.toUpperCase()}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-black text-white tracking-tight uppercase">
            {currentLang === 'kr'
              ? '프리프로덕션 & QA 아카이브'
              : currentLang === 'en'
              ? 'Preprod Passes, Motion & QA Archive'
              : 'Hậu Trường Tiền Kỳ 3D, Motion & QA'}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {groups.map((group, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={group.folder}
                type="button"
                onClick={() => setActiveGroupIdx(idx)}
                style={
                  isActive
                    ? {
                        borderColor: accent,
                        color: accent,
                        backgroundColor: `${accent}14`,
                      }
                    : undefined
                }
                className={`px-3 py-2 text-xs font-mono border transition-all cursor-pointer ${
                  isActive
                    ? 'font-bold'
                    : 'bg-[#0A0C14] border-[#1F1F2E] text-[#8A8FA3] hover:text-white'
                }`}
              >
                {group.title[currentLang]} ({group.items.length})
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeGroup.items.map((item) => {
          const isVideo = item.type === 'video' || item.src.toLowerCase().endsWith('.mp4');
          return (
            <div
              key={item.src}
              className="bg-[#0A0C14] border border-[#1F1F2E] overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-[#05050A] border-b border-[#1F1F2E] flex items-center justify-center overflow-hidden">
                {isVideo ? (
                  <video
                    src={item.src}
                    controls
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={item.label}
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              <div className="p-3 flex items-center justify-between gap-2 font-mono text-xs">
                <span className="text-white font-semibold truncate">{item.label}</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#8A8FA3] shrink-0">
                  {isVideo ? <Film size={11} /> : <ImageIcon size={11} />}
                  <span>{isVideo ? 'MP4' : 'PNG'}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
