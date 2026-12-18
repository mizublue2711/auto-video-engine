import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const ROOT = process.cwd();
const VIEWPORTS = [
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'mobile-390x844', width: 390, height: 844 },
];
const SCROLL_STEP_PX = 150;
const LEGACY_RGB_SURFACES = new Set([
  'rgb(10, 12, 20)',   // #0A0C14
  'rgb(31, 31, 46)',   // #1F1F2E
  'rgb(5, 5, 10)',     // #05050A
  'rgb(5, 5, 6)',      // #050506
]);
const ALLOWED_FONT_RE = /(Space Grotesk|Pretendard|JetBrains Mono|Newsreader)/i;
const DYNAMIC_HEIGHT_EXEMPT_SECTIONS = new Set(['character-cast']);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findChromeBinary() {
  const candidates = [
    path.join(
      ROOT,
      'node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell'
    ),
    path.join(
      ROOT,
      'node_modules/.remotion/chrome-headless-shell/mac-x64/chrome-headless-shell-mac-x64/chrome-headless-shell'
    ),
    path.join(
      ROOT,
      'node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell'
    ),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ok = await new Promise((resolve) => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve(res.statusCode >= 200 && res.statusCode < 400);
      });
      req.on('error', () => resolve(false));
      req.setTimeout(1000, () => {
        req.destroy();
        resolve(false);
      });
    });
    if (ok) return;
    await sleep(250);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startPreviewServer(port = 4173) {
  const localVite = path.join(ROOT, 'node_modules/.bin/vite');
  const cmd = fs.existsSync(localVite) ? localVite : 'npx';
  const args = fs.existsSync(localVite)
    ? ['preview', '--port', String(port), '--host', 'localhost', '--strictPort']
    : ['vite', 'preview', '--port', String(port), '--host', 'localhost', '--strictPort'];
  const proc = spawn(cmd, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  return {
    url: `http://localhost:${port}/#aniara`,
    healthUrl: `http://localhost:${port}/`,
    stop: () => {
      if (!proc.killed) proc.kill('SIGTERM');
    },
  };
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        const handlers = this.listeners.get(msg.method) || [];
        for (const h of handlers) h(msg.params);
      }
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        res.exceptionDetails.exception?.description ||
          res.exceptionDetails.text ||
          'Runtime evaluation error'
      );
    }
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

async function launchCdpSession() {
  const chromeBin = findChromeBinary();
  if (!chromeBin) {
    throw new Error(
      'No Chromium / chrome-headless-shell binary found. Install Playwright or Remotion headless shell.'
    );
  }
  const port = 9231 + Math.floor(Math.random() * 500);
  const proc = spawn(
    chromeBin,
    [
      '--headless',
      `--remote-debugging-port=${port}`,
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--mute-audio',
      'about:blank',
    ],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const wsBase = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('CDP startup timeout')), 10000);
    proc.stderr.on('data', (chunk) => {
      const m = chunk.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Browser exited early with code ${code}`));
    });
  });

  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
  let pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget) {
    pageTarget = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`).then((r) =>
      r.json()
    );
  }

  const client = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await client.connect();
  await client.send('Page.enable');
  await client.send('Runtime.enable');

  return {
    client,
    wsBase,
    close: async () => {
      try {
        client.close();
      } catch {}
      if (!proc.killed) proc.kill('SIGTERM');
    },
  };
}

