# 🛠️ OPERATIONAL RUNBOOK & RECENT HOT-FIXES (TIER 2: RUNBOOK & INCIDENT LOG)

> **MANDATORY FOR ALL AI WORKERS (Jules, An)**: Read this document before generating or modifying any visual SVG asset or React rig.
> This runbook records past failures, visual deformities, and breaking defects. REPEATING KNOWN DEFECTS IS STRICTLY FORBIDDEN.

---

## 📋 STANDARDIZED INCIDENT LOG TEMPLATE
Whenever a corrective feedback is received, a visual inspection fails, or a new edge-case is resolved, the AI Worker MUST append a new case using this exact 4-part structure:

### 🛑 CASE [NUMBER]: [DESCRIPTIVE TITLE] (Updated: YYYY-MM-DD)
* **1. What was the problem (Visual / Technical Defect)?**
  - Concrete description of the visual distortion, broken geometry, or runtime failure.
* **2. How was it resolved (Root Cause & Solution)?**
  - Specific technical fix, code changes, path adjustments, or architectural decoupling applied.
* **3. What is the key lesson (Key Insight)?**
  - The architectural or anatomical blind spot that led to the defect.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - Immutable constraint, measurement ratio, or validation test enforced from now on.

---

## 📚 ARCHIVED INCIDENTS & LESSONS LEARNED

### 🛑 CASE 01: HAND ANATOMICAL DEFORMITIES (Updated: 2026-11-10)
* **1. What was the problem?**
  - Phone was merged into hand SVGs; thumbs rendered as vertical wooden stakes/spheres; pointer fingers elongated 3x into stilt rods with grotesque multi-joint creases; grey zombie skin tones.
* **2. How was it resolved?**
  - Decoupled hands from phones completely. Constrained index finger length to <=0.85x palm length (~75px). Thumb anchored to fleshy thenar pad at 35°–45° angle. Unified skin tone to #FFE3D1 with #FCA5A5 soft folds.
* **3. What is the key lesson?**
  - Never merge interactive props into limb geometry. Constrain anatomical ratios with strict pixel bounding boxes.
* **4. What is the non-negotiable rule for future tasks?**
  - Hands and devices MUST be separate files. Index fingers must never exceed 85px. The Mirror Test (multimodal inspection of rendered PNG) must pass before committing.

### 🛑 CASE 02: HOODIE & BACKPACK SANDWICH RIGGING (Updated: 2026-11-10)
* **1. What was the problem?**
  - Merged hoodie+backpack forced characters to wear bulky backpacks in seated classroom scenes, causing clipping with chair backrests.
* **2. How was it resolved?**
  - Split into `torso_hoodie_34_clean.svg` (universal base) and `prop_backpack_sandwich.svg` (rear bag at Z:10, front chest straps at Z:30, torso sandwiched at Z:20).
* **3. What is the key lesson?**
  - Wearable accessories with front-and-back occlusion must be decoupled into multi-layer sandwich rigs.
* **4. What is the non-negotiable rule for future tasks?**
  - Base clothing must be clean and standalone. Backpacks/bags must never be baked into torso assets.

### 🛑 CASE 03: SINGLE MASTER LEG RIGGING (Updated: 2026-11-10)
* **1. What was the problem?**
  - Drawing two walking legs in a single SVG created merged limb meshes, mismatched shoe geometry, and rigid static poses unmodifiable in Remotion.
* **2. How was it resolved?**
  - Created a single neutral straight leg (`leg_single_master.svg`) with 3 hierarchical groups (thigh -> shin -> foot). Remotion duplicates the leg, offsets the phase by 180° for walk cycle, and applies CSS `filter: brightness(0.72)` for depth.
* **3. What is the key lesson?**
  - Kinetic multi-limb systems should be procedurally multiplied from a single modular asset.
* **4. What is the non-negotiable rule for future tasks?**
  - Draw ONLY ONE master leg in vertical rest pose. Never bake dual walking poses into static SVGs.

### 🛑 CASE 04: HAGWON DESK MODESTY PANEL OCCLUSION (Updated: 2026-11-10)
* **1. What was the problem?**
  - Seated student scenes attempted to render legs floating awkwardly under open desks, penetrating chair legs.
* **2. How was it resolved?**
  - Added an opaque modesty panel (`#E2E8F0`) to `prop_desk_hagwon.svg` completely blocking the void below tabletop to 20px above the floor.
* **3. What is the key lesson?**
  - Physical classroom furniture serves as visual clipping masks in 2D animation.
* **4. What is the non-negotiable rule for future tasks?**
  - All Hagwon desks must include solid modesty panels. Never draw legs under seated modesty desks.

