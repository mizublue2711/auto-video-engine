// scripts/onboard-project.ts
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT_DIR = process.cwd();
const PAGES_MAX_BYTES = 25 * 1024 * 1024; // 25 MiB Cloudflare Pages limit

// Usage: npm run onboard:project -- <source-dir> <project-id> [--force] [--clean] [--skip-r2] [--set-default] [--branch[=<name>]] [--folder=<Name>]
const rawArgs = process.argv.slice(2);
const SKIP_R2 = rawArgs.includes('--skip-r2');
const FORCE = rawArgs.includes('--force');
const CLEAN = rawArgs.includes('--clean');
const SET_DEFAULT = rawArgs.includes('--set-default');
const branchFlag = rawArgs.find((a) => a === '--branch' || a.startsWith('--branch='));
const folderFlag = rawArgs.find((a) => a.startsWith('--folder='));
const args = rawArgs.filter((a) => !a.startsWith('--'));

const SOURCE_DIR = args[0] ? path.resolve(args[0]) : '';
const PROJECT_ID = args[1] ? args[1].toLowerCase().replace(/[^a-z0-9-]/g, '-') : '';
const toPascalCase = (id: string) =>
  id
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
const CHARACTER_FOLDER = folderFlag
  ? folderFlag.split('=')[1].trim()
  : toPascalCase(PROJECT_ID);
const TARGET_BRANCH = branchFlag
  ? branchFlag.includes('=')
    ? branchFlag.split('=')[1].trim()
    : `feat/project-${PROJECT_ID}`
  : '';

const R2_BUCKET = process.env.R2_BUCKET || 'agent-image-storage';
const R2_PUBLIC_BASE_URL =
  process.env.R2_PUBLIC_BASE_URL || 'https://pub-b61e4ba5294d47b594f0d427db0aa7b5.r2.dev';

  if (!SOURCE_DIR || !PROJECT_ID || !fs.existsSync(SOURCE_DIR)) {
    console.error(
      '❌ Usage: npm run onboard:project -- <source-dir> <project-id> [--force] [--clean] [--skip-r2] [--set-default] [--branch[=<name>]] [--folder=<PascalName>]'
    );
    process.exit(1);
  }

function ensureProjectBranch(branchName: string) {
  if (!branchName) return;
  console.log(`\n🌿 [GIT] Ensuring isolated project branch: ${branchName}`);
  let exists = false;
  try {
    execSync(`git rev-parse --verify "${branchName}"`, {
      cwd: ROOT_DIR,
      stdio: 'ignore',
    });
    exists = true;
  } catch {
    exists = false;
  }

  try {
    if (exists) {
      execSync(`git checkout "${branchName}"`, { cwd: ROOT_DIR, stdio: 'inherit' });
    } else {
      execSync(`git checkout -b "${branchName}"`, { cwd: ROOT_DIR, stdio: 'inherit' });
    }
    console.log(`✅ [GIT] Active branch: ${branchName}`);
  } catch (err) {
    console.error(`🚨 [GIT FAILED] Could not switch to branch ${branchName}: ${(err as Error).message}`);
    process.exit(1);
  }
}

const sanitizeName = (name: string) => name.trim().replace(/\s+/g, '_');

function formatFileSize(filePath: string): string {
  const bytes = fs.statSync(filePath).size;
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

type DetectedAspectRatio = '16:9' | '9:16' | '1:1';

function classifyAspectRatio(width: number, height: number): DetectedAspectRatio {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return '16:9';
  }
  const ratio = width / height;
  if (ratio < 0.8) return '9:16';
  if (ratio > 1.25) return '16:9';
  return '1:1';
}

function detectAspectRatio(configPath: string, masterMp4Path?: string): DetectedAspectRatio {
  if (fs.existsSync(configPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      const rawRatio = cfg?.specs?.aspect_ratio ?? cfg?.aspectRatio ?? cfg?.aspect_ratio;
      if (rawRatio === '16:9' || rawRatio === '9:16' || rawRatio === '1:1') {
        return rawRatio;
      }
      const w = Number(cfg?.specs?.width ?? cfg?.runtime?.width ?? cfg?.width);
      const h = Number(cfg?.specs?.height ?? cfg?.runtime?.height ?? cfg?.height);
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        return classifyAspectRatio(w, h);
      }
    } catch {
      // Ignore malformed config.json and fall back to ffprobe
    }
  }

  if (masterMp4Path && fs.existsSync(masterMp4Path)) {
    try {
      const out = execSync(
        `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "${masterMp4Path}"`,
        { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] }
      ).trim();
      const match = out.match(/(\d+)x(\d+)/);
      if (match) {
        return classifyAspectRatio(Number(match[1]), Number(match[2]));
      }
    } catch {
      // ffprobe unavailable or failed; default to 16:9
    }
  }

  return '16:9';
}