async function probeViewport(client, url, viewport) {
  const consoleErrors = [];
  const pageErrors = [];

  const onConsole = (params) => {
    if (params.type === 'error') {
      const text = (params.args || [])
        .map((a) => a.value ?? a.description ?? '')
        .join(' ');
      consoleErrors.push(text || 'console.error');
    }
  };
  const onException = (params) => {
    pageErrors.push(
      params.exceptionDetails?.exception?.description ||
        params.exceptionDetails?.text ||
        'Uncaught exception'
    );
  };

  client.on('Runtime.consoleAPICalled', onConsole);
  client.on('Runtime.exceptionThrown', onException);

  await client.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.width < 600,
  });

  await client.send('Page.navigate', { url });
  await sleep(1800);
  await client.evaluate(`document.fonts ? document.fonts.ready : Promise.resolve()`);
  await client.evaluate(`window.scrollTo(0, 0)`);
  await sleep(500);

  // Track center-zone entries & opacity per section across fine downward steps
  const sectionTracker = new Map();
  let y = 0;
  let safetySteps = 0;

  while (safetySteps < 400) {
    safetySteps += 1;
    const totalHeight = await client.evaluate(
      `Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)`
    );
    const maxScroll = Math.max(0, totalHeight - viewport.height);
    const targetY = Math.min(y, maxScroll);

    await client.evaluate(`window.scrollTo(0, ${targetY})`);
    await sleep(180);

    const snapshot = await client.evaluate(`(() => {
      const vh = window.innerHeight;
      const centerTop = vh * 0.4;
      const centerBottom = vh * 0.6;
      const sections = Array.from(document.querySelectorAll('section[id]'));
      return sections.map((sec) => {
        const r = sec.getBoundingClientRect();
        const inCenter = r.bottom > centerTop && r.top < centerBottom;
        const secOpacity = parseFloat(getComputedStyle(sec).opacity || '1');
        // Check visible primary heading/card opacity inside section
        const targets = Array.from(
          sec.querySelectorAll('h2, [data-gsap-stage="hero"], [data-gsap-stage="copy"]')
        );
        let minTargetOpacity = 1;
        for (const el of targets) {
          const er = el.getBoundingClientRect();
          if (er.height > 0 && er.bottom > centerTop && er.top < centerBottom) {
            const op = parseFloat(getComputedStyle(el).opacity || '1');
            if (op < minTargetOpacity) minTargetOpacity = op;
          }
        }
        return {
          id: sec.id,
          inCenter,
          secOpacity,
          minTargetOpacity,
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
        };
      });
    })()`);

    for (const s of snapshot) {
      if (!sectionTracker.has(s.id)) {
        sectionTracker.set(s.id, {
          id: s.id,
          currentlyInCenter: false,
          centerEntries: 0,
          entryScrollYs: [],
          maxOpacityWhenCentered: 0,
          minOpacityWhenCentered: 1,
          seenCentered: false,
        });
      }
      const entry = sectionTracker.get(s.id);
      if (s.inCenter && !entry.currentlyInCenter) {
        entry.centerEntries += 1;
        entry.entryScrollYs.push({ scrollY: targetY, top: s.top, bottom: s.bottom });
      }
      entry.currentlyInCenter = s.inCenter;
      if (s.inCenter) {
        entry.seenCentered = true;
        const effectiveOpacity = Math.min(s.secOpacity, s.minTargetOpacity);
        if (effectiveOpacity > entry.maxOpacityWhenCentered) {
          entry.maxOpacityWhenCentered = effectiveOpacity;
        }
        if (effectiveOpacity < entry.minOpacityWhenCentered) {
          entry.minOpacityWhenCentered = effectiveOpacity;
        }
      }
    }

    if (targetY >= maxScroll) break;
    y += SCROLL_STEP_PX;
  }

  // Check 3: Blank Black Void Check + Check 4: Font & Surface Consistency
  await client.evaluate(`window.scrollTo(0, 0)`);
  await sleep(300);

  const staticLayoutAudit = await client.evaluate(`(() => {
    const vh = window.innerHeight;
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const voids = [];

    for (let i = 0; i < sections.length - 1; i++) {
      const sec = sections[i];
      const next = sections[i + 1];
      const hasSticky = Array.from(sec.querySelectorAll('*')).some((el) => {
        const pos = getComputedStyle(el).position;
        return pos === 'sticky' || pos === 'fixed';
      });
      const isPinned = Boolean(sec.querySelector('.pin-spacer') || sec.closest('.pin-spacer'));
      if (hasSticky || isPinned) continue;

      const secRect = sec.getBoundingClientRect();
      const nextRect = next.getBoundingClientRect();

      let lastContentBottom = secRect.top;
      const walker = document.createTreeWalker(sec, NodeFilter.SHOW_ELEMENT);
      let node;
      while ((node = walker.nextNode())) {
        const style = getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const nr = node.getBoundingClientRect();
        if (nr.width > 0 && nr.height > 0 && nr.bottom > lastContentBottom) {
          // Ignore full-bleed background wrappers that match section height
          const hasTextOrMedia =
            node.tagName === 'IMG' ||
            node.tagName === 'VIDEO' ||
            node.tagName === 'CANVAS' ||
            node.tagName === 'SVG' ||
            node.tagName === 'BUTTON' ||
            node.tagName === 'A' ||
            Array.from(node.childNodes).some(
              (c) => c.nodeType === 3 && c.textContent.trim().length > 0
            );
          if (hasTextOrMedia) {
            lastContentBottom = nr.bottom;
          }
        }
      }

      const gapPx = Math.max(0, nextRect.top - lastContentBottom);
      const gapRatio = gapPx / vh;
      voids.push({
        sectionId: sec.id,
        nextSectionId: next.id,
        gapPx: Math.round(gapPx),
        gapRatio: Number(gapRatio.toFixed(3)),
        exceedsThreshold: gapRatio > 0.35,
      });
    }

    const headings = Array.from(document.querySelectorAll('section[id] h1, section[id] h2, section[id] h3')).map(
      (el) => ({
        sectionId: el.closest('section[id]')?.id || 'unknown',
        text: (el.textContent || '').trim().slice(0, 40),
        fontFamily: getComputedStyle(el).fontFamily,
      })
    );

    const editorialSpans = Array.from(
      document.querySelectorAll(
        'section[id] em, section[id] .type-editorial-accent, section[id] [data-cap-component="EditorialMixText"] span'
      )
    )
      .filter((el) => {
        const cs = getComputedStyle(el);
        return (
          cs.fontStyle === 'italic' ||
          el.classList.contains('type-editorial-accent') ||
          /Newsreader/i.test(cs.fontFamily)
        );
      })
      .map((el) => {
        const cs = getComputedStyle(el);
        return {
          sectionId: el.closest('section[id]')?.id || 'unknown',
          text: (el.textContent || '').trim().slice(0, 30),
          color: cs.color,
          fontWeight: cs.fontWeight,
          fontFamily: cs.fontFamily,
        };
      });

    const tags = Array.from(
      document.querySelectorAll('section[id^="chapter-"] .type-telemetry-tag')
    ).map((el) => ({
      sectionId: el.closest('section[id]')?.id || 'unknown',
      fontFamily: getComputedStyle(el).fontFamily,
    }));

    const surfaces = Array.from(
      document.querySelectorAll('section[id^="chapter-"] div, section[id^="chapter-"] article')
    )
      .map((el) => ({
        sectionId: el.closest('section[id]')?.id || 'unknown',
        backgroundColor: getComputedStyle(el).backgroundColor,
      }))
      .filter((s) => s.backgroundColor && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent');

    return { voids, headings, editorialSpans, tags, surfaces };
  })()`);

  // Evaluate 4 Checks
  const duplicateEntries = Array.from(sectionTracker.values()).filter(
    (s) => s.centerEntries > 1 && !DYNAMIC_HEIGHT_EXEMPT_SECTIONS.has(s.id)
  );
  const check1Pass = duplicateEntries.length === 0;

  const stuckDim = Array.from(sectionTracker.values()).filter(
    (s) => s.seenCentered && s.maxOpacityWhenCentered < 0.95
  );
  const check2Pass = stuckDim.length === 0;

  const failingVoids = staticLayoutAudit.voids.filter((v) => v.exceedsThreshold);
  const check3Pass = failingVoids.length === 0;

  const badFonts = [
    ...staticLayoutAudit.headings.filter((h) => !ALLOWED_FONT_RE.test(h.fontFamily)),
    ...staticLayoutAudit.tags.filter((t) => !ALLOWED_FONT_RE.test(t.fontFamily)),
  ];
  const badSurfaces = staticLayoutAudit.surfaces.filter((s) =>
    LEGACY_RGB_SURFACES.has(s.backgroundColor)
  );
  const badEditorialAccents = staticLayoutAudit.editorialSpans.filter(
    (e) => e.color !== 'rgb(83, 34, 255)' || e.fontWeight !== '300'
  );
  const check4Pass =
    badFonts.length === 0 &&
    badSurfaces.length === 0 &&
    badEditorialAccents.length === 0 &&
    staticLayoutAudit.headings.length > 0 &&
    staticLayoutAudit.editorialSpans.length > 0;

  return {
    viewport: viewport.name,
    url,
    consoleErrors,
    pageErrors,
    checks: {
      antiDuplicateScroll: {
        status: check1Pass ? 'PASS' : 'FAIL',
        duplicateEntries,
        sectionsTracked: Array.from(sectionTracker.values()).map((s) => ({
          id: s.id,
          centerEntries: s.centerEntries,
        })),
      },
      opacityAnimation: {
        status: check2Pass ? 'PASS' : 'FAIL',
        stuckDim,
        sectionsOpacity: Array.from(sectionTracker.values()).map((s) => ({
          id: s.id,
          maxOpacity: Number(s.maxOpacityWhenCentered.toFixed(3)),
        })),
      },
      blankBlackVoid: {
        status: check3Pass ? 'PASS' : 'FAIL',
        failingVoids,
        voids: staticLayoutAudit.voids,
      },
      fontAndSurfaceConsistency: {
        status: check4Pass ? 'PASS' : 'FAIL',
        headingCount: staticLayoutAudit.headings.length,
        editorialSpanCount: staticLayoutAudit.editorialSpans.length,
        tagCount: staticLayoutAudit.tags.length,
        badFonts,
        badSurfaces,
        badEditorialAccents,
      },
    },
    passed:
      check1Pass &&
      check2Pass &&
      check3Pass &&
      check4Pass &&
      consoleErrors.length === 0 &&
      pageErrors.length === 0,
  };
}

