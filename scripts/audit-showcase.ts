import fs from 'node:fs';
import path from 'node:path';

interface Violation {
  file: string;
  line: number;
  rule: string;
  message: string;
  snippet: string;
}

const ROOT = process.cwd();
const TARGET_DIRS = [
  path.join(ROOT, 'src/components/showcase'),
  path.join(ROOT, 'src/sub_assemblies'),
];

const LEGACY_HEX_RE = /#(?:0A0C14|1F1F2E|05050A|050506)\b/i;
const DRIFT_PURPLE_RE = /#(?:8B6EFF|7A54FF)\b/i;
const SLATE_CLASS_RE = /\btext-slate-[a-z0-9-]+\b/;
const MIXED_EDITORIAL_IMPORT_RE = /from\s+["'](?:\.\/|.*components\/showcase\/)EditorialMixText["']/;
const CORS_ANONYMOUS_RE = /crossOrigin\s*=\s*(?:["']anonymous["']|\{\s*["']anonymous["']\s*\})/;
const QA_IGNORE_RE = /(?:\/\/|\/\*)\s*qa-ignore:\s*\S+/;

const DYNAMIC_HEIGHT_COMPONENTS = [
  'CharacterCastSection',
  'KeepsakeBannerSuite',
];

function walkTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function hasQaIgnore(lines: string[], lineIndex: number): boolean {
  const current = lines[lineIndex] ?? '';
  const prev = lineIndex > 0 ? lines[lineIndex - 1] ?? '' : '';
  return QA_IGNORE_RE.test(current) || QA_IGNORE_RE.test(prev);
}

function checkStickyHeroTrap(
  relPath: string,
  lines: string[],
  violations: Violation[]
): void {
  // Track sticky wrapper depth in JSX by scanning for sticky classNames and brace/tag nesting,
  // plus a simple sliding window check for sticky wrappers containing data-gsap-stage="hero".
  let stickyWindowRemaining = 0;
  let stickyLine = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (/\b(?:lg:sticky|sticky\s+top-|position:\s*['"]sticky['"])/.test(line)) {
      stickyWindowRemaining = 40;
      stickyLine = i + 1;
    } else if (stickyWindowRemaining > 0) {
      stickyWindowRemaining--;
    }

    if (/data-gsap-stage\s*=\s*["']hero["']/.test(line)) {
      if (stickyWindowRemaining > 0 && !hasQaIgnore(lines, i)) {
        violations.push({
          file: relPath,
          line: i + 1,
          rule: 'GSAP_STICKY_HERO_TRAP',
          message: `data-gsap-stage="hero" placed inside/below sticky wrapper (line ${stickyLine}); causes dim opacity/scale on entry.`,
          snippet: line.trim(),
        });
      }
    }
  }
}

function checkPinAfterDynamicHeight(
  relPath: string,
  content: string,
  lines: string[],
  violations: Violation[]
): void {
  if (!relPath.endsWith('ShowcaseLandingPage.tsx')) return;

  const hasRefreshGuard =
    /ScrollTrigger\.refresh/.test(content) ||
    /ResizeObserver/.test(content);

  // Also check if any dynamic-height component is rendered ABOVE a pin={true} stage
  let dynamicComponentLine = -1;
  let dynamicComponentName = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const comp of DYNAMIC_HEIGHT_COMPONENTS) {
      if (new RegExp(`<${comp}\\b`).test(line)) {
        dynamicComponentLine = i + 1;
        dynamicComponentName = comp;
      }
    }

    if (/\bpin\s*=\s*\{\s*true\s*\}/.test(line) && !hasQaIgnore(lines, i)) {
      if (!hasRefreshGuard) {
        violations.push({
          file: relPath,
          line: i + 1,
          rule: 'GSAP_PIN_WITHOUT_REFRESH',
          message:
            'pin={true} used in ShowcaseLandingPage.tsx without ScrollTrigger.refresh / ResizeObserver guard.',
          snippet: line.trim(),
        });
      } else if (dynamicComponentLine !== -1 && dynamicComponentLine < i + 1) {
        // Dynamic-height section appears above pin={true}: verify that component itself has ResizeObserver + ScrollTrigger.refresh
        const compPath = path.join(
          ROOT,
          `src/components/showcase/${dynamicComponentName}.tsx`
        );
        const compSource = fs.existsSync(compPath)
          ? fs.readFileSync(compPath, 'utf8')
          : '';
        const compHasObserverRefresh =
          /ResizeObserver/.test(compSource) &&
          /ScrollTrigger\.refresh/.test(compSource);

        if (!compHasObserverRefresh) {
          violations.push({
            file: relPath,
            line: i + 1,
            rule: 'GSAP_PIN_BELOW_DYNAMIC_HEIGHT',
            message: `pin={true} appears below dynamic-height <${dynamicComponentName}> (line ${dynamicComponentLine}) without ResizeObserver -> ScrollTrigger.refresh() in ${dynamicComponentName}.tsx.`,
            snippet: line.trim(),
          });
        }
      }
    }
  }
}

function checkVideoCorsTrap(
  relPath: string,
  lines: string[],
  violations: Violation[]
): void {
  let inVideoTag = false;
  let videoVarContext = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (/<video\b/.test(line)) {
      inVideoTag = true;
    }
    if (/document\.createElement\(\s*["']video["']\s*\)/.test(line)) {
      videoVarContext = true;
    }

    if ((inVideoTag || videoVarContext) && CORS_ANONYMOUS_RE.test(line)) {
      if (!hasQaIgnore(lines, i)) {
        violations.push({
          file: relPath,
          line: i + 1,
          rule: 'VIDEO_CORS_TRAP',
          message:
            'Forbidden crossOrigin="anonymous" on <video> / createElement("video"); breaks external streams lacking CORS headers.',
          snippet: line.trim(),
        });
      }
    }

    if (inVideoTag && />/.test(line)) {
      inVideoTag = false;
    }
    if (videoVarContext && /;\s*$/.test(line) && !/createElement/.test(line)) {
      // keep window brief for multi-line video setup
      if (i > 0 && !/video/i.test(line)) {
        videoVarContext = false;
      }
    }
  }
}

function checkPlaceholderLeftovers(
  relPath: string,
  lines: string[],
  violations: Violation[]
): void {
  if (!relPath.endsWith('ShowcaseLandingPage.tsx')) return;

  const placeholderRe = /\(STEP\s*2\)|['"]STEP\s*2['"]|\bPLACEHOLDER\b|\bstubNleClips\b/;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (placeholderRe.test(line) && !hasQaIgnore(lines, i)) {
      violations.push({
        file: relPath,
        line: i + 1,
        rule: 'PLACEHOLDER_LEFTOVER',
        message:
          'Leftover placeholder marker ((STEP 2) / PLACEHOLDER / stubNleClips) found in ShowcaseLandingPage.tsx.',
        snippet: line.trim(),
      });
    }
  }
}

function auditFile(absPath: string): Violation[] {
  const relPath = path.relative(ROOT, absPath);
  const content = fs.readFileSync(absPath, 'utf8');
  const lines = content.split(/\r?\n/);
  const violations: Violation[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (hasQaIgnore(lines, i)) continue;

    if (LEGACY_HEX_RE.test(line)) {
      violations.push({
        file: relPath,
        line: i + 1,
        rule: 'FORBIDDEN_LEGACY_COLOR',
        message:
          'Hardcoded legacy hex color (#0A0C14, #1F1F2E, #05050A, #050506) forbidden; use Obsidian CSS vars (var(--bg), var(--surface), var(--line)).',
        snippet: line.trim(),
      });
    }

    if (SLATE_CLASS_RE.test(line)) {
      violations.push({
        file: relPath,
        line: i + 1,
        rule: 'FORBIDDEN_SLATE_CLASS',
        message:
          'Legacy text-slate-* utility forbidden; use CSS foreground tokens (text-[var(--fg-2)], text-[var(--fg-3)]).',
        snippet: line.trim(),
      });
    }

    if (relPath.startsWith('src/components/showcase/') && DRIFT_PURPLE_RE.test(line)) {
      violations.push({
        file: relPath,
        line: i + 1,
        rule: 'FORBIDDEN_DRIFT_PURPLE',
        message:
          'Hardcoded drift purple (#8B6EFF / #7A54FF) forbidden in showcase components; use var(--accent).',
        snippet: line.trim(),
      });
    }

    if (MIXED_EDITORIAL_IMPORT_RE.test(line)) {
      violations.push({
        file: relPath,
        line: i + 1,
        rule: 'MIXED_EDITORIAL_MIX_TEXT',
        message:
          'Mixed EditorialMixText import; import exclusively from sub_assemblies/motion/EditorialMixText.',
        snippet: line.trim(),
      });
    }
  }

  checkStickyHeroTrap(relPath, lines, violations);
  checkPinAfterDynamicHeight(relPath, content, lines, violations);
  checkVideoCorsTrap(relPath, lines, violations);
  checkPlaceholderLeftovers(relPath, lines, violations);

  return violations;
}

function main(): void {
  const files = TARGET_DIRS.flatMap(walkTsFiles);
  const allViolations = files.flatMap(auditFile);

  if (allViolations.length === 0) {
    console.log(
      `✅ qa:showcase PASS — audited ${files.length} files across src/components/showcase & src/sub_assemblies with 0 violations.`
    );
    process.exit(0);
  }

  console.error(
    `❌ qa:showcase FAIL — found ${allViolations.length} violation(s) across ${files.length} files:\n`
  );
  for (const v of allViolations) {
    console.error(`  [${v.rule}] ${v.file}:${v.line}`);
    console.error(`    ${v.message}`);
    console.error(`    > ${v.snippet}\n`);
  }
  process.exit(1);
}

main();
