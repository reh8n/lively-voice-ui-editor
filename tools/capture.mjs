// Capture a site's motion for the component library: intro frames, scroll frames,
// hover before/after crops, and the animation data the browser reports.
// Usage: node tools/capture.mjs <url> <outDir>
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [url, outDir] = process.argv.slice(2);
if (!url || !outDir) { console.error('Usage: node tools/capture.mjs <url> <outDir>'); process.exit(1); }
await mkdir(outDir, { recursive: true });

const W = 1440, H = 900;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const shot = (name, opts = {}) => page.screenshot({ path: join(outDir, `${name}.png`), ...opts }).catch(() => null);
const wait = (ms) => page.waitForTimeout(ms);
const frames = [];

// Intro: frames over the first few seconds catch load-in animations
const t0 = Date.now();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
for (const at of [0, 400, 1000, 2000, 3500]) {
  await wait(Math.max(0, at - (Date.now() - t0)));
  await shot(`intro-${at}ms`); frames.push(`intro-${at}ms.png`);
}
await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});

// Animations running right after load, before scrolling changes anything
const pageData = await page.evaluate(() => {
  const sel = (el) => {
    if (!el || !el.tagName) return null;
    if (el.id) return `#${el.id}`;
    const cls = [...el.classList].slice(0, 3).join('.');
    return el.tagName.toLowerCase() + (cls ? `.${cls}` : '');
  };
  const animations = document.getAnimations().slice(0, 80).map((a) => {
    const e = a.effect;
    const t = e && e.getTiming ? e.getTiming() : {};
    return {
      type: a.constructor.name, name: a.animationName || a.transitionProperty || a.id || null,
      target: sel(e && e.target), duration: t.duration, delay: t.delay, easing: t.easing, iterations: t.iterations === Infinity ? 'infinite' : t.iterations,
      keyframes: e && e.getKeyframes ? e.getKeyframes().slice(0, 12) : null,
    };
  });
  const keyframes = [];
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules) if (r.type === CSSRule.KEYFRAMES_RULE && keyframes.length < 60) keyframes.push(r.cssText.slice(0, 1200));
  }
  const transitions = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.transitionDuration.split(',').some((d) => parseFloat(d) > 0) && transitions.length < 150) {
      transitions.push({ target: sel(el), property: cs.transitionProperty, duration: cs.transitionDuration, easing: cs.transitionTimingFunction });
    }
  }
  const w = window;
  const libraries = {
    gsap: !!w.gsap, scrollTrigger: !!(w.ScrollTrigger || (w.gsap && w.gsap.plugins && w.gsap.plugins.scrollTrigger)),
    lenis: !!(w.lenis || w.Lenis || document.documentElement.classList.contains('lenis')),
    three: !!w.THREE || !!document.querySelector('canvas'), lottie: !!(w.lottie || w.bodymovin || document.querySelector('lottie-player, dotlottie-player')),
    framerMotion: !!document.querySelector('[data-framer-appear-id], [data-projection-id], [data-framer-component-type]'),
    webgl: [...document.querySelectorAll('canvas')].length, video: document.querySelectorAll('video').length,
  };
  const scripts = [...document.scripts].map((s) => s.src).filter(Boolean).slice(0, 40);
  return { title: document.title, height: document.documentElement.scrollHeight, animations, keyframes, transitions, libraries, scripts };
});

// Scroll: a frame every 0.7 viewports, plus a burst at the first step to catch scroll-linked motion
const maxY = Math.min(pageData.height - H, 12000);
let i = 0;
for (let y = 0; y <= maxY; y += Math.round(H * 0.7)) {
  await page.mouse.wheel(0, y - (await page.evaluate(() => scrollY)));
  await wait(i === 1 ? 150 : 700);
  await shot(`scroll-${String(i).padStart(2, '0')}`); frames.push(`scroll-${String(i).padStart(2, '0')}.png`);
  if (i === 1) for (const ms of [300, 700]) { await wait(ms - 150); await shot(`scroll-01-${ms}ms`); frames.push(`scroll-01-${ms}ms.png`); }
  i++;
}

// Hover: the visible interactive elements that have transitions, before/after crops
await page.evaluate(() => scrollTo(0, 0)); await wait(800);
const hovers = [];
const candidates = await page.$$('a, button, [role="button"], [class*="card" i], [class*="Card"]');
for (const el of candidates) {
  if (hovers.length >= 10) break;
  const info = await el.evaluate((n) => {
    const r = n.getBoundingClientRect(), cs = getComputedStyle(n);
    const moving = cs.transitionDuration.split(',').some((d) => parseFloat(d) > 0);
    return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height, moving, text: (n.innerText || n.getAttribute('aria-label') || '').trim().slice(0, 60) };
  }).catch(() => null);
  if (!info || !info.moving || info.w < 40 || info.h < 20 || info.w > W) continue;
  if (hovers.some((h) => Math.abs(h.y - info.y) < 10 && Math.abs(h.x - info.x) < 10)) continue;
  await el.scrollIntoViewIfNeeded().catch(() => {}); await page.mouse.move(5, 5); await wait(300);
  const box = await el.boundingBox(); if (!box) continue;
  const clip = { x: Math.max(0, box.x - 24), y: Math.max(0, box.y - 24), width: Math.min(W, box.width + 48), height: Math.min(H, box.height + 48) };
  const n = String(hovers.length).padStart(2, '0');
  await shot(`hover-${n}-before`, { clip });
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.4); await wait(500);
  await shot(`hover-${n}-after`, { clip });
  const after = await el.evaluate((n) => { const cs = getComputedStyle(n); return { transform: cs.transform, boxShadow: cs.boxShadow, background: cs.backgroundColor, color: cs.color, transition: `${cs.transitionProperty} ${cs.transitionDuration} ${cs.transitionTimingFunction}` }; }).catch(() => null);
  hovers.push({ ...info, shots: [`hover-${n}-before.png`, `hover-${n}-after.png`], after });
}

await writeFile(join(outDir, 'capture.json'), JSON.stringify({ url, capturedAt: new Date().toISOString(), viewport: { W, H }, frames, hovers, ...pageData }, null, 2));
await browser.close();
console.log(`Captured ${url}: ${frames.length} frames, ${hovers.length} hovers, ${pageData.animations.length} animations -> ${outDir}`);