async function main() {
  const externalUrl = process.env.PROBE_URL;
  const server = externalUrl ? null : startPreviewServer(4173);
  const targetUrl = externalUrl || server.url;

  let browserSession = null;
  try {
    if (server) {
      await waitForHttp(server.healthUrl);
    }
    browserSession = await launchCdpSession();

    const results = [];
    for (const vp of VIEWPORTS) {
      results.push(await probeViewport(browserSession.client, targetUrl, vp));
    }

    console.log('\n=== SHOWCASE BROWSER PROBE REPORT ===');
    for (const r of results) {
      console.log(`\nViewport: ${r.viewport} (${r.url})`);
      console.table([
        { check: '1. Anti-Duplicate Scroll', status: r.checks.antiDuplicateScroll.status },
        { check: '2. Opacity / Stuck Anim', status: r.checks.opacityAnimation.status },
        { check: '3. Blank Black Void', status: r.checks.blankBlackVoid.status },
        { check: '4. Font & Surface Tokens', status: r.checks.fontAndSurfaceConsistency.status },
        {
          check: '5. Console & Page Errors',
          status:
            r.consoleErrors.length === 0 && r.pageErrors.length === 0 ? 'PASS' : 'FAIL',
        },
      ]);
    }

    console.log('\nJSON Report:');
    console.log(JSON.stringify({ results }, null, 2));

    const allPassed = results.every((r) => r.passed);
    if (!allPassed) {
      console.error('\n❌ probe:showcase FAIL');
      process.exitCode = 1;
    } else {
      console.log('\n✅ probe:showcase PASS — all 4 browser checks passed with 0 errors.');
    }
  } finally {
    if (browserSession) await browserSession.close();
    if (server) server.stop();
  }
}

main().catch((err) => {
  console.error('❌ probe:showcase ERROR:', err);
  process.exit(1);
});
