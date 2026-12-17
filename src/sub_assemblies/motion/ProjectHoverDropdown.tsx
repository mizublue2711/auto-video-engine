import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface ProjectDropdownItem {
  id: string;
  code: string;           // VD: "01", "02", "EXT"
  title: string;
  subtitle?: string;
  aspectRatio?: string;   // VD: "16:9", "9:16", "1:1"
  href: string;           // "#slug" hoặc "https://..."
  isExternal?: boolean;   // true -> mở tab mới
  directUrl?: string;     // URL đầy đủ để Copy Direct Link (fallback về href)
  themeColor?: string;
}

export interface ProjectDropdownGroupLabels {
  internal?: string;
  external?: string;
}

export interface ProjectHoverDropdownProps {
  items: ProjectDropdownItem[];
  triggerLabel?: string;  // Mặc định: "Projects"
  activeId?: string;
  onSelectProject?: (item: ProjectDropdownItem) => void;
  onCopyLink?: (url: string, item: ProjectDropdownItem) => void;
  align?: 'left' | 'right';
  groups?: ProjectDropdownGroupLabels;
  className?: string;
  style?: React.CSSProperties;
}

const CLOSE_DELAY_MS = 140;
const COPIED_RESET_MS = 1800;

export const DEFAULT_PROJECT_ITEMS: ProjectDropdownItem[] = [
  {
    id: 'project-01',
    code: '01',
    title: 'Kinetic Spatial Grid',
    subtitle: 'Interactive viewport choreography & monochrome editorial layout',
    aspectRatio: '16:9',
    href: '#kinetic-spatial-grid',
    isExternal: false,
    themeColor: '#e4e4e7',
  },
  {
    id: 'project-02',
    code: '02',
    title: 'Vertical Motion Index',
    subtitle: 'Portrait-first kinetic typography and frame-locked sequences',
    aspectRatio: '9:16',
    href: '#vertical-motion-index',
    isExternal: false,
    themeColor: '#a1a1aa',
  },
  {
    id: 'project-03',
    code: '03',
    title: 'Volumetric Surface Study',
    subtitle: 'Real-time shader composition and lighting calibration notes',
    aspectRatio: '1:1',
    href: '#volumetric-surface-study',
    isExternal: false,
    themeColor: '#d4d4d8',
  },
  {
    id: 'project-04',
    code: '04',
    title: 'Acoustic Grid Archive',
    subtitle: 'Modular audio-reactive interface and hairline telemetry',
    aspectRatio: '16:9',
    href: '#acoustic-grid-archive',
    isExternal: false,
    themeColor: '#71717a',
  },
  {
    id: 'project-ext-01',
    code: 'EXT',
    title: 'External Archive Mirror',
    subtitle: 'Standalone technical showcase hosted on secondary node',
    aspectRatio: '16:9',
    href: 'https://example.org/archive',
    directUrl: 'https://example.org/archive',
    isExternal: true,
  },
];