### 🛑 CASE 05: MONOLITHIC MODEL SHEET RETIREMENT (Updated: 2026-11-10)
* **1. What was the problem?**
  - Attempting to edit `character_master_model_sheet.svg` (2400x1600, 3000+ lines) caused context overflow and hallucinated geometry.
* **2. How was it resolved?**
  - Demoted the master model sheet to a visual blueprint reference only. Migrated all production assets to atomic files in `student-rig-kit/`.
* **3. What is the key lesson?**
  - AI coding agents degrade rapidly on massive monolithic SVG canvases.
* **4. What is the non-negotiable rule for future tasks?**
  - Work exclusively on decoupled atomic micro-assets (<500px viewBox). Never edit the monolithic model sheet directly.

### 🛑 CASE 06: HAND ANATOMICAL DEFORMITIES & PROFILE SWIPER RESCUE (Updated: 2026-11-11)
* **1. What was the problem (Visual / Technical Defect)?**
  - In `hand_swiping_profile_right.svg` (and the hand rig suite), finger paths were severed across knuckles creating visible steps and notches; open unclosed paths for thumbs caused floating wireframe scratches with broken wrist tapers; curled fingers fragmented into lumpy caterpillar lobes; muddy multi-stop gradients caused zombie-gray skin tones; and pointer fingers elongated into alien stilts (>100px).
* **2. How was it resolved (Root Cause & Solution)?**
  - Re-engineered the assets with single continuous outer silhouette vectors uniting the dorsal palm, index finger, and compact fist mass. Reconstructed the folded thumb as a solid filled volume (`#FFE3D1`, `#E0A890` 2.5px stroke) emerging seamlessly from within the hoodie cuff opening. Constrained index pointer length strictly to ~74px (well under 0.85x palm length) angled at 30° toward `(180, 55)`. Standardized on pure `#FFE3D1` warm skin fill, and limited accents to at most two subtle crescent arcs in `#FCA5A5` (opacity 0.6).
* **3. What is the key lesson (Key Insight)?**
  - In 2D anime/manhwa vector rigging, assembling hands from fragmented sub-paths creates awkward seams and dislocated joints. A hand's primary structural silhouette must be drawn as one continuous contour, with interior details (cuff, thumb overlap, knuckle ticks) layered cleanly on top.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - All hand assets must feature unified outer silhouettes for the primary mass, zero muddy/gray linear gradients, index fingers <=85px, and must pass autonomous multimodal inspection (the Mirror Test) on rendered PNGs prior to committing.

### 🛑 CASE 06: HEAD VECTOR ARTIFACTS & TOOTHPICK NECK (Updated: 2026-11-10)
* **1. What was the problem (Visual / Technical Defect)?**
  - head_bored_slumped.svg contained a stray black polygon spike over the eyebrow, a floating white text artifact outside the hair, clunky doubled eyebrows, and an unnaturally long toothpick neck.
* **2. How was it resolved (Root Cause & Solution)?**
  - Purged stray polygon boolean paths and floating glyphs; softened and decoupled eyebrow arcs from downward lashes; widened and flared the neck base (width 42px, height 28px) to anchor cleanly to the torso socket.
* **3. What is the key lesson (Key Insight)?**
  - Automated vector extraction from monolithic sheets often carries hidden overlapping path fragments and stray unclosed vertices.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - After extracting sub-assets, inspect raw path nodes to ensure zero stray boolean fragments exist, and verify the neck base flares outward before socket registration.

### 🛑 CASE 07: XML COMMENT SYNTAX & HIGH-CONTRAST VECTOR GEM MASCOT INTEGRATION (Updated: 2026-11-11)
* **1. What was the problem (Visual / Technical Defect)?**
  - Standard SVG/XML parsers (such as resvg-js and strict headless browsers) aborted rendering with syntax error `SVG data parsing failed cause invalid comment at line X: '--' is not allowed in comments`. Visually, initial spectacle white stroke lacked depth against light backgrounds, and claw arms appeared blocky rather than flowing in dynamic anime crescent arcs.
* **2. How was it resolved (Root Cause & Solution)?**
  - Purged all double hyphens `--` inside SVG comment blocks to strictly satisfy XML 1.0 specifications. Enhanced spectacle frames with a subtle dual-rim contrast underlayer (`#0077B6` 4.8px at opacity 0.45) beneath the brilliant `#FFFFFF` stroke, scaled intellect eyes to expressive anime proportions (R=24) with 4-point star sparkle highlights, and sculpted claw arms into sweeping faceted crescent prisms with gradient-illuminated pincer tips (`#00E5FF` to `#E0F7FA`).