function readImageDimensions(
  filePath: string
): { width: number; height: number; viewBox: string; ratio: string } | null {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.svg') {
      const text = fs.readFileSync(filePath, 'utf-8');
      const vbMatch = text.match(/viewBox\s*=\s*["']\s*([-\d.]+)\s+([-\d.]+)\s+([\d.]+)\s+([\d.]+)\s*["']/i);
      if (vbMatch) {
        const w = Math.round(parseFloat(vbMatch[3]));
        const h = Math.round(parseFloat(vbMatch[4]));
        if (w > 0 && h > 0) {
          const d = gcd(w, h);
          return {
            width: w,
            height: h,
            viewBox: `${vbMatch[1]} ${vbMatch[2]} ${vbMatch[3]} ${vbMatch[4]}`,
            ratio: `${w / d}:${h / d}`,
          };
        }
      }
      const wMatch = text.match(/\bwidth\s*=\s*["']([\d.]+)/i);
      const hMatch = text.match(/\bheight\s*=\s*["']([\d.]+)/i);
      if (wMatch && hMatch) {
        const w = Math.round(parseFloat(wMatch[1]));
        const h = Math.round(parseFloat(hMatch[1]));
        if (w > 0 && h > 0) {
          const d = gcd(w, h);
          return { width: w, height: h, viewBox: `0 0 ${w} ${h}`, ratio: `${w / d}:${h / d}` };
        }
      }
      return null;
    }

    const buf = fs.readFileSync(filePath);
    let width = 0;
    let height = 0;

    if (ext === '.png' && buf.length >= 24 && buf.toString('ascii', 1, 4) === 'PNG') {
      width = buf.readUInt32BE(16);
      height = buf.readUInt32BE(20);
    } else if ((ext === '.jpg' || ext === '.jpeg') && buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        const segLen = buf.readUInt16BE(offset + 2);
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          height = buf.readUInt16BE(offset + 5);
          width = buf.readUInt16BE(offset + 7);
          break;
        }
        offset += 2 + segLen;
      }
    } else if (ext === '.webp' && buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buf.length >= 30) {
        width = 1 + buf.readUIntLE(24, 3);
        height = 1 + buf.readUIntLE(27, 3);
      } else if (chunk === 'VP8 ' && buf.length >= 30) {
        width = buf.readUInt16LE(26) & 0x3fff;
        height = buf.readUInt16LE(28) & 0x3fff;
      } else if (chunk === 'VP8L' && buf.length >= 25) {
        const b0 = buf[21];
        const b1 = buf[22];
        const b2 = buf[23];
        const b3 = buf[24];
        width = 1 + (((b1 & 0x3f) << 8) | b0);
        height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      }
    }

    if (width > 0 && height > 0) {
      const d = gcd(width, height);
      return {
        width,
        height,
        viewBox: `0 0 ${width} ${height}`,
        ratio: `${width / d}:${height / d}`,
      };
    }
  } catch {
    // Fallback to null if header cannot be parsed
  }
  return null;
}

function autoDetectHeroRigSheets(characterFiles: string[], projectFolder: string) {
  const definitions = [
    {
      pattern: /turn_?around/i,
      id: 'hero-turnaround',
      name: {
        en: 'Hero 3-View Turnaround',
        vi: 'Bảng Xoay 3 Góc Nhân Vật Chính',
        kr: '메인 캐릭터 3면 턴어라운드',
      },
      roleTag: {
        en: 'SHEET 01 // 3-VIEW TURNAROUND',
        vi: 'SHEET 01 // 3-VIEW TURNAROUND',
        kr: 'SHEET 01 // 3-VIEW TURNAROUND',
      },
      structure: {
        en: 'Front, 3/4, and side orthographic turnaround sheet',
        vi: 'Bảng thiết kế 3 góc nhìn: chính diện, 3/4 và góc nghiêng',
        kr: '정면, 3/4, 측면 3면 오소그래픽 턴어라운드 시트',
      },
    },
    {
      pattern: /expression/i,
      id: 'hero-expressions',
      name: {
        en: 'Hero 4-Expression Sheet',
        vi: 'Bảng 4 Biểu Cảm Nhân Vật Chính',
        kr: '메인 캐릭터 4종 표정 시트',
      },
      roleTag: {
        en: 'SHEET 02 // 4 EXPRESSIONS',
        vi: 'SHEET 02 // 4 EXPRESSIONS',
        kr: 'SHEET 02 // 4 EXPRESSIONS',
      },
      structure: {
        en: '4 locked facial expression states for dialogue and reaction beats',
        vi: '4 trạng thái biểu cảm khuôn mặt khóa chuẩn cho thoại & phản ứng',
        kr: '대사 및 리액션 비트용 4종 고정 표정 세트',
      },
    },
    {
      pattern: /pose/i,
      id: 'hero-pose',
      name: {
        en: 'Hero 4-Action Pose Sheet',
        vi: 'Bảng 4 Tư Thế Hành Động',
        kr: '메인 캐릭터 4종 액션 포즈 시트',
      },
      roleTag: {
        en: 'SHEET 03 // 4 ACTION POSES',
        vi: 'SHEET 03 // 4 ACTION POSES',
        kr: 'SHEET 03 // 4 ACTION POSES',
      },
      structure: {
        en: '4 dynamic action silhouettes preserving canonical proportions',
        vi: '4 tư thế hành động giữ nguyên tỷ lệ cơ thể chuẩn',
        kr: '표준 신체 비율을 유지하는 4종 다이나믹 액션 포즈',
      },
    },
  ];

  const detected: Record<string, unknown>[] = [];
  for (const def of definitions) {
    const matchPath = characterFiles.find((f) => def.pattern.test(path.basename(f)));
    if (!matchPath) continue;
    const fileName = path.basename(matchPath);
    const dims = readImageDimensions(matchPath);
    const metricsStr = dims ? `${dims.width}×${dims.height} px` : 'Canonical Sheet';
    const ratioStr = dims ? dims.ratio : '16:9';
    const viewBoxStr = dims ? dims.viewBox : '0 0 1920 1080';

    detected.push({
      id: def.id,
      name: def.name,
      roleTag: def.roleTag,
      fileName,
      fileSize: formatFileSize(matchPath),
      ratio: ratioStr,
      svgUrl: `/characters/${projectFolder}/${fileName}`,
      viewBox: viewBoxStr,
      specs: {
        en: {
          structure: def.structure.en,
          metrics: metricsStr,
          ratioBreakdown: `Aspect ${ratioStr} • Auto-measured from handover sheet`,
          groundContact: 'Locked baseline alignment',
        },
        vi: {
          structure: def.structure.vi,
          metrics: metricsStr,
          ratioBreakdown: `Tỷ lệ ${ratioStr} • Đo tự động từ bảng handover`,
          groundContact: 'Khóa chuẩn trục tiếp đất',
        },
        kr: {
          structure: def.structure.kr,
          metrics: metricsStr,
          ratioBreakdown: `비율 ${ratioStr} • 핸드오버 시트 자동 측정`,
          groundContact: '기준 지면 접지 고정',
        },
      },
    });
  }

  return detected;
}

const BRAND_LOGO_EXTENSIONS = ['.svg', '.png', '.webp'];

function autoDetectAndStageBrandLogo(
  handoverRoot: string,
  assetsDir: string,
  projectId: string,
  fallbackAlt: string
): { src: string; alt: string } | null {
  const candidates: { absPath: string; score: number }[] = [];

  const scoreCandidate = (filePath: string, fromBrandDir: boolean): number => {
    const base = path.basename(filePath).toLowerCase();
    let score = fromBrandDir ? 10 : 0;
    if (base.endsWith('.svg')) score += 5;
    else if (base.endsWith('.png')) score += 3;
    else if (base.endsWith('.webp')) score += 2;
    if (/(_wh|white|light)/i.test(base)) score += 2;
    if (/logo/i.test(base)) score += 4;
    return score;
  };

  const scanDir = (dir: string, fromBrandDir: boolean) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const lower = entry.name.toLowerCase();
      if (!BRAND_LOGO_EXTENSIONS.some((ext) => lower.endsWith(ext))) continue;
      if (!fromBrandDir && !/logo/i.test(lower)) continue;
      const absPath = path.join(dir, entry.name);
      candidates.push({ absPath, score: scoreCandidate(absPath, fromBrandDir) });
    }
  };

  scanDir(path.join(handoverRoot, 'brand'), true);
  scanDir(path.join(handoverRoot, 'logo'), true);
  scanDir(handoverRoot, false);
  scanDir(path.join(handoverRoot, 'assets'), false);
  scanDir(path.join(handoverRoot, 'assets', 'logo'), true);

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.score - a.score);
  const chosen = candidates[0].absPath;
  const cleanName = sanitizeName(path.basename(chosen));
  const destDir = path.join(assetsDir, 'logo');
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(chosen, path.join(destDir, cleanName));

  return {
    src: `/assets/${projectId}/logo/${cleanName}`,
    alt: fallbackAlt,
  };
}