const SCOPED_STYLES = `
.cap-phd-root {
  position: relative;
  display: inline-flex;
  align-items: center;
  font-family: var(--cap-font-sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  color: var(--cap-text-primary, #f4f4f6);
  -webkit-font-smoothing: antialiased;
}

.cap-phd-trigger {
  appearance: none;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 0px;
  color: inherit;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.04em;
  line-height: 1;
  padding: 8px 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: color 160ms ease, background-color 160ms ease, border-color 160ms ease;
}

.cap-phd-trigger:hover,
.cap-phd-trigger[aria-expanded="true"] {
  background: var(--cap-surface-hover, rgba(255, 255, 255, 0.06));
  border-color: var(--cap-border-hairline, rgba(255, 255, 255, 0.14));
}

.cap-phd-trigger:focus-visible {
  outline: 1px solid var(--cap-accent, #ffffff);
  outline-offset: 2px;
}

.cap-phd-caret {
  display: inline-block;
  font-size: 11px;
  opacity: 0.72;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease;
  transform-origin: center;
}

.cap-phd-trigger[aria-expanded="true"] .cap-phd-caret {
  transform: rotate(180deg);
  opacity: 1;
}

.cap-phd-bridge {
  position: absolute;
  top: 100%;
  padding-top: 8px;
  z-index: 60;
  pointer-events: none;
  opacity: 0;
  transform: translateY(-4px);
  visibility: hidden;
  transition:
    opacity 160ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    visibility 160ms linear;
}

.cap-phd-bridge[data-align="left"] {
  left: 0;
}

.cap-phd-bridge[data-align="right"] {
  right: 0;
}

.cap-phd-bridge[data-open="true"] {
  pointer-events: auto;
  opacity: 1;
  transform: translateY(0);
  visibility: visible;
}

.cap-phd-panel {
  width: min(500px, calc(100vw - 24px));
  max-height: min(76vh, 560px);
  overflow-y: auto;
  background: var(--cap-bg-glass, rgba(10, 10, 14, 0.88));
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--cap-border-hairline, rgba(255, 255, 255, 0.14));
  border-radius: 0px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.45);
}

.cap-phd-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  font-family: var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--cap-text-muted, rgba(244, 244, 246, 0.42));
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid var(--cap-border-hairline, rgba(255, 255, 255, 0.14));
}

.cap-phd-group + .cap-phd-group .cap-phd-group-header {
  border-top: 1px solid var(--cap-border-hairline, rgba(255, 255, 255, 0.14));
}

.cap-phd-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cap-phd-row {
  position: relative;
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid var(--cap-border-hairline, rgba(255, 255, 255, 0.14));
  transition: background-color 140ms ease;
}

.cap-phd-group:last-child .cap-phd-row:last-child {
  border-bottom: none;
}

.cap-phd-row:hover {
  background: var(--cap-surface-hover, rgba(255, 255, 255, 0.05));
}

.cap-phd-row[data-active="true"] {
  background: var(--cap-surface-active, rgba(255, 255, 255, 0.08));
}

.cap-phd-accent-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--cap-row-accent, transparent);
  opacity: 0;
  transition: opacity 140ms ease;
  pointer-events: none;
}

.cap-phd-row:hover .cap-phd-accent-bar,
.cap-phd-row[data-active="true"] .cap-phd-accent-bar {
  opacity: 1;
}

.cap-phd-link {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 12px 12px 14px;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}

.cap-phd-link:focus-visible {
  outline: 1px solid var(--cap-accent, #ffffff);
  outline-offset: -1px;
}

.cap-phd-code {
  flex: 0 0 auto;
  min-width: 34px;
  font-family: var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: var(--cap-text-secondary, rgba(244, 244, 246, 0.58));
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.cap-phd-row[data-active="true"] .cap-phd-code,
.cap-phd-row:hover .cap-phd-code {
  color: var(--cap-text-primary, #f4f4f6);
}

.cap-phd-content {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.cap-phd-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.cap-phd-title {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.25;
  color: var(--cap-text-primary, #f4f4f6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cap-phd-ext-arrow {
  flex: 0 0 auto;
  font-family: var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 11px;
  line-height: 1;
  color: var(--cap-text-secondary, rgba(244, 244, 246, 0.65));
  transition: transform 150ms ease, color 150ms ease;
}

.cap-phd-row:hover .cap-phd-ext-arrow {
  transform: translate(2px, -2px);
  color: var(--cap-text-primary, #f4f4f6);
}

.cap-phd-subtitle {
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--cap-text-secondary, rgba(244, 244, 246, 0.56));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cap-phd-badge {
  flex: 0 0 auto;
  font-family: var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 10px;
  letter-spacing: 0.06em;
  line-height: 1;
  padding: 4px 6px;
  border-radius: 0px;
  border: 1px solid var(--cap-border-hairline, rgba(255, 255, 255, 0.14));
  color: var(--cap-text-secondary, rgba(244, 244, 246, 0.72));
  background: rgba(255, 255, 255, 0.03);
}

.cap-phd-copy-wrap {
  flex: 0 0 auto;
  display: flex;
  align-items: stretch;
  border-left: 1px solid var(--cap-border-hairline, rgba(255, 255, 255, 0.14));
}

.cap-phd-copy-btn {
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 0px;
  min-width: 116px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-family: var(--cap-font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);
  font-size: 10px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--cap-text-secondary, rgba(244, 244, 246, 0.62));
  cursor: pointer;
  white-space: nowrap;
  transition: color 140ms ease, background-color 140ms ease;
}

.cap-phd-copy-btn:hover {
  background: rgba(255, 255, 255, 0.07);
  color: var(--cap-text-primary, #f4f4f6);
}

.cap-phd-copy-btn:focus-visible {
  outline: 1px solid var(--cap-accent, #ffffff);
  outline-offset: -1px;
}

.cap-phd-copy-btn[data-copied="true"] {
  color: var(--cap-success, #4ade80);
  background: rgba(74, 222, 128, 0.08);
}

@media (max-width: 520px) {
  .cap-phd-copy-btn {
    min-width: 82px;
    padding: 0 8px;
  }

  .cap-phd-copy-label-full {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cap-phd-trigger,
  .cap-phd-caret,
  .cap-phd-bridge,
  .cap-phd-row,
  .cap-phd-accent-bar,
  .cap-phd-ext-arrow,
  .cap-phd-copy-btn {
    transition: none;
  }
}
`;