* **3. What is the key lesson (Key Insight)?**
  - SVG files are XML documents subject to strict XML 1.0 comment grammar; using ASCII separators like `<!-- --- -->` causes fatal parser crashes. Furthermore, white vector lines intended as highlights must include dark or ambient depth rims to avoid washing out across white or transparent canvas backgrounds.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - Never include `--` inside SVG comments. All white foreground line accents and spectacles must feature contrast backdrops or rim underlayers. Every newly created mascot or prop must pass the offline resvg-js render and multimodal Mirror Test before landing.

---

## 🌐 WEB & MOTION SHOWCASE CASES

### 🛑 CASE 08: DESIGN TOKEN & TYPOGRAPHY DISCIPLINE (Updated: 2026-12-17)
* **1. What was the problem (Visual / Technical Defect)?**
  - Showcase components accumulated hardcoded legacy hex colors (`#0A0C14`, `#1F1F2E`, `#05050A`, `#050506`), Tailwind `text-slate-*` utilities, and ad-hoc heading/telemetry tag sizes in TSX, creating mismatched dark surfaces, inconsistent contrast, and fragmented typography across chapters.
* **2. How was it resolved (Root Cause & Solution)?**
  - Standardized all showcase surfaces, hairlines, and ink on Obsidian CSS variables in `src/index.css` (`var(--bg)`, `var(--surface)`, `var(--surface-2)`, `var(--line)`, `var(--fg)`, `var(--accent)`, `var(--accent-sec)`) and `.type-*` typography classes (`.type-section-display`, `.type-telemetry-tag`, `.type-body-readable`). Enforced via `npm run qa:showcase`.
* **3. What is the key lesson (Key Insight)?**
  - Inline hexes and ad-hoc Tailwind color/font classes silently bypass theme token updates and break cross-chapter visual cohesion.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - Forbid hardcoded legacy hex colors (`#0A0C14`, `#1F1F2E`, `#05050A`, `#050506`), `text-slate-*`, and ad-hoc heading/tag sizes in showcase TSX. Always use CSS variables and `.type-*` classes from `src/index.css`.

### 🛑 CASE 09: GSAP `pin` VS. DYNAMIC HEIGHT & STICKY TRAPS (Updated: 2026-12-17)
* **1. What was the problem (Visual / Technical Defect)?**
  - Placing `GsapScrollStage` with `pin={true}` below dynamically resizing sections caused stale `ScrollTrigger` pin offsets, duplicate section appearances during downward scroll, and trailing black voids. Additionally, attaching `data-gsap-stage="hero"` inside a `sticky` scroll-scrubbed stage forced `opacity: 0.25` / `scale: 0.9` on initial entry, leaving dim first-roll frames and empty trailing space.
* **2. How was it resolved (Root Cause & Solution)?**
  - Added `ResizeObserver`-backed `ScrollTrigger.refresh()` synchronization on dynamic-height sections (`CharacterCastSection` / `KeepsakeBannerSuite`) and removed `data-gsap-stage="hero"` from `sticky` progress-only stages (`pin={false}`), reserving `data-gsap-stage="hero"` for non-sticky `GsapScrollStage` chapters.
* **3. What is the key lesson (Key Insight)?**
  - GSAP `ScrollTrigger` caches document coordinates; any upstream height mutation invalidates downstream pins unless refreshed, and `sticky` containers already control their own viewport dwell without `hero` entry attenuation.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - Never place `GsapScrollStage` with `pin={true}` below a dynamically resizing component without a `ResizeObserver` triggering `ScrollTrigger.refresh()`. Never attach `data-gsap-stage="hero"` inside a `sticky` (`sticky top-` / `lg:sticky`) scroll-scrubbed stage.

### 🛑 CASE 10: BIDIRECTIONAL VIEWPORT-ANCHORED UNSEAL (Updated: 2026-12-17)
* **1. What was the problem (Visual / Technical Defect)?**
  - Scroll-triggered expand/collapse components measured tall outer section headers instead of the target box itself, causing premature or stuck unsealing, flickering near the bottom HUD, and failure to re-seal when scrolling back up.
* **2. How was it resolved (Root Cause & Solution)?**
  - Anchored `getBoundingClientRect()` measurements directly to the target container box with explicit viewport hysteresis: expand only once the target box is clearly inside focal view above the bottom HUD, and collapse cleanly on reverse scroll.
* **3. What is the key lesson (Key Insight)?**
  - Outer section wrappers have different vertical bounds than the interactive artifact inside them; without target-box measurement and hysteresis, scroll direction reversals cause state thrashing.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - Scroll-triggered expand/collapse components MUST measure `getBoundingClientRect()` on the target box itself (never tall outer section headers) and implement hysteresis for clean bidirectional expand/collapse.

