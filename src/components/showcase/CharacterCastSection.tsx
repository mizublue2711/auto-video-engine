import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}
import { Language } from '../../i18n/showcaseDict';
import { CharacterCastRig, ProjectComprehensive } from '../../data/types';
import { EditorialMixText } from '../../sub_assemblies/motion/EditorialMixText';
import {
  KeepsakeBannerItem,
  KeepsakeBannerSuite,
  KeepsakeBannerSuiteConfig,
} from '../props-3d/banner-keepsake-suite/index.js';
import '../props-3d/banner-keepsake-suite/style.css';

interface CharacterCastSectionProps {
  currentLang: Language;
  activeProject?: ProjectComprehensive;
  reducedMotion?: boolean;
}

type CastFilter = 'cast' | 'diagrams' | 'all';

function isDiagramRig(rig: CharacterCastRig): boolean {
  return (
    rig.fileName.toLowerCase().endsWith('.svg') ||
    rig.id === 'pipeline-arch' ||
    rig.id === 'camera-hud'
  );
}

const HERO_SHEET_RE = /turn_?around|expression|pose/i;

export function isSingleHeroThreeSheets(rigs: CharacterCastRig[]): boolean {
  return (
    rigs.length === 3 &&
    rigs.every((rig) => HERO_SHEET_RE.test(`${rig.id} ${rig.fileName}`))
  );
}

/**
 * Pure adapter mapping CharacterCastRig[] + Language into KeepsakeBannerSuiteConfig.
 */
export function buildCharacterKeepsakeConfig(
  container: HTMLElement,
  rigs: CharacterCastRig[],
  project: ProjectComprehensive,
  lang: Language
): KeepsakeBannerSuiteConfig {
  const count = rigs.length;
  const singleHeroSheets = isSingleHeroThreeSheets(rigs);
  const items: KeepsakeBannerItem[] = rigs.map((rig) => {
    const encodedUrl = encodeURI(rig.svgUrl);
    const spec = rig.specs[lang];
    return {
      id: rig.id,
      label: rig.name[lang],
      platform: rig.roleTag[lang],
      previewUrl: encodedUrl,
      aspectRatio: rig.ratio,
      fileName: rig.fileName,
      fileSize: rig.fileSize,
      viewBox: rig.viewBox || '0 0 1000 1000',
      downloadUrl: encodedUrl,
      downloadName: rig.fileName,
      rigSpecs: {
        structure: spec.structure,
        metrics: spec.metrics,
        ratioBreakdown: spec.ratioBreakdown,
        groundContact: spec.groundContact,
      },
    };
  });

  const keepsakeLocaleByLang: Record<Language, Record<string, string>> = {
    en: {
      folder_title: singleHeroSheets
        ? '1 Hero · 3 Canonical Rig Sheets'
        : `${count}-Entity Canonical Cast Archive`,
      folder_hint_open: singleHeroSheets
        ? '[ CLICK TO EXPAND 3 RIG SHEETS ]'
        : `[ CLICK TO EXPAND ${count} RIGS ]`,
      folder_hint_close: '[ COLLAPSE ARCHIVE ]',
      flip_hint: 'HOVER OR TAP ANY CARD FOR RIGGING SPECS',
      items_count_suffix: singleHeroSheets ? 'RIG SHEETS' : 'RIGS',
      footer_verified: 'RIG LOCKED',
      cover_footer_left: `${project.client.toUpperCase()} // CANONICAL CAST`,
      cover_footer_right: '100% VECTOR / PLATE READY',
      btn_download_svg: 'DOWNLOAD SVG',
      btn_download_plate: 'DOWNLOAD PLATE',
      label_structure: 'STRUCTURE & COSTUME',
      label_metrics: 'CANONICAL METRICS',
      label_ratio_breakdown: 'RATIO BREAKDOWN',
      label_ground_contact: 'GROUND CONTACT',
    },
    kr: {
      folder_title: singleHeroSheets
        ? '1인 캐릭터 · 3종 리그 시트'
        : `${count}종 캐릭터 리그 아카이브`,
      folder_hint_open: singleHeroSheets
        ? '[ 클릭하여 3종 시트 펼치기 ]'
        : `[ 클릭하여 ${count}종 리그 펼치기 ]`,
      folder_hint_close: '[ 아카이브 접기 ]',
      flip_hint: '카드에 마우스를 올리거나 탭하여 리그 규격 확인',
      items_count_suffix: singleHeroSheets ? '종 시트' : '종 리그',
      footer_verified: '규격 락 완료',
      cover_footer_left: `${project.client.toUpperCase()} // CANONICAL CAST`,
      cover_footer_right: '100% VECTOR / PLATE READY',
      btn_download_svg: 'DOWNLOAD SVG',
      btn_download_plate: 'DOWNLOAD PLATE',
      label_structure: '구조 & 의상 DNA',
      label_metrics: '표준 규격 & 스테이징',
      label_ratio_breakdown: '신체 비율 분해',
      label_ground_contact: '지면 접지 피벗',
    },
    vi: {
      folder_title: singleHeroSheets
        ? '1 Nhân Vật · 3 Bảng Rig Chuẩn'
        : `Hồ Sơ ${count} Nhân Vật & Rigging`,
      folder_hint_open: singleHeroSheets
        ? '[ NHẤN ĐỂ MỞ 3 BẢNG RIG ]'
        : `[ NHẤN ĐỂ MỞ ${count} NHÂN VẬT ]`,
      folder_hint_close: '[ THU GỌN HỒ SƠ ]',
      flip_hint: 'RÊ CHUỘT HOẶC CHẠM THẺ ĐỂ XEM THÔNG SỐ RIG',
      items_count_suffix: singleHeroSheets ? 'BẢNG RIG' : 'NHÂN VẬT',
      footer_verified: 'ĐÃ KHÓA RIG',
      cover_footer_left: `${project.client.toUpperCase()} // CANONICAL CAST`,
      cover_footer_right: '100% VECTOR / PLATE READY',
      btn_download_svg: 'DOWNLOAD SVG',
      btn_download_plate: 'DOWNLOAD PLATE',
      label_structure: 'CẤU TRÚC & TRANG PHỤC',
      label_metrics: 'THÔNG SỐ CHUẨN',
      label_ratio_breakdown: 'PHÂN TÁCH TỶ LỆ',
      label_ground_contact: 'ĐIỂM TIẾP ĐẤT',
    },
  };

  return {
    containerSelector: container,
    tabLabel: `CAST ARCHIVE // ${project.id.toUpperCase()}`,
    lang: lang === 'kr' ? 'ko' : lang,
    locale: {
      keepsake: keepsakeLocaleByLang[lang],
    },
    items,
  };
}