function copyMatchingFiles(
  srcDir: string,
  destDir: string,
  extensions: string[],
  excludeDirs: string[] = []
): string[] {
  const copied: string[] = [];
  if (!fs.existsSync(srcDir)) return copied;
  fs.mkdirSync(destDir, { recursive: true });

  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    if (entry.isDirectory()) {
      if (!excludeDirs.includes(entry.name)) {
        copied.push(...copyMatchingFiles(srcPath, destDir, extensions, excludeDirs));
      }
    } else if (extensions.some((ext) => entry.name.toLowerCase().endsWith(ext))) {
      const cleanName = sanitizeName(entry.name);
      const destPath = path.join(destDir, cleanName);
      fs.copyFileSync(srcPath, destPath);
      copied.push(destPath);
    }
  }
  return copied;
}

function runGate(label: string, cmd: string) {
  console.log(`\n🔍 [GATE] ${label}...`);
  try {
    execSync(cmd, { stdio: 'inherit', cwd: ROOT_DIR });
  } catch {
    console.error(`🚨 [FAILED] Aborted at gate: ${label}`);
    process.exit(1);
  }
}

async function uploadToR2AndVerify(localFilePath: string, objectKey?: string): Promise<string> {
  const fileName = path.basename(localFilePath);
  const resolvedKey = objectKey || `${PROJECT_ID}/${fileName}`;
  const r2Target = `${R2_BUCKET}/${resolvedKey}`;
  const publicUrl = `${R2_PUBLIC_BASE_URL.replace(/\/$/, '')}/${resolvedKey}`;

  runGate(
    `Cloudflare R2 Upload (${fileName})`,
    `npx wrangler r2 object put "${r2Target}" --file "${localFilePath}" --content-type video/mp4 --remote`
  );

  console.log(`🌐 [VERIFY CDN] Checking HTTP 200 OK at: ${publicUrl}`);
  try {
    const res = await fetch(publicUrl, { method: 'HEAD' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    console.log(`✅ [CDN LIVE] ${publicUrl} (${res.status} OK)`);
  } catch (err) {
    console.error(`🚨 [CDN ERROR] Failed to verify R2 object: ${(err as Error).message}`);
    process.exit(1);
  }

  return publicUrl;
}

async function main() {
  console.log(`🚀 Onboarding project [${PROJECT_ID}] from: ${SOURCE_DIR}`);

  if (TARGET_BRANCH) {
    ensureProjectBranch(TARGET_BRANCH);
  }

  const siteConfigDir = path.join(ROOT_DIR, 'site-configs', PROJECT_ID);
  const downloadsDir = path.join(ROOT_DIR, 'public', 'downloads', PROJECT_ID);
  const assetsDir = path.join(ROOT_DIR, 'public', 'assets', PROJECT_ID);
  const storyboardDir = path.join(ROOT_DIR, 'public', 'storyboard', PROJECT_ID);
  const charactersDir = path.join(ROOT_DIR, 'public', 'characters', CHARACTER_FOLDER);

  if (CLEAN) {
    console.log(`🧹 [--clean] Removing stale public assets for [${PROJECT_ID}]...`);
    for (const dir of [downloadsDir, assetsDir, storyboardDir, charactersDir]) {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  }

  const handoverRoot =
    ['handover', 'deliverables', 'out']
      .map((sub) => path.join(SOURCE_DIR, sub))
      .find((p) => fs.existsSync(p)) || SOURCE_DIR;

  const videos = copyMatchingFiles(handoverRoot, downloadsDir, ['.mp4'], ['behind_the_seams']);
  const docsAndZips = copyMatchingFiles(handoverRoot, downloadsDir, ['.pdf', '.zip']);
  const hasHandoverPdf = docsAndZips.some((p) => p.toLowerCase().endsWith('.pdf'));
  const autoPdfOutPath = `public/downloads/${PROJECT_ID}/${PROJECT_ID}_Storyboard_Master.pdf`;
  const autoPdfRelUrl = `/downloads/${PROJECT_ID}/${PROJECT_ID}_Storyboard_Master.pdf`;
  const svgs = copyMatchingFiles(path.join(handoverRoot, 'assets'), assetsDir, ['.svg']);
  const plates = copyMatchingFiles(path.join(handoverRoot, 'storyboard'), storyboardDir, [
    '.png',
    '.jpg',
    '.svg',
  ]);
  const characterFiles = copyMatchingFiles(path.join(handoverRoot, 'characters'), charactersDir, [
    '.svg',
    '.png',
    '.jpg',
    '.jpeg',
    '.webp',
  ]);

  const srcConfig = path.join(handoverRoot, 'config.json');
  if (fs.existsSync(srcConfig)) {
    fs.mkdirSync(siteConfigDir, { recursive: true });
    fs.copyFileSync(srcConfig, path.join(siteConfigDir, 'config.json'));
  }

  // Detect orientation before Gate 1 unlinks local master MP4s after R2 upload
  const detectedAspectRatio = detectAspectRatio(srcConfig, videos[0]);
  console.log(`📐 [ORIENTATION] Detected aspectRatio: ${detectedAspectRatio}`);

function collectMatchingFiles(
  srcDir: string,
  extensions: string[],
  baseDir: string = srcDir
): { absPath: string; relPath: string }[] {
  const results: { absPath: string; relPath: string }[] = [];
  if (!fs.existsSync(srcDir)) return results;

  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const absPath = path.join(srcDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMatchingFiles(absPath, extensions, baseDir));
    } else if (extensions.some((ext) => entry.name.toLowerCase().endsWith(ext))) {
      const relDir = path.relative(baseDir, srcDir);
      const cleanName = sanitizeName(entry.name);
      const relPath = relDir ? path.join(relDir, cleanName) : cleanName;
      results.push({ absPath, relPath: relPath.split(path.sep).join('/') });
    }
  }
  return results;
}

function copyMatchingFilesRelative(
  srcDir: string,
  destDir: string,
  extensions: string[]
): string[] {
  const copied: string[] = [];
  for (const { absPath, relPath } of collectMatchingFiles(srcDir, extensions)) {
    const destPath = path.join(destDir, relPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.copyFileSync(absPath, destPath);
    copied.push(destPath);
  }
  return copied;
}

  const btsSrcDir = path.join(handoverRoot, 'behind_the_seams');
  const btsDestDir = path.join(assetsDir, 'behind_the_seams');
  const btsImages = copyMatchingFilesRelative(btsSrcDir, btsDestDir, [
    '.png',
    '.jpg',
    '.jpeg',
    '.webp',
    '.svg',
  ]);
  const btsVideos = collectMatchingFiles(btsSrcDir, ['.mp4']);

  console.log(
    `📦 Staged: ${videos.length} Master MP4, ${btsVideos.length} BTS MP4, ${docsAndZips.length} PDF/ZIP, ${svgs.length} SVG, ${plates.length} Storyboard plates, ${characterFiles.length} Character files, ${btsImages.length} BTS images.`
  );

  // GATE 1: Audio Gatekeeper & Cloudflare R2 upload (Master MP4s)
  const uploadedVideoUrls: string[] = [];
  const btsUrlMap = new Map<string, string>();
  for (const mp4 of videos) {
    runGate(
      `Audio Gatekeeper (${path.basename(mp4)})`,
      `bash scripts/verify_audio_gatekeeper.sh "${mp4}"`
    );

    if (!SKIP_R2) {
      const cdnUrl = await uploadToR2AndVerify(mp4);
      uploadedVideoUrls.push(cdnUrl);

      fs.unlinkSync(mp4);
      console.log(`🧹 Removed local master ${path.basename(mp4)} from public/ after R2 verification.`);
    }
  }

  // Upload behind_the_seams/**/*.mp4 directly to R2 (skip Audio Gatekeeper for silent/B-roll clips)
  for (const { absPath, relPath } of btsVideos) {
    if (!SKIP_R2) {
      const objectKey = `${PROJECT_ID}/behind_the_seams/${relPath}`;
      const cdnUrl = await uploadToR2AndVerify(absPath, objectKey);
      uploadedVideoUrls.push(cdnUrl);
      btsUrlMap.set(`behind_the_seams/${relPath}`, cdnUrl);
      btsUrlMap.set(relPath, cdnUrl);
      btsUrlMap.set(path.basename(relPath), cdnUrl);

      const localBtsCopy = path.join(btsDestDir, relPath);
      if (fs.existsSync(localBtsCopy)) {
        fs.unlinkSync(localBtsCopy);
      }
    } else {
      const destPath = path.join(btsDestDir, relPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(absPath, destPath);
      const localUrl = `/assets/${PROJECT_ID}/behind_the_seams/${relPath}`;
      btsUrlMap.set(`behind_the_seams/${relPath}`, localUrl);
      btsUrlMap.set(relPath, localUrl);
      btsUrlMap.set(path.basename(relPath), localUrl);
    }
  }

  // Generate src/data/projects/<project-id>.ts from handover/showcase.json (or stub fallback)
  const projectTsDir = path.join(ROOT_DIR, 'src', 'data', 'projects');
  const projectTsPath = path.join(projectTsDir, `${PROJECT_ID}.ts`);
  const varName = `${PROJECT_ID.toUpperCase().replace(/-/g, '_')}_PROJECT_DATA`;
  const primaryMp4Url =
    uploadedVideoUrls[0] ||
    (videos[0] ? `/downloads/${PROJECT_ID}/${path.basename(videos[0])}` : '');

  const showcaseJsonPath = path.join(handoverRoot, 'showcase.json');
  const rewriteAssetPath = (val: string): string => {
    if (!val || /^https?:\/\//i.test(val)) return val;
    const clean = val.replace(/^\.\//, '');
    if (clean.startsWith('characters/')) {
      return `/characters/${CHARACTER_FOLDER}/${sanitizeName(path.basename(clean))}`;
    }
    if (clean.startsWith('storyboard/')) {
      return `/storyboard/${PROJECT_ID}/${clean.slice('storyboard/'.length)}`;
    }
    if (clean.startsWith('downloads/')) {
      return `/downloads/${PROJECT_ID}/${clean.slice('downloads/'.length)}`;
    }
    if (clean.startsWith('behind_the_seams/')) {
      const mapped = btsUrlMap.get(clean) || btsUrlMap.get(path.basename(clean));
      if (mapped) return mapped;
      return `/assets/${PROJECT_ID}/${clean}`;
    }
    if (clean.startsWith('brand/')) {
      return `/assets/${PROJECT_ID}/logo/${sanitizeName(path.basename(clean))}`;
    }
    if (clean.startsWith('assets/')) {
      return `/assets/${PROJECT_ID}/${clean.slice('assets/'.length)}`;
    }
    return val;
  };

  const autoDetectedRigs = autoDetectHeroRigSheets(characterFiles, CHARACTER_FOLDER);
  if (autoDetectedRigs.length > 0) {
    console.log(
      `🦸 [HERO SCANNER] Auto-detected ${autoDetectedRigs.length} character rig sheet(s): ${autoDetectedRigs
        .map((r) => String(r.id))
        .join(', ')}`
    );
  }

  const autoDetectedBrandLogo = autoDetectAndStageBrandLogo(
    handoverRoot,
    assetsDir,
    PROJECT_ID,
    PROJECT_ID.toUpperCase().replace(/-/g, ' ')
  );
  if (autoDetectedBrandLogo) {
    console.log(`🏷️ [BRAND LOGO] Staged & detected: ${autoDetectedBrandLogo.src}`);
  }

  const shouldWriteProjectTs = FORCE || !fs.existsSync(projectTsPath);

  if (!shouldWriteProjectTs) {
    console.log(
      `🛡️ [PRESERVED] Existing src/data/projects/${PROJECT_ID}.ts kept (pass --force to overwrite).`
    );
  } else if (fs.existsSync(projectTsDir) && fs.existsSync(showcaseJsonPath)) {
    const rawShowcase = JSON.parse(fs.readFileSync(showcaseJsonPath, 'utf-8'));

    const rewriteDeep = (node: unknown): unknown => {
      if (typeof node === 'string') return rewriteAssetPath(node);
      if (Array.isArray(node)) return node.map(rewriteDeep);
      if (node && typeof node === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
          out[k] = rewriteDeep(v);
        }
        return out;
      }
      return node;
    };

    const rewritten = rewriteDeep(rawShowcase) as Record<string, any>;
    rewritten.id = rewritten.id || PROJECT_ID;
    rewritten.createdAt = rewritten.createdAt || new Date().toISOString().slice(0, 10);
    if (!rewritten.aspectRatio) {
      rewritten.aspectRatio = detectedAspectRatio;
    }

    if (
      (!rewritten.brandLogo || !rewritten.brandLogo.src) &&
      autoDetectedBrandLogo
    ) {
      rewritten.brandLogo = {
        src: autoDetectedBrandLogo.src,
        alt: rewritten.client || rewritten.title || autoDetectedBrandLogo.alt,
      };
    }

    if (
      (!Array.isArray(rewritten.characterCastRigs) || rewritten.characterCastRigs.length === 0) &&
      autoDetectedRigs.length > 0
    ) {
      rewritten.characterCastRigs = autoDetectedRigs;
    }

    if (rewritten.video && typeof rewritten.video === 'object') {
      const vUrl = rewritten.video.mp4Url;
      if (!vUrl || !/^https?:\/\//i.test(vUrl)) {
        rewritten.video.mp4Url = primaryMp4Url || rewriteAssetPath(vUrl || '');
      }
    }
    if (rewritten.downloads && typeof rewritten.downloads === 'object') {
      const dUrl = rewritten.downloads.mp4Master;
      if (!dUrl || !/^https?:\/\//i.test(dUrl)) {
        rewritten.downloads.mp4Master = primaryMp4Url || rewriteAssetPath(dUrl || '');
      }
      if (!hasHandoverPdf) {
        rewritten.downloads.storyboardPdf = autoPdfRelUrl;
      }
    }
    if (Array.isArray(rewritten.lobbyClips)) {
      rewritten.lobbyClips = rewritten.lobbyClips.map((clip: Record<string, any>) => ({
        ...clip,
        videoUrl:
          btsUrlMap.get(String(clip.videoUrl || '').replace(/^\.\//, '')) ||
          btsUrlMap.get(path.basename(String(clip.videoUrl || ''))) ||
          rewriteAssetPath(String(clip.videoUrl || '')),
        posterUrl: rewriteAssetPath(String(clip.posterUrl || '')),
      }));
    }

    const tsContent = `// src/data/projects/${PROJECT_ID}.ts
import { ProjectComprehensive } from '../types';

export const ${varName}: ProjectComprehensive = ${JSON.stringify(rewritten, null, 2)};
`;
    fs.writeFileSync(projectTsPath, tsContent, 'utf-8');
    console.log(
      `📝 ${FORCE ? 'Overwrote (--force)' : 'Generated'} ProjectComprehensive from showcase.json: src/data/projects/${PROJECT_ID}.ts`
    );
  } else if (fs.existsSync(projectTsDir)) {
    const stubPayload: Record<string, unknown> = {
      id: PROJECT_ID,
      createdAt: new Date().toISOString().slice(0, 10),
      title: PROJECT_ID,
      aspectRatio: detectedAspectRatio,
      video: {
        type: 'mp4-direct',
        mp4Url: primaryMp4Url,
        durationInFrames: 720,
        fps: 24,
      },
    };
    if (autoDetectedBrandLogo) {
      stubPayload.brandLogo = autoDetectedBrandLogo;
    }
    if (autoDetectedRigs.length > 0) {
      stubPayload.characterCastRigs = autoDetectedRigs;
    }
    const stubContent = `import { ProjectComprehensive } from '../types';

// TODO: Populate all 10 ProjectComprehensive blocks for ${PROJECT_ID}
export const ${varName}: Partial<ProjectComprehensive> = ${JSON.stringify(stubPayload, null, 2)};
`;
    fs.writeFileSync(projectTsPath, stubContent, 'utf-8');
    console.log(`📝 Created stub: src/data/projects/${PROJECT_ID}.ts`);
  }

  // Auto-register in src/data/projects/index.ts (avoiding duplicates)
  const indexTsPath = path.join(projectTsDir, 'index.ts');
  if (fs.existsSync(indexTsPath) && fs.existsSync(projectTsPath)) {
    let indexContent = fs.readFileSync(indexTsPath, 'utf-8');
    const importLine = `import { ${varName} } from './${PROJECT_ID}';`;
    const exportLine = `export { ${varName} } from './${PROJECT_ID}';`;

    if (!indexContent.includes(importLine)) {
      indexContent = indexContent.replace(
        /(import \{ [^}]+ \} from '\.\/[^']+';\r?\n)(?!import \{)/,
        `$1${importLine}\n`
      );
    }
    if (!indexContent.includes(exportLine)) {
      indexContent = indexContent.replace(
        /(export \{ [^}]+ \} from '\.\/[^']+';\r?\n)(?!export \{)/,
        `$1${exportLine}\n`
      );
    }
    if (!new RegExp(`\\b${varName}\\b`).test(indexContent.split('RAW_PROJECTS')[1] || '')) {
      indexContent = indexContent.replace(
        /(const RAW_PROJECTS:\s*ProjectComprehensive\[\]\s*=\s*\[\r?\n)/,
        `$1  ${varName},\n`
      );
    }
    if (SET_DEFAULT) {
      indexContent = indexContent.replace(
        /(export const DEFAULT_PROJECT_ID:\s*string\s*\|\s*null\s*=\s*)([^;]+);/,
        `$1'${PROJECT_ID}';`
      );
    }
    fs.writeFileSync(indexTsPath, indexContent, 'utf-8');
    console.log(
      `🔗 Registered ${varName} in src/data/projects/index.ts${SET_DEFAULT ? ` (pinned as DEFAULT_PROJECT_ID)` : ''}`
    );
  }

  // Auto-generate Universal Storyboard PDF if no .pdf was provided in handover/
  if (!hasHandoverPdf && fs.existsSync(projectTsPath)) {
    const tsSource = fs.readFileSync(projectTsPath, 'utf-8');
    if (tsSource.includes('productionBlueprint')) {
      runGate(
        `Universal Storyboard PDF (${PROJECT_ID})`,
        `npm run build:pdf:project -- ${PROJECT_ID} --out ${autoPdfOutPath}`
      );
    } else {
      console.log(
        `⚠️ [PDF SKIPPED] ${projectTsPath} has no productionBlueprint yet; run "npm run build:pdf:project -- ${PROJECT_ID} --out ${autoPdfOutPath}" after populating it.`
      );
    }
  }

  // GATES 2-5: Config validation, Showcase QA, TypeScript, Vite build
  const pkgJsonPath = path.join(ROOT_DIR, 'package.json');
  const pkgScripts = fs.existsSync(pkgJsonPath)
    ? JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8')).scripts || {}
    : {};

  if (pkgScripts['validate:configs']) {
    runGate('Zod Config Validation', 'npm run validate:configs');
  }
  if (pkgScripts['qa:showcase']) {
    runGate('Showcase QA Audit', 'npm run qa:showcase');
  }
  runGate('TypeScript Typecheck', 'npm run type-check');
  if (pkgScripts['build:showcase']) {
    runGate('Production Showcase Build', 'npm run build:showcase');
  } else if (pkgScripts['build']) {
    runGate('Production Vite Build', 'npm run build');
  }

  // Refresh TREE.txt & STATE.json
  runGate('Update TREE.txt', 'python3 scripts/generate_repo_tree.py');

  const statePath = path.join(ROOT_DIR, 'STATE.json');
  if (fs.existsSync(statePath)) {
    const state = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
    state.currentActiveProject = PROJECT_ID;
    state.lastCompletedAction = `Onboarded, audio-verified, and ${
      SKIP_R2 ? 'staged locally' : 'pushed to R2'
    } for ${PROJECT_ID}`;
    if (primaryMp4Url && /^https?:\/\//i.test(primaryMp4Url)) {
      state.verifiedR2Urls = state.verifiedR2Urls || {};
      state.verifiedR2Urls[PROJECT_ID] = primaryMp4Url;
    }
    state.lastModified = new Date().toISOString();
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf-8');
    console.log('💾 Updated STATE.json.');
  }

  console.log(`\n✅ ONBOARD COMPLETE [${PROJECT_ID}]!`);
  if (TARGET_BRANCH) {
    console.log(`🌿 Branch: ${TARGET_BRANCH}`);
  }
  if (uploadedVideoUrls.length > 0) {
    console.log('🎬 Verified R2 Video URLs:');
    uploadedVideoUrls.forEach((u) => console.log(`   - ${u}`));
  }
}

main().catch((err) => {
  console.error('❌ Unexpected error:', err);
  process.exit(1);
});