function resolveDirectUrl(item: ProjectDropdownItem): string {
  if (item.directUrl && item.directUrl.trim().length > 0) {
    return item.directUrl.trim();
  }
  const href = item.href.trim();
  if (href.startsWith('#') && typeof window !== 'undefined') {
    return `${window.location.origin}${window.location.pathname}${window.location.search}${href}`;
  }
  return href;
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback sang execCommand bên dưới
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return copied;
}

export const ProjectHoverDropdown: React.FC<ProjectHoverDropdownProps> = ({
  items,
  triggerLabel = 'Projects',
  activeId,
  onSelectProject,
  onCopyLink,
  align = 'left',
  groups,
  className,
  style,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedMap, setCopiedMap] = useState<Record<string, boolean>>({});

  const menuId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const copiedTimersRef = useRef<Record<string, number>>({});

  const resolvedItems = useMemo<ProjectDropdownItem[]>(() => {
    return Array.isArray(items) && items.length > 0 ? items : DEFAULT_PROJECT_ITEMS;
  }, [items]);

  const { internalItems, externalItems } = useMemo(() => {
    const internal: ProjectDropdownItem[] = [];
    const external: ProjectDropdownItem[] = [];
    for (const item of resolvedItems) {
      if (item.isExternal) {
        external.push(item);
      } else {
        internal.push(item);
      }
    }
    return { internalItems: internal, externalItems: external };
  }, [resolvedItems]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setIsOpen(true);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    if (typeof window !== 'undefined') {
      closeTimerRef.current = window.setTimeout(() => {
        setIsOpen(false);
        closeTimerRef.current = null;
      }, CLOSE_DELAY_MS);
    } else {
      setIsOpen(false);
    }
  }, [clearCloseTimer]);

  const closeImmediately = useCallback(
    (returnFocusToTrigger = false) => {
      clearCloseTimer();
      setIsOpen(false);
      if (returnFocusToTrigger) {
        triggerRef.current?.focus();
      }
    },
    [clearCloseTimer]
  );

  useEffect(() => {
    return () => {
      clearCloseTimer();
      if (typeof window !== 'undefined') {
        Object.values(copiedTimersRef.current).forEach((timerId) => {
          window.clearTimeout(timerId);
        });
      }
      copiedTimersRef.current = {};
    };
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeImmediately(true);
        return;
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const panel = panelRef.current;
        if (!panel) return;
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>('[role="menuitem"]')
        );
        if (focusables.length === 0) return;

        const currentIndex = focusables.indexOf(
          document.activeElement as HTMLElement
        );
        event.preventDefault();
        if (event.key === 'ArrowDown') {
          const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % focusables.length;
          focusables[nextIndex]?.focus();
        } else {
          const prevIndex =
            currentIndex <= 0 ? focusables.length - 1 : currentIndex - 1;
          focusables[prevIndex]?.focus();
        }
      }
    };

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        closeImmediately(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDownOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, [isOpen, closeImmediately]);

  const handlePointerEnter = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'mouse') {
        openMenu();
      }
    },
    [openMenu]
  );

  const handlePointerLeave = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'mouse') {
        scheduleClose();
      }
    },
    [scheduleClose]
  );

  const handleBlur = useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      const nextTarget = event.relatedTarget as Node | null;
      if (rootRef.current && nextTarget && rootRef.current.contains(nextTarget)) {
        return;
      }
      scheduleClose();
    },
    [scheduleClose]
  );

  const handleTriggerClick = useCallback(() => {
    clearCloseTimer();
    setIsOpen((prev) => !prev);
  }, [clearCloseTimer]);

  const handleTriggerKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openMenu();
        if (typeof window !== 'undefined') {
          window.requestAnimationFrame(() => {
            const firstItem = panelRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
            firstItem?.focus();
          });
        }
      }
    },
    [openMenu]
  );

  const handleSelectItem = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, item: ProjectDropdownItem) => {
      if (!item.isExternal) {
        if (item.href.startsWith('#') && typeof window !== 'undefined') {
          if (window.location.hash !== item.href) {
            window.location.hash = item.href;
          }
          if (onSelectProject) {
            event.preventDefault();
          }
        } else if (onSelectProject) {
          event.preventDefault();
        }
      }

      onSelectProject?.(item);
      closeImmediately(false);
    },
    [onSelectProject, closeImmediately]
  );

  const handleCopyClick = useCallback(
    async (event: React.MouseEvent<HTMLButtonElement>, item: ProjectDropdownItem) => {
      event.preventDefault();
      event.stopPropagation();

      const directUrl = resolveDirectUrl(item);
      const ok = await copyTextSafe(directUrl);
      if (!ok) {
        return;
      }

      onCopyLink?.(directUrl, item);

      setCopiedMap((prev) => ({ ...prev, [item.id]: true }));

      if (typeof window !== 'undefined') {
        const existingTimer = copiedTimersRef.current[item.id];
        if (existingTimer !== undefined) {
          window.clearTimeout(existingTimer);
        }
        copiedTimersRef.current[item.id] = window.setTimeout(() => {
          setCopiedMap((prev) => {
            const next = { ...prev };
            delete next[item.id];
            return next;
          });
          delete copiedTimersRef.current[item.id];
        }, COPIED_RESET_MS);
      }
    },
    [onCopyLink]
  );

  const renderRow = (item: ProjectDropdownItem, fallbackIndex: number) => {
    const isActive = activeId !== undefined && activeId === item.id;
    const isCopied = Boolean(copiedMap[item.id]);
    const displayCode =
      item.code ||
      (item.isExternal ? 'EXT' : String(fallbackIndex + 1).padStart(2, '0'));

    const rowStyle = item.themeColor
      ? ({ '--cap-row-accent': item.themeColor } as React.CSSProperties)
      : undefined;

    return (
      <li
        key={item.id}
        role="none"
        className="cap-phd-row"
        data-active={isActive ? 'true' : 'false'}
        style={rowStyle}
      >
        <span className="cap-phd-accent-bar" aria-hidden="true" />

        <a
          role="menuitem"
          href={item.href}
          target={item.isExternal ? '_blank' : undefined}
          rel={item.isExternal ? 'noopener noreferrer' : undefined}
          className="cap-phd-link"
          aria-current={isActive ? 'page' : undefined}
          onClick={(event) => handleSelectItem(event, item)}
        >
          <span className="cap-phd-code">{displayCode}</span>

          <span className="cap-phd-content">
            <span className="cap-phd-title-line">
              <span className="cap-phd-title">{item.title}</span>
              {item.isExternal ? (
                <span className="cap-phd-ext-arrow" aria-hidden="true">
                  ↗
                </span>
              ) : null}
            </span>
            {item.subtitle ? (
              <span className="cap-phd-subtitle">{item.subtitle}</span>
            ) : null}
          </span>

          {item.aspectRatio ? (
            <span
              className="cap-phd-badge"
              aria-label={`Aspect ratio ${item.aspectRatio}`}
            >
              {item.aspectRatio}
            </span>
          ) : null}
        </a>

        <div className="cap-phd-copy-wrap">
          <button
            type="button"
            className="cap-phd-copy-btn"
            data-copied={isCopied ? 'true' : 'false'}
            aria-label={
              isCopied
                ? `Copied direct link for ${item.title}`
                : `Copy direct link for ${item.title}`
            }
            title="Copy Direct Link"
            onClick={(event) => handleCopyClick(event, item)}
          >
            {isCopied ? (
              <span>Copied ✓</span>
            ) : (
              <span>
                Copy<span className="cap-phd-copy-label-full"> Link</span>
              </span>
            )}
          </button>
        </div>
      </li>
    );
  };

  const internalLabel = groups?.internal ?? 'Internal Projects';
  const externalLabel = groups?.external ?? 'External Links';

  return (
    <div
      ref={rootRef}
      className={className ? `cap-phd-root ${className}` : 'cap-phd-root'}
      style={style}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
    >
      <style>{SCOPED_STYLES}</style>

      <button
        ref={triggerRef}
        type="button"
        className="cap-phd-trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{triggerLabel}</span>
        <span className="cap-phd-caret" aria-hidden="true">
          ▾
        </span>
      </button>

      <div
        className="cap-phd-bridge"
        data-align={align}
        data-open={isOpen ? 'true' : 'false'}
      >
        <div
          ref={panelRef}
          id={menuId}
          role="menu"
          aria-label={triggerLabel}
          className="cap-phd-panel"
        >
          {internalItems.length > 0 ? (
            <div className="cap-phd-group" role="group" aria-label={internalLabel}>
              <div className="cap-phd-group-header">
                <span>{internalLabel}</span>
                <span>
                  {String(internalItems.length).padStart(2, '0')}
                </span>
              </div>
              <ul className="cap-phd-list" role="none">
                {internalItems.map((item, idx) => renderRow(item, idx))}
              </ul>
            </div>
          ) : null}

          {externalItems.length > 0 ? (
            <div className="cap-phd-group" role="group" aria-label={externalLabel}>
              <div className="cap-phd-group-header">
                <span>{externalLabel}</span>
                <span>EXT ↗</span>
              </div>
              <ul className="cap-phd-list" role="none">
                {externalItems.map((item, idx) => renderRow(item, idx))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ProjectHoverDropdown;