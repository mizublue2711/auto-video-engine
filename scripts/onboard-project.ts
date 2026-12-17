// scripts/onboard-project.ts
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT_DIR = process.cwd();
const PAGES_MAX_BYTES = 25 * 1024 * 1024; // 25 MiB Cloudflare Pages limit

// Usage: npm run onboard:project -- <source-dir> <project-id> [--skip-r2] [--branch[=<name>]]
const rawArgs = process.argv.slice(2);
const SKIP_R2 = rawArgs.includes('--skip-r2');
const branchFlag = rawArgs.find((a) => a === '--branch' || a.startsWith('--branch='));
const args = rawArgs.filter((a) => !a.startsWith('--'));

const SOURCE_DIR = args[0] ? path.resolve(args[0]) : '';
const PROJECT_ID = args[1] ? args[1].toLowerCase().replace(/[^a-z0-9-]/g, '-') : '';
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
    '❌ Usage: npm run onboard:project -- <source-dir> <project-id> [--skip-r2] [--branch[=<name>]]'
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

  const handoverRoot =
    ['handover', 'deliverables', 'out']
      .map((sub) => path.join(SOURCE_DIR, sub))
      .find((p) => fs.existsSync(p)) || SOURCE_DIR;

  const videos = copyMatchingFiles(handoverRoot, downloadsDir, ['.mp4'], ['behind_the_seams']);
  const docsAndZips = copyMatchingFiles(handoverRoot, downloadsDir, ['.pdf', '.zip']);
  const svgs = copyMatchingFiles(path.join(handoverRoot, 'assets'), assetsDir, ['.svg']);
  const plates = copyMatchingFiles(path.join(handoverRoot, 'storyboard'), storyboardDir, [
    '.png',
    '.jpg',
    '.svg',
  ]);

  const srcConfig = path.join(handoverRoot, 'config.json');
  if (fs.existsSync(srcConfig)) {
    fs.mkdirSync(siteConfigDir, { recursive: true });
    fs.copyFileSync(srcConfig, path.join(siteConfigDir, 'config.json'));
  }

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
    `📦 Staged: ${videos.length} Master MP4, ${btsVideos.length} BTS MP4, ${docsAndZips.length} PDF/ZIP, ${svgs.length} SVG, ${plates.length} Storyboard plates, ${btsImages.length} BTS images.`
  );

  // GATE 1: Audio Gatekeeper & Cloudflare R2 upload (Master MP4s)
  const uploadedVideoUrls: string[] = [];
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

      const localBtsCopy = path.join(btsDestDir, relPath);
      if (fs.existsSync(localBtsCopy)) {
        fs.unlinkSync(localBtsCopy);
      }
    } else {
      const destPath = path.join(btsDestDir, relPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(absPath, destPath);
    }
  }

  // Scaffold src/data/projects/<project-id>.ts if missing
  const projectTsDir = path.join(ROOT_DIR, 'src', 'data', 'projects');
  const projectTsPath = path.join(projectTsDir, `${PROJECT_ID}.ts`);
  if (fs.existsSync(projectTsDir) && !fs.existsSync(projectTsPath)) {
    const varName = `${PROJECT_ID.toUpperCase().replace(/-/g, '_')}_PROJECT_DATA`;
    const primaryMp4Url =
      uploadedVideoUrls[0] ||
      (videos[0] ? `/downloads/${PROJECT_ID}/${path.basename(videos[0])}` : '');

    const stubContent = `import { ProjectComprehensive } from '../types';

// TODO: Populate all 10 ProjectComprehensive blocks for ${PROJECT_ID}
export const ${varName}: Partial<ProjectComprehensive> = {
  id: '${PROJECT_ID}',
  createdAt: '${new Date().toISOString()}',
  title: '${PROJECT_ID}',
  video: {
    type: 'mp4-direct',
    mp4Url: '${primaryMp4Url}',
    durationInFrames: 720,
    fps: 24,
  },
};
`;
    fs.writeFileSync(projectTsPath, stubContent, 'utf-8');
    console.log(`📝 Created stub: src/data/projects/${PROJECT_ID}.ts`);
  }

  // GATES 2-4: Config validation, TypeScript, Vite build
  const pkgJsonPath = path.join(ROOT_DIR, 'package.json');
  const pkgScripts = fs.existsSync(pkgJsonPath)
    ? JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8')).scripts || {}
    : {};

  if (pkgScripts['validate:configs'] && fs.existsSync(path.join(siteConfigDir, 'config.json'))) {
    runGate('Zod Config Validation', 'npm run validate:configs');
  }
  runGate('TypeScript Typecheck', 'npx tsc --noEmit');
  if (pkgScripts['build']) {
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