export const CharacterCastSection: React.FC<CharacterCastSectionProps> = ({
  currentLang,
  activeProject,
  reducedMotion = false,
}) => {
  const folderContainerRef = useRef<HTMLDivElement | null>(null);
  const suiteRef = useRef<KeepsakeBannerSuite | null>(null);
  const manualOverrideRef = useRef<'open' | 'closed' | null>(null);
  const isAutoExpandedRef = useRef<boolean>(false);
  const hasUserScrolledRef = useRef<boolean>(false);
  const isCenterIntersectingRef = useRef<boolean>(false);
  const [castFilter, setCastFilter] = useState<CastFilter>('cast');
  const rigs = activeProject?.characterCastRigs ?? [];

  const { castRigs, diagramRigs, showCategoryFilter, visibleRigs } = useMemo(() => {
    const cast: CharacterCastRig[] = [];
    const diagrams: CharacterCastRig[] = [];
    for (const rig of rigs) {
      if (isDiagramRig(rig)) {
        diagrams.push(rig);
      } else {
        cast.push(rig);
      }
    }
    const showFilter = rigs.length > 4 && cast.length > 0 && diagrams.length > 0;
    const filtered = !showFilter
      ? rigs
      : castFilter === 'cast'
        ? cast
        : castFilter === 'diagrams'
          ? diagrams
          : rigs;
    return {
      castRigs: cast,
      diagramRigs: diagrams,
      showCategoryFilter: showFilter,
      visibleRigs: filtered,
    };
  }, [rigs, castFilter]);

  useEffect(() => {
    setCastFilter('cast');
    manualOverrideRef.current = null;
    isAutoExpandedRef.current = false;
  }, [activeProject?.id]);

  useEffect(() => {
    const container = folderContainerRef.current;
    if (!container || !activeProject || visibleRigs.length === 0) {
      return;
    }

    manualOverrideRef.current = null;
    isAutoExpandedRef.current = false;
    const config = buildCharacterKeepsakeConfig(container, visibleRigs, activeProject, currentLang);
    const suite = new KeepsakeBannerSuite(config);
    suiteRef.current = suite;

    const coverEl = container.querySelector('.keepsake-folder-cover');
    const handleCoverClick = () => {
      // KeepsakeBannerSuite toggles synchronously on click; defer check 1 tick
      window.setTimeout(() => {
        const rootEl = container.querySelector('.keepsake-folder');
        const isNowExpanded = rootEl?.classList.contains('is-expanded') ?? false;
        manualOverrideRef.current = isNowExpanded ? 'open' : 'closed';
        isAutoExpandedRef.current = false;
      }, 0);
    };
    coverEl?.addEventListener('click', handleCoverClick);

    return () => {
      coverEl?.removeEventListener('click', handleCoverClick);
      suiteRef.current = null;
      if (typeof suite.destroy === 'function') {
        suite.destroy();
      }
      container.innerHTML = '';
    };
  }, [activeProject?.id, currentLang, visibleRigs]);

  // Center-viewport unseal & full-exit refold
  useEffect(() => {
    if (reducedMotion || visibleRigs.length === 0) {
      return;
    }

    const container = folderContainerRef.current;
    if (!container) return;

    let rafId: number | null = null;

    const tryAutoExpand = () => {
      const suite = suiteRef.current;
      if (
        !suite ||
        !hasUserScrolledRef.current ||
        manualOverrideRef.current !== null ||
        isAutoExpandedRef.current
      ) {
        return;
      }
      suite.expand();
      isAutoExpandedRef.current = true;
    };

    const evaluateViewportState = () => {
      rafId = null;
      const suite = suiteRef.current;
      if (!container || !suite) return;

      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;

      // Reset manual cover-click lock & refold only when folder leaves viewport completely
      if (rect.top > vh || rect.bottom < 0) {
        manualOverrideRef.current = null;
        if (isAutoExpandedRef.current) {
          suite.collapse();
          isAutoExpandedRef.current = false;
        }
        return;
      }

      if (typeof IntersectionObserver === 'undefined') {
        if (rect.top <= vh * 0.42 && rect.bottom >= vh * 0.35) {
          tryAutoExpand();
        }
      } else if (isCenterIntersectingRef.current) {
        tryAutoExpand();
      }
    };

    const scheduleCheck = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(evaluateViewportState);
      }
    };

    const handleUserGestureScroll = () => {
      hasUserScrolledRef.current = true;
      scheduleCheck();
    };

    const handleWindowScroll = () => {
      if (window.scrollY > 0) {
        hasUserScrolledRef.current = true;
      }
      scheduleCheck();
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isCenterIntersectingRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            tryAutoExpand();
          }
        },
        {
          root: null,
          rootMargin: '-18% 0px -18% 0px',
          threshold: 0.65,
        }
      );
      observer.observe(container);
    }

    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    window.addEventListener('wheel', handleUserGestureScroll, { passive: true });
    window.addEventListener('touchmove', handleUserGestureScroll, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      observer?.disconnect();
      isCenterIntersectingRef.current = false;
      window.removeEventListener('scroll', handleWindowScroll);
      window.removeEventListener('wheel', handleUserGestureScroll);
      window.removeEventListener('touchmove', handleUserGestureScroll);
      window.removeEventListener('resize', scheduleCheck);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion, visibleRigs.length, activeProject?.id, currentLang]);

  // Refresh GSAP ScrollTrigger whenever the keepsake folder height changes
  useEffect(() => {
    const container = folderContainerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      return;
    }

    let rafId: number | null = null;
    let timerId: number | null = null;

    const scheduleRefresh = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      timerId = window.setTimeout(() => {
        timerId = null;
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
        }
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          ScrollTrigger.refresh();
        });
      }, 80);
    };

    const observer = new ResizeObserver(scheduleRefresh);
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [activeProject?.id, visibleRigs.length]);

  if (!activeProject || rigs.length === 0) {
    return null;
  }

  const singleHeroSheets = isSingleHeroThreeSheets(rigs);

  const themeVars = {
    '--cap-folder-bg': 'var(--bg)',
    '--cap-card-bg': 'var(--surface-2)',
    '--cap-card-border': 'var(--line)',
    '--cap-accent-cyan': 'var(--accent-sec)',
    '--cap-accent-volt': 'var(--accent)',
  } as React.CSSProperties;

  return (
    <section
      id="character-cast"
      style={themeVars}
      className="py-24 layout-shell border-t border-[var(--line)]"
    >
      {/* SECTION HEADER */}
      <div className="mb-12 text-center md:text-left border-b border-[var(--line)] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 type-telemetry-tag text-[var(--fg-2)] px-2.5 py-1 border border-[var(--line)] bg-[var(--surface-2)] mb-3">
            <Sparkles size={13} className="text-[var(--accent)]" />
            <span>03 // CHARACTER CAST RIGS — {activeProject.id.toUpperCase()}</span>
          </div>
          <h2 className="type-section-display text-[var(--fg)] uppercase">
            <EditorialMixText
              lang={currentLang === 'kr' ? 'ko' : currentLang}
              text={
                singleHeroSheets
                  ? currentLang === 'kr'
                    ? '1인 캐릭터 · 3종 *리그 시트*'
                    : currentLang === 'en'
                    ? '1 HERO · 3 *rig sheets*'
                    : '1 NHÂN VẬT · 3 *bảng rig*'
                  : currentLang === 'kr'
                  ? `${rigs.length}종 메인 *캐릭터 리그* & 비율 명세`
                  : currentLang === 'en'
                  ? `${rigs.length}-ENTITY canonical *cast & rigging*`
                  : `HỆ THỐNG ${rigs.length} nhân vật & *thông số rigging*`
              }
            />
          </h2>
          <p className="type-body-readable mt-2 max-w-3xl">
            {activeProject.tagline[currentLang]}
          </p>
        </div>
        <div className="type-telemetry-tag text-[var(--fg-3)]">
          {singleHeroSheets
            ? '[ 1 HERO · 3 RIG SHEETS LOCKED ]'
            : `[ ${rigs.length} CANONICAL RIGS LOCKED ]`}
        </div>
      </div>

      {/* CATEGORY FILTER PILLS (ONLY FOR LARGE MIXED CASTS) */}
      {showCategoryFilter && (
        <div
          className="mb-8 flex flex-wrap items-center justify-center md:justify-start gap-2 font-mono text-xs"
          role="tablist"
          aria-label="Character cast category filter"
        >
          {(
            [
              {
                key: 'cast' as const,
                label:
                  currentLang === 'kr'
                    ? `캐릭터 (${castRigs.length})`
                    : currentLang === 'vi'
                      ? `Nhân Vật (${castRigs.length})`
                      : `Cast (${castRigs.length})`,
              },
              {
                key: 'diagrams' as const,
                label:
                  currentLang === 'kr'
                    ? `다이어그램 (${diagramRigs.length})`
                    : currentLang === 'vi'
                      ? `Sơ Đồ (${diagramRigs.length})`
                      : `Diagrams (${diagramRigs.length})`,
              },
              {
                key: 'all' as const,
                label:
                  currentLang === 'kr'
                    ? `전체 (${rigs.length})`
                    : currentLang === 'vi'
                      ? `Tất Cả (${rigs.length})`
                      : `All (${rigs.length})`,
              },
            ] as const
          ).map((tab) => {
            const isActive = castFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setCastFilter(tab.key)}
                className={`px-3.5 py-1.5 border type-telemetry-tag transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--fg)]'
                    : 'bg-[var(--surface-2)] border-[var(--line)] text-[var(--fg-3)] hover:text-[var(--fg)] hover:border-[var(--line-3)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* SINGLE-STAGE INTERACTIVE KEEPSAKE FOLDER */}
      <div
        ref={folderContainerRef}
        className="keepsake-container"
        aria-label={`${activeProject.title} Character Cast Keepsake Folder`}
      />
    </section>
  );
};
