import React, { useMemo } from 'react';

export interface ObsidianHairlineItem {
  id: string;
  index?: string;
  label: string;
  value?: string;
  description?: string;
  badge?: string;
  statusTone?: 'neutral' | 'accent' | 'success' | 'warning';
  meta?: string[];
}

export interface ObsidianHairlineListProps {
  items: ObsidianHairlineItem[];
  variant?: 'rows' | 'telemetry-strip' | 'matrix';
  headerTitle?: string;
  headerRight?: React.ReactNode;
  activeId?: string;
  progress?: number;
  onItemClick?: (item: ObsidianHairlineItem, index: number) => void;
  showTopBottomHairlines?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const OBSIDIAN_HAIRLINE_STYLES = `
.cap-ohl-root {
  --_bg-void: var(--cap-bg-void, #070708);
  --_bg-hover: var(--cap-bg-hover, rgba(255, 255, 255, 0.03));
  --_bg-active: var(--cap-bg-active, rgba(255, 255, 255, 0.055));
  --_hairline: var(--cap-border-hairline, rgba(255, 255, 255, 0.12));
  --_hairline-strong: var(--cap-border-strong, rgba(255, 255, 255, 0.28));
  --_text-primary: var(--cap-text-primary, #F4F4F5);
  --_text-secondary: var(--cap-text-secondary, rgba(244, 244, 245, 0.64));
  --_text-muted: var(--cap-text-muted, rgba(244, 244, 245, 0.40));
  --_accent: var(--cap-accent, #D4B483);
  --_accent-border: var(--cap-accent-border, rgba(212, 180, 131, 0.36));
  --_success: var(--cap-status-success, #34D399);
  --_success-border: var(--cap-status-success-border, rgba(52, 211, 153, 0.36));
  --_warning: var(--cap-status-warning, #FBBF24);
  --_warning-border: var(--cap-status-warning-border, rgba(251, 191, 36, 0.36));
  --_font-sans: var(--cap-font-sans, 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  --_font-mono: var(--cap-font-mono, 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace);

  box-sizing: border-box;
  width: 100%;
  background-color: var(--_bg-void);
  color: var(--_text-primary);
  font-family: var(--_font-sans);
  border-radius: 0px;
  box-shadow: none;
  position: relative;
  -webkit-font-smoothing: antialiased;
}

.cap-ohl-root *,
.cap-ohl-root *::before,
.cap-ohl-root *::after {
  box-sizing: border-box;
  border-radius: 0px;
  box-shadow: none;
}

.cap-ohl-root[data-outer-hairlines="true"] {
  border-top: 1px solid var(--_hairline);
  border-bottom: 1px solid var(--_hairline);
}

/* Header Band */
.cap-ohl-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--_hairline);
  background-color: transparent;
}

.cap-ohl-header-title {
  margin: 0;
  font-family: var(--_font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--_text-secondary);
  line-height: 1.4;
}

.cap-ohl-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--_font-mono);
  font-size: 11px;
  color: var(--_text-muted);
  font-variant-numeric: tabular-nums;
}

/* Shared Item Base */
.cap-ohl-item {
  position: relative;
  margin: 0;
  background-color: transparent;
  transition: background-color 160ms ease, opacity 180ms ease;
}

.cap-ohl-root[data-has-progress="true"] .cap-ohl-item {
  transition: background-color 120ms linear, opacity 120ms linear;
}

.cap-ohl-item[data-interactive="true"] {
  cursor: pointer;
}

.cap-ohl-item[data-interactive="true"]:focus-visible {
  outline: 1px solid var(--_accent);
  outline-offset: -1px;
  background-color: var(--_bg-hover);
}

.cap-ohl-item:hover {
  background-color: var(--_bg-hover);
}

.cap-ohl-item[data-active="true"] {
  background-color: var(--_bg-active);
}

.cap-ohl-item[data-progress-state="upcoming"] {
  opacity: 0.44;
}

.cap-ohl-item[data-progress-state="past"] {
  opacity: 0.82;
}

.cap-ohl-item[data-progress-state="current"] {
  opacity: 1;
}

/* Crisp 1px/2px Active & Progress Hairline Beam */
.cap-ohl-progress-beam {
  position: absolute;
  pointer-events: none;
  background-color: var(--_accent);
  z-index: 2;
}

.cap-ohl-root[data-variant="rows"] .cap-ohl-progress-beam,
.cap-ohl-root[data-variant="matrix"] .cap-ohl-progress-beam {
  left: 0;
  bottom: -1px;
  height: 1px;
  width: var(--cap-ohl-beam, 0%);
}

.cap-ohl-root[data-variant="rows"] .cap-ohl-item[data-active="true"]::before,
.cap-ohl-root[data-variant="matrix"] .cap-ohl-item[data-active="true"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background-color: var(--_accent);
  pointer-events: none;
}

.cap-ohl-root[data-variant="telemetry-strip"] .cap-ohl-progress-beam {
  left: 0;
  top: 0;
  height: 2px;
  width: var(--cap-ohl-beam, 0%);
}

.cap-ohl-root[data-variant="telemetry-strip"] .cap-ohl-item[data-active="true"]::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2px;
  background-color: var(--_accent);
  pointer-events: none;
}

/* Typography Primitives */
.cap-ohl-index {
  font-family: var(--_font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: var(--_text-muted);
  font-variant-numeric: tabular-nums;
  line-height: 1.5;
  user-select: none;
}

.cap-ohl-item[data-active="true"] .cap-ohl-index,
.cap-ohl-item:hover .cap-ohl-index {
  color: var(--_text-primary);
}

.cap-ohl-label {
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.4;
  color: var(--_text-primary);
}

.cap-ohl-description {
  margin: 6px 0 0 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--_text-secondary);
  max-width: 68ch;
}

.cap-ohl-value {
  font-family: var(--_font-mono);
  font-variant-numeric: tabular-nums;
  color: var(--_text-primary);
  line-height: 1.3;
}

/* Meta Tags (Zero Radius Hairline Micro-Chips) */
.cap-ohl-meta-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.cap-ohl-meta-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  font-family: var(--_font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.4;
  color: var(--_text-secondary);
  border: 1px solid var(--_hairline);
  background-color: transparent;
  white-space: nowrap;
}

/* Status Badge (Zero Radius Hairline + Square Pip) */
.cap-ohl-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  font-family: var(--_font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  line-height: 1.35;
  border: 1px solid var(--_hairline);
  color: var(--_text-secondary);
  white-space: nowrap;
  flex-shrink: 0;
}

.cap-ohl-badge-pip {
  width: 4px;
  height: 4px;
  background-color: var(--_text-muted);
  flex-shrink: 0;
}

.cap-ohl-badge[data-tone="accent"] {
  color: var(--_accent);
  border-color: var(--_accent-border);
}
.cap-ohl-badge[data-tone="accent"] .cap-ohl-badge-pip {
  background-color: var(--_accent);
}

.cap-ohl-badge[data-tone="success"] {
  color: var(--_success);
  border-color: var(--_success-border);
}
.cap-ohl-badge[data-tone="success"] .cap-ohl-badge-pip {
  background-color: var(--_success);
}

.cap-ohl-badge[data-tone="warning"] {
  color: var(--_warning);
  border-color: var(--_warning-border);
}
.cap-ohl-badge[data-tone="warning"] .cap-ohl-badge-pip {
  background-color: var(--_warning);
}

/* ==========================================================================
   VARIANT 1: ROWS (Pillars / Guardrails / Vertical Hairline Stack)
   ========================================================================== */
.cap-ohl-list--rows {
  display: flex;
  flex-direction: column;
}

.cap-ohl-list--rows .cap-ohl-item + .cap-ohl-item {
  border-top: 1px solid var(--_hairline);
}

.cap-ohl-row-grid {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr) auto;
  align-items: start;
  gap: 16px;
  padding: 18px 16px;
}

.cap-ohl-row-body {
  min-width: 0;
}

.cap-ohl-row-aside {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  min-width: 0;
}

.cap-ohl-row-aside .cap-ohl-value {
  font-size: 13px;
  color: var(--_text-secondary);
}

/* ==========================================================================
   VARIANT 2: TELEMETRY-STRIP (Single-Row Mega-KPI with Vertical Hairlines)
   ========================================================================== */
.cap-ohl-list--telemetry-strip {
  display: grid;
  grid-template-columns: repeat(var(--cap-ohl-cols, 1), minmax(0, 1fr));
}

.cap-ohl-list--telemetry-strip .cap-ohl-item + .cap-ohl-item {
  border-left: 1px solid var(--_hairline);
}

.cap-ohl-telemetry-cell {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  padding: 20px 18px;
  height: 100%;
  min-width: 0;
}

.cap-ohl-telemetry-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.cap-ohl-telemetry-label-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.cap-ohl-telemetry-label {
  margin: 0;
  font-family: var(--_font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--_text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cap-ohl-telemetry-value {
  margin: 0;
  font-family: var(--_font-sans);
  font-size: clamp(1.625rem, 2.8vw, 2.5rem);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
  color: var(--_text-primary);
  word-break: break-word;
}

.cap-ohl-telemetry-value[data-tone="accent"] {
  color: var(--_accent);
}
.cap-ohl-telemetry-value[data-tone="success"] {
  color: var(--_success);
}
.cap-ohl-telemetry-value[data-tone="warning"] {
  color: var(--_warning);
}

.cap-ohl-telemetry-foot .cap-ohl-description {
  margin-top: 0;
  font-size: 12px;
}

.cap-ohl-telemetry-foot .cap-ohl-meta-list {
  margin-top: 8px;
}

/* ==========================================================================
   VARIANT 3: MATRIX (Multi-Column Scene Matrix Table)
   ========================================================================== */
.cap-ohl-list--matrix {
  display: flex;
  flex-direction: column;
}

.cap-ohl-list--matrix .cap-ohl-item + .cap-ohl-item {
  border-top: 1px solid var(--_hairline);
}

.cap-ohl-matrix-grid {
  display: grid;
  grid-template-columns: 48px minmax(180px, 1.45fr) minmax(110px, 0.85fr) minmax(140px, 1.1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
}

.cap-ohl-matrix-main {
  min-width: 0;
}

.cap-ohl-matrix-main .cap-ohl-description {
  margin-top: 3px;
  font-size: 12px;
}

.cap-ohl-matrix-value {
  font-family: var(--_font-mono);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--_text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cap-ohl-matrix-meta .cap-ohl-meta-list {
  margin-top: 0;
}

.cap-ohl-matrix-aside {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

/* Empty State */
.cap-ohl-empty {
  padding: 24px 16px;
  font-family: var(--_font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--_text-muted);
}

/* ==========================================================================
   RESPONSIVE BREAKPOINT (<= 768px)
   ========================================================================== */
@media (max-width: 768px) {
  .cap-ohl-header {
    padding: 12px 14px;
  }

  /* Rows mobile */
  .cap-ohl-row-grid {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 10px 12px;
    padding: 16px 14px;
  }

  .cap-ohl-row-grid .cap-ohl-index {
    grid-column: 1;
    grid-row: 1;
  }

  .cap-ohl-row-aside {
    grid-column: 2;
    grid-row: 1;
    justify-content: flex-end;
  }

  .cap-ohl-row-body {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  /* Telemetry strip mobile: collapse horizontal dividers to vertical stack hairlines */
  .cap-ohl-list--telemetry-strip {
    grid-template-columns: 1fr;
  }

  .cap-ohl-list--telemetry-strip .cap-ohl-item + .cap-ohl-item {
    border-left: none;
    border-top: 1px solid var(--_hairline);
  }

  .cap-ohl-telemetry-cell {
    padding: 16px 14px;
    gap: 10px;
  }

  /* Matrix mobile: stack cleanly into vertical hairline rows */
  .cap-ohl-matrix-grid {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
    gap: 8px 12px;
    padding: 16px 14px;
  }

  .cap-ohl-matrix-grid .cap-ohl-index {
    grid-column: 1;
    grid-row: 1;
  }

  .cap-ohl-matrix-aside {
    grid-column: 2;
    grid-row: 1;
  }

  .cap-ohl-matrix-main {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .cap-ohl-matrix-value {
    grid-column: 1 / -1;
    grid-row: 3;
    color: var(--_text-secondary);
  }

  .cap-ohl-matrix-meta {
    grid-column: 1 / -1;
    grid-row: 4;
  }
}
`;

function formatFallbackIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export const ObsidianHairlineList: React.FC<ObsidianHairlineListProps> = ({
  items,
  variant = 'rows',
  headerTitle,
  headerRight,
  activeId,
  progress,
  onItemClick,
  showTopBottomHairlines = true,
  className,
  style,
}) => {
  const safeItems = Array.isArray(items) ? items : [];
  const hasProgress = typeof progress === 'number' && Number.isFinite(progress);
  const clampedProgress = hasProgress ? clamp01(progress) : null;

  const progressState = useMemo(() => {
    if (clampedProgress === null || safeItems.length === 0) {
      return {
        activeIndex: -1,
        scaled: 0,
      };
    }
    const scaled = clampedProgress * safeItems.length;
    const activeIndex = Math.min(safeItems.length - 1, Math.max(0, Math.floor(scaled)));
    return { activeIndex, scaled };
  }, [clampedProgress, safeItems.length]);

  const rootStyle = useMemo<React.CSSProperties>(() => {
    const customProps: Record<string, string | number> = {
      '--cap-ohl-cols': Math.max(1, safeItems.length),
    };
    return {
      ...customProps,
      ...style,
    } as React.CSSProperties;
  }, [safeItems.length, style]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    item: ObsidianHairlineItem,
    index: number
  ) => {
    if (!onItemClick) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onItemClick(item, index);
    }
  };