### 🛑 CASE 11: NATIVE `<video>` 3D CYLINDER VS. WEBGL CORS (Updated: 2026-12-17)
* **1. What was the problem (Visual / Technical Defect)?**
  - WebGL `texImage2D` video textures and `<video crossOrigin="anonymous">` tags failed with tainted canvas / CORS security errors on external streams lacking `Access-Control-Allow-Origin` headers, resulting in black frames in the 3D Cinema Lobby.
* **2. How was it resolved (Root Cause & Solution)?**
  - Replaced WebGL video textures with native `<video>` elements positioned via CSS 3D transforms (`perspective`, `transform-style: preserve-3d`, `backface-visibility: hidden`) in `CinemaCylinderLobby`, and removed `crossOrigin="anonymous"` from external streams.
* **3. What is the key lesson (Key Insight)?**
  - Native `<video>` in CSS 3D renders hardware-accelerated streams without requiring CORS headers for pixel readback, whereas WebGL `texImage2D` enforces strict CORS tainting.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - Multi-video 3D lobbies MUST use native `<video>` + CSS 3D (`perspective`, `backface-visibility: hidden`) instead of WebGL `texImage2D`; never attach `crossOrigin="anonymous"` to external streams lacking CORS headers.

### 🛑 CASE 12: UNIFIED `EditorialMixText` WEIGHT/COLOR & PURPLE TOKEN DRIFT (Updated: 2026-12-17)
* **1. What was the problem (Visual / Technical Defect)?**
  - Two different `EditorialMixText` implementations were mixed on the same showcase page: `src/components/showcase/EditorialMixText.tsx` rendered `*...*` as white `Newsreader 300` italic and `**...**` as `#5322FF`, while `src/sub_assemblies/motion/EditorialMixText.tsx` fell back to `#8B6EFF` (because `--cap-accent-editorial` was undefined in `src/index.css`) and inherited `600`/`700` `fontWeight` from parent headings.
* **2. How was it resolved (Root Cause & Solution)?**
  - Mapped `--cap-accent-editorial`, `--cap-accent-secondary`, and `--cap-accent-light` to `var(--accent)` (`#5322FF`) in `src/index.css`, explicitly set `fontWeight: 300` on `Newsreader` italic runs in `src/sub_assemblies/motion/EditorialMixText.tsx`, migrated all showcase chapters (including `CharacterCastSection.tsx`) to the single unified `sub_assemblies/motion/EditorialMixText`, and upgraded `qa:showcase` + `probe:showcase` to enforce `rgb(83, 34, 255)` + `fontWeight: 300`.
* **3. What is the key lesson (Key Insight)?**
  - Undefined `--cap-*` CSS variables silently fall back to hardcoded component defaults, and italic `<em>`/`<span>` runs inside bold display headings inherit `fontWeight` unless explicitly locked to `300`.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - All showcase chapters MUST import `EditorialMixText` exclusively from `sub_assemblies/motion/EditorialMixText`, never mix `#8B6EFF`/`#7A54FF` with `var(--accent)` (`#5322FF`), and pass `qa:showcase` + `probe:showcase` editorial checks (`rgb(83, 34, 255)`, `fontWeight: 300`).

### 🛑 CASE 13: DUPLICATE / PER-PROJECT PDF GENERATOR DRIFT (Updated: 2026-12-18)
* **1. What was the problem (Visual / Technical Defect)?**
  - `scripts/` accumulated 4 separate PDF scripts (`generate_storyboard_pdf.py`, `generate-meritz-pdf.js`, `generate-meritz-pdf.py`, and `generate_universal_storyboard_pdf.py`), causing AI agents to pick legacy scripts or invent duplicate per-project PDF generators during handover.
* **2. How was it resolved (Root Cause & Solution)?**
  - Archived the 3 legacy PDF scripts into `scripts/_legacy/`, pointed `build:pdf` in `package.json` to `python3 scripts/generate_universal_storyboard_pdf.py`, and wired `scripts/onboard-project.ts` to auto-run `npm run build:pdf:project -- <project-id> --out public/downloads/<project-id>/<project-id>_Storyboard_Master.pdf` and bind `downloads.storyboardPdf` whenever no `.pdf` is provided in `handover/`.
* **3. What is the key lesson (Key Insight)?**
  - Leaving legacy or project-specific generators in `scripts/` invites agent drift and fragmented deliverable styling.
* **4. What is the non-negotiable rule for future tasks (Golden Rule)?**
  - `scripts/generate_universal_storyboard_pdf.py` (`npm run build:pdf:project -- <project-id>`) is the **sole authorized Storyboard PDF generator**. Creating per-project PDF scripts or invoking `scripts/_legacy/` is strictly forbidden.





