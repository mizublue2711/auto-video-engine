import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { Language, ShowcaseDictionary } from '../../i18n/showcaseDict';
import { SHOWCASE_PROJECTS } from '../../data/projects';
import { ProjectComprehensive } from '../../data/types';
import {
  ProjectHoverDropdown,
  ProjectDropdownItem,
} from '../../sub_assemblies/motion/ProjectHoverDropdown';
import BrutalistLogo from './BrutalistLogo';
import { ObsidianGlassHudFrame } from '../ui-primitives';

interface NavbarProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  dict: ShowcaseDictionary['nav'];
  activeProjectId: string;
  onSelectProject: (project: ProjectComprehensive) => void;
  onScrollToContact?: () => void;
  onScrollToLobby?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onLanguageChange,
  activeProjectId,
  onSelectProject,
  onScrollToContact,
  onScrollToLobby,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const langLabels: Record<Language, { label: string; code: string }> = {
    en: { label: 'EN', code: 'EN' },
    kr: { label: '한국어', code: 'KR' },
    vi: { label: 'VI', code: 'VI' },
  };

  // Ordered showcase projects + external Avery item for ProjectHoverDropdown
  const dropdownItems: ProjectDropdownItem[] = useMemo(() => {
    const internalOrder = ['aniara', 'puffy', 'crabit-korea', 'chai-meritz-2611'];
    const orderedProjects = [...SHOWCASE_PROJECTS].sort((a, b) => {
      const idxA = internalOrder.indexOf(a.id);
      const idxB = internalOrder.indexOf(b.id);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

    const internalItems: ProjectDropdownItem[] = orderedProjects.map((project, index) => ({
      id: project.id,
      code: String(index + 1).padStart(2, '0'),
      title: project.title,
      subtitle: `${project.categoryBadge} • ${project.telemetry.fps} FPS`,
      aspectRatio: project.aspectRatio,
      href: `#${project.id}`,
      isExternal: false,
      directUrl:
        typeof window !== 'undefined'
          ? `${window.location.origin}/#${project.id}`
          : `/#${project.id}`,
      themeColor: project.themeColor,
    }));

    const externalItems: ProjectDropdownItem[] = [
      {
        id: 'avery',
        code: 'EXT',
        title: 'Avery — Full Campaign',
        subtitle: 'VIDEO • BANNERS • MARKETING STRATEGY',
        aspectRatio: '16:9',
        href: 'https://avery.artificialcraft.space/',
        directUrl: 'https://avery.artificialcraft.space/',
        isExternal: true,
        themeColor: '#5322FF',
      },
    ];

    return [...internalItems, ...externalItems];
  }, []);

  const handleDropdownSelect = (item: ProjectDropdownItem) => {
    if (item.isExternal) return;
    const found = SHOWCASE_PROJECTS.find((p) => p.id === item.id);
    if (found) {
      onSelectProject(found);
    }
  };

  const handleLogoClick = () => {
    if (onScrollToLobby) {
      onScrollToLobby();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContactClick = () => {
    if (onScrollToContact) {
      onScrollToContact();
      return;
    }
    const el = document.getElementById('contact-slot');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [langMenuOpen]);

  const projectsTriggerLabel =
    currentLang === 'vi' ? 'Dự án' : currentLang === 'kr' ? '프로젝트' : 'Projects';
  const contactLabel =
    currentLang === 'vi' ? 'LIÊN HỆ' : currentLang === 'kr' ? '컨택트' : 'CONTACT';

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[120] h-16 border-b border-white/[0.08] hud-sharp"
      style={{
        backgroundColor: 'rgba(7, 7, 8, 0.78)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <div className="h-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* 1. LEFT: COMPACT 1-2 LINE HORIZONTAL BRAND LOCKUP */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center gap-2 sm:gap-2.5 text-left cursor-pointer shrink-0 whitespace-nowrap"
        >
          <BrutalistLogo size={28} showText={false} />
          <div className="flex flex-col leading-none">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-display font-semibold text-[#F4F2EE] tracking-[0.04em] text-[12px] sm:text-[13px] uppercase">
                ARTIFICIAL CRAFT
              </span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 bg-[#5322FF] ac-rec-dot shrink-0"
              />
            </div>
            <span className="type-telemetry-tag text-[#F4F2EE]/45 mt-0.5 text-[10px] hidden sm:block">
              AUTO-VIDEO ENGINE
            </span>
          </div>
        </button>

        {/* 2. RIGHT: PROJECTS DROPDOWN | LANG SWITCHER | CONTACT SCROLL ACTION */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Projects Hover Dropdown */}
          <ProjectHoverDropdown
            items={dropdownItems}
            triggerLabel={projectsTriggerLabel}
            activeId={activeProjectId}
            onSelectProject={handleDropdownSelect}
            align="right"
            groups={{
              internal:
                currentLang === 'vi'
                  ? 'SUẤT CHIẾU // SHOWCASE'
                  : currentLang === 'kr'
                    ? '상영작 // SHOWCASE'
                    : 'SCREENINGS // SHOWCASE',
              external:
                currentLang === 'vi'
                  ? 'MẠNG LƯỚI // EXTERNAL'
                  : currentLang === 'kr'
                    ? '외부 링크 // EXTERNAL'
                    : 'EXTERNAL // ARCHIVE',
            }}
          />

          {/* Trilingual Switcher (EN / 한국어 / VI) */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              className="h-9 px-2 sm:px-2.5 bg-[#111114]/70 border border-white/[0.10] hover:border-[#5322FF] text-[#F4F2EE] type-telemetry-tag whitespace-nowrap shrink-0 flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer"
              title="Switch Language"
            >
              <span>{langLabels[currentLang].label}</span>
              <ChevronDown size={12} className="text-[#00E5FF]" />
            </button>

            {langMenuOpen && (
              <ObsidianGlassHudFrame
                bracketSize={7}
                bracketColor="rgba(83, 34, 255, 0.7)"
                className="absolute right-0 mt-1.5 w-28 py-1 z-50 bg-[#0B0B0D]/95"
              >
                {(['en', 'kr', 'vi'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      onLanguageChange(lang);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 type-telemetry-tag flex items-center justify-between transition-colors cursor-pointer ${
                      currentLang === lang
                        ? 'text-[#F4F2EE] bg-[#5322FF]/20'
                        : 'text-[#F4F2EE]/60 hover:text-[#F4F2EE] hover:bg-white/[0.05]'
                    }`}
                  >
                    <span>{langLabels[lang].label}</span>
                    {currentLang === lang && (
                      <span className="w-1.5 h-1.5 bg-[#5322FF] ac-rec-dot" />
                    )}
                  </button>
                ))}
              </ObsidianGlassHudFrame>
            )}
          </div>

          {/* Contact Scroll Action (never mutates #hash) */}
          <button
            type="button"
            onClick={handleContactClick}
            className="h-9 px-2.5 sm:px-3 bg-[#111114]/80 border border-white/[0.12] hover:border-[#5322FF] text-[#F4F2EE] type-telemetry-tag whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="w-1.5 h-1.5 bg-[#00E5FF] hidden sm:inline-block" />
            <span>{contactLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