  const renderBadge = (item: ObsidianHairlineItem) => {
    if (!item.badge) return null;
    const tone = item.statusTone ?? 'neutral';
    return (
      <span className="cap-ohl-badge" data-tone={tone}>
        <span className="cap-ohl-badge-pip" aria-hidden="true" />
        <span>{item.badge}</span>
      </span>
    );
  };

  const renderMeta = (meta?: string[]) => {
    if (!meta || meta.length === 0) return null;
    return (
      <div className="cap-ohl-meta-list">
        {meta.map((tag, tagIdx) => (
          <span key={`${tag}-${tagIdx}`} className="cap-ohl-meta-tag">
            {tag}
          </span>
        ))}
      </div>
    );
  };

  const hasHeader = Boolean(headerTitle) || headerRight !== undefined;
  const rootClassName = className ? `cap-ohl-root ${className}` : 'cap-ohl-root';

  return (
    <section
      className={rootClassName}
      style={rootStyle}
      data-variant={variant}
      data-outer-hairlines={showTopBottomHairlines ? 'true' : 'false'}
      data-has-progress={hasProgress ? 'true' : 'false'}
      aria-label={headerTitle || 'Obsidian hairline list'}
    >
      <style>{OBSIDIAN_HAIRLINE_STYLES}</style>

      {hasHeader && (
        <header className="cap-ohl-header">
          {headerTitle ? (
            <h3 className="cap-ohl-header-title">{headerTitle}</h3>
          ) : (
            <span />
          )}
          {headerRight !== undefined && (
            <div className="cap-ohl-header-right">{headerRight}</div>
          )}
        </header>
      )}

      {safeItems.length === 0 ? (
        <div className="cap-ohl-empty" role="status">
          — NO ENTRIES
        </div>
      ) : (
        <div className={`cap-ohl-list--${variant}`} role="list">
          {safeItems.map((item, idx) => {
            const displayIndex = item.index ?? formatFallbackIndex(idx);
            const isExplicitActive = activeId !== undefined && activeId === item.id;
            const isProgressActive =
              activeId === undefined && hasProgress && progressState.activeIndex === idx;
            const isActive = isExplicitActive || isProgressActive;

            let itemProgressState: 'idle' | 'past' | 'current' | 'upcoming' = 'idle';
            let localBeamPct = 0;

            if (hasProgress) {
              if (idx < progressState.activeIndex) {
                itemProgressState = 'past';
                localBeamPct = 100;
              } else if (idx === progressState.activeIndex) {
                itemProgressState = 'current';
                localBeamPct = clamp01(progressState.scaled - idx) * 100;
              } else {
                itemProgressState = 'upcoming';
                localBeamPct = 0;
              }
            }

            const isInteractive = Boolean(onItemClick);
            const itemStyle = hasProgress
              ? ({ '--cap-ohl-beam': `${localBeamPct.toFixed(2)}%` } as React.CSSProperties)
              : undefined;

            return (
              <div
                key={item.id}
                role={isInteractive ? 'button' : 'listitem'}
                tabIndex={isInteractive ? 0 : undefined}
                aria-current={isActive ? 'true' : undefined}
                className="cap-ohl-item"
                style={itemStyle}
                data-active={isActive ? 'true' : 'false'}
                data-interactive={isInteractive ? 'true' : 'false'}
                data-tone={item.statusTone ?? 'neutral'}
                data-progress-state={itemProgressState}
                onClick={isInteractive ? () => onItemClick?.(item, idx) : undefined}
                onKeyDown={isInteractive ? (e) => handleKeyDown(e, item, idx) : undefined}
              >
                {hasProgress && localBeamPct > 0 && (
                  <span className="cap-ohl-progress-beam" aria-hidden="true" />
                )}

                {variant === 'rows' && (
                  <div className="cap-ohl-row-grid">
                    <span className="cap-ohl-index">{displayIndex}</span>
                    <div className="cap-ohl-row-body">
                      <p className="cap-ohl-label">{item.label}</p>
                      {item.description && (
                        <p className="cap-ohl-description">{item.description}</p>
                      )}
                      {renderMeta(item.meta)}
                    </div>
                    {(item.value || item.badge) && (
                      <div className="cap-ohl-row-aside">
                        {item.value && <span className="cap-ohl-value">{item.value}</span>}
                        {renderBadge(item)}
                      </div>
                    )}
                  </div>
                )}

                {variant === 'telemetry-strip' && (
                  <div className="cap-ohl-telemetry-cell">
                    <div className="cap-ohl-telemetry-top">
                      <div className="cap-ohl-telemetry-label-group">
                        {item.index && <span className="cap-ohl-index">{item.index}</span>}
                        <p className="cap-ohl-telemetry-label">{item.label}</p>
                      </div>
                      {renderBadge(item)}
                    </div>

                    <p
                      className="cap-ohl-telemetry-value"
                      data-tone={item.statusTone ?? 'neutral'}
                    >
                      {item.value ?? '—'}
                    </p>

                    {(item.description || (item.meta && item.meta.length > 0)) && (
                      <div className="cap-ohl-telemetry-foot">
                        {item.description && (
                          <p className="cap-ohl-description">{item.description}</p>
                        )}
                        {renderMeta(item.meta)}
                      </div>
                    )}
                  </div>
                )}

                {variant === 'matrix' && (
                  <div className="cap-ohl-matrix-grid">
                    <span className="cap-ohl-index">{displayIndex}</span>

                    <div className="cap-ohl-matrix-main">
                      <p className="cap-ohl-label">{item.label}</p>
                      {item.description && (
                        <p className="cap-ohl-description">{item.description}</p>
                      )}
                    </div>

                    <div className="cap-ohl-matrix-value">
                      {item.value ?? '—'}
                    </div>

                    <div className="cap-ohl-matrix-meta">
                      {renderMeta(item.meta)}
                    </div>

                    <div className="cap-ohl-matrix-aside">
                      {renderBadge(item)}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ObsidianHairlineList;