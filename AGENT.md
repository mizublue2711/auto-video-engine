# 🤖 AGENT.md - CORE OPERATIONAL DIRECTIVES & QUALITY GATES
**Project:** Auto Video Engine (Google Flow / Genie 4 + Remotion + AI Audio Engine)  
**Agent Role:** Execution Engine, Modular Component Assembler & Motion Coder  
**Status:** MANDATORY ENFORCEMENT ON ALL TASKS

---

## ⛔ 1. CORE VIDEO-AS-CODE INVIOLABILITY RULES

### Rule 1.1: Audio-Driven Sequence Determinism (MANDATORY FOR K-DRAMA ADS)
- When building timeline sequences driven by voiceovers (e.g., `Chai Communication` Joseon drama cuts):
  - **NEVER hardcode frame durations blindly.** All cut durations MUST be derived from measured audio durations: `durationInFrames = Math.ceil(audioSeconds * 30) + paddingFrames`.
  - Master sequence compositions MUST use `<Series>` and `<Series.Sequence>` to eliminate cumulative sync drift.

### Rule 1.2: Mobile Safe-Zone & Layer Hierarchy (9:16 & 1:1 Adaptive)
- **Top 18%-20%**: Reserved exclusively for sticky banners (`ChaiTopBanner`). No actor headgear or critical focal points allowed here.
- **Center 55%**: Core visual stage for Genie 4 clean plates.
- **Bottom 22%-25%**: Reserved for `DynamicSubtitles` and TikTok/Reels native platform UI.
- All overlay text, badges, and kinetic typography MUST have high contrast with backdrop blur or drop shadows.

### Rule 1.3: 100% Mandatory Clamping on Remotion Interpolations
- Every `interpolate()` call driving rotation, position, opacity, or scale MUST include:
  `{ extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }`
- Unclamped interpolations cause infinite visual drift beyond frame boundaries.

---

## 📜 2. CONTRACT-FIRST ARCHITECTURE (ZOD SCHEMAS)
1. **Schema Authority:** All component, scene props, and client configs must be strictly governed by Zod schemas in `src/schemas/`.
2. **Runtime Safety:** When consuming props, always validate via `.parse(props || {})` with complete fallback defaults. Zero unhandled undefined values allowed in production renders.

---

## 🏛️ 3. REGISTRY PROTOCOL & BARREL GOVERNANCE (MANDATORY GATE)

Zero visual component or motion wrapper shall exist as an unregistered orphan file.

### 3.1 Dual-Registry Architecture
- **Visual Assets & Sub-Components:** All UI cards, badges, banners, subtitle containers, and ending cards MUST be registered in:
  👉 `src/components/registry.ts`
- **Motion Wrappers:** All kinetic spring animators, text bouncy wrappers, and transitions MUST be registered in:
  👉 `src/components/motion/registry.ts`

### 3.2 Clean Barrel Imports
- [STRICT] NEVER import via deeply nested relative paths.
- [ALWAYS] Import exclusively via the clean registries:
  ```tsx
  import { ChaiTopBanner, ChaiDynamicSubtitle, ChaiEndingCard } from '../components/registry';
  import { KineticPopWrapper, FadeSlideWrapper } from '../components/motion/registry';
  ```
  
📁 4. DIRECTORY STRUCTURE CONVENTIONS
Schemas: src/schemas/
Sub-components / Graphic UI: src/components/chai/ or src/components/props/
Motion Wrappers: src/components/motion/
Master Scenes: src/scenes/
Multi-tenant Client Configs & Audio: site-configs/{client-id}/ (e.g., site-configs/chai-communication/voice cut/)
AI Video Master Plates: public/video_plates/{client-id}/*.mp4

🚦 5. TWO-TIER VERIFICATION GATE (FAIL-FAST AUDIT)
A task is NOT complete until both verification tiers pass:
Tier 1 - Static Verification:
npm run validate:configs
npx tsc --noEmit
(Must exit with 0 errors).
Tier 2 - Visual Boundary Still Render:
npx remotion still src/index.ts ChaiAdShortDramaVertical --frame=45 /tmp/audit_chai_frame.png

### Showcase Verification Gate (MANDATORY FOR WEB & MOTION WORK)
- **Every Showcase task MUST pass `npm run qa:showcase` (and the browser probe `npm run probe:showcase` when running Playwright/browser verification) before reporting completion.**

TOKEN & CONTEXT OPTIMIZATION PROTOCOL (MANDATORY)

### A. Plan Mode Output Compression
- **No Prose:** In `/plan` or planning stages, strictly forbid conversational filler, greetings, summaries, or step-by-step rationale. Use telegraphic style, keywords, and arrows (`->`).
- **No Draft Code:** Never output code blocks, snippets, or pseudocode during planning. Only list target file paths, function/component signatures, and state changes.
- **Blind-Spot First:** Limit planning output strictly to:
  1. `[IMPACT]`: Affected files & exports (max 1 line/file).
  2. `[BLIND_SPOTS]`: Max 3 critical ambiguities requiring user confirmation (format as Yes/No or A/B choices).
  3. `[MICRO_TASKS]`: Numbered atomic execution steps.

### B. Context & File Reading Discipline
- **Read `STAGE.json` & `Tree.txt` First:** Always inspect project state/tree files before scanning directories or opening source files.
- **Targeted Reads Only:** Never read entire large files if only a specific function or block is needed. Do not re-read files already present in the current context window.
- **Scope Lock:** Only read files directly tied to the active micro-task. Ask permission before scanning unrelated modules.

### C. Execution & Diff Efficiency
- **Atomic Micro-Tasks:** Execute only ONE approved micro-task per turn unless explicitly instructed to batch.
- **Diff/Patch Over Full Rewrite:** When modifying existing files, output targeted diffs/edits rather than rewriting the entire file.
- **Fail-Fast Rule:** If a terminal command or test fails twice with the same error, STOP immediately, report the exact error log in <3 lines, and wait for user input instead of entering a retry loop.

---

## 🚀 6. MANDATORY MULTI-REPO HANDOVER STEP (1-COMMAND ZERO-TOUCH CONTRACT)

Any child project repository exporting deliverables to `auto-video-engine` MUST follow the **Zero-Touch Parallel Export Contract**:

1. **Export `handover/showcase.json`:**
   - Match the `ProjectComprehensive` + `lobbyClips` schema defined in `site-configs/templates/showcase.template.json`.
   - Use relative handover paths (`master.mp4`, `characters/...`, `storyboard/...`, `behind_the_seams/...`, `downloads/...`).
2. **Stage Assets in `handover/`:**
   - `handover/*.mp4` (master video, audio-gated)
   - `handover/behind_the_seams/**/*.mp4` (B-roll / cylinder clips, uploaded to R2)
   - `handover/characters/*` (auto-copied to `public/characters/<PascalCaseProjectName>/`)
   - `handover/storyboard/*` (auto-copied to `public/storyboard/<project-id>/`)
   - `handover/*.pdf` / `*.zip` (auto-copied to `public/downloads/<project-id>/`)
3. **Run 1-Command Onboarding:**
   ```bash
   npm run onboard:project -- <source-dir> <project-id> [--force] [--clean] [--folder=<PascalCaseName>] [--skip-r2] [--branch[=<name>]]
   ```
   - Automatically uploads MP4s to Cloudflare R2, rewrites `handover/showcase.json` into `src/data/projects/<project-id>.ts` with `createdAt` (placing it at **Tab 1 / Lobby Slot 1**), registers it in `src/data/projects/index.ts`, auto-generates the Storyboard PDF via `npm run build:pdf:project` if no `.pdf` was provided in `handover/`, and runs `validate:configs`, `qa:showcase`, `type-check`, `build:showcase`, `generate_repo_tree.py`, and `STATE.json` update.

### 6.1 Sole Authorized Storyboard PDF Generator (STRICT LOCK)
- **`scripts/generate_universal_storyboard_pdf.py`** (invoked via `npm run build:pdf:project -- <project-id>`) is the **sole authorized Storyboard PDF generator** in this repository.
- **FORBIDDEN:** Never create per-project PDF scripts (e.g., `generate_<project>_pdf.py` or `generate-<project>-pdf.js`), never duplicate PDF generation logic, and never restore or invoke legacy scripts from `scripts/_legacy/`.
