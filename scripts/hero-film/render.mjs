// Renders film.html to public/media/handwork-hero.mp4 and its poster.
// Usage: node scripts/hero-film/render.mjs            (full render)
//        node scripts/hero-film/render.mjs --stills 3,8,14   (PNG stills into ./stills for checking)
// Requires ffmpeg on PATH and Playwright's Chromium (npx playwright install chromium),
// or CHROME=/path/to/chrome to use another Chromium build.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const media = resolve(here, '../../public/media');
const FPS = 30, WIDTH = 1600, HEIGHT = 1080;
const stillsAt = process.argv.includes('--stills') ? process.argv[process.argv.indexOf('--stills') + 1].split(',').map(Number) : null;
const outDir = process.argv.includes('--out') ? resolve(process.argv[process.argv.indexOf('--out') + 1]) : resolve(here, 'stills');

// Set CHROME to reuse an installed Chromium instead of the build Playwright expects.
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
// Frames are drawn at 2x and scaled down so type and screenshots stay sharp.
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(resolve(here, 'film.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForLoadState('networkidle');
const { duration, posterAt } = await page.evaluate(() => ({ duration: window.DURATION, posterAt: window.POSTER_AT }));
const frame = async (t) => { await page.evaluate((time) => window.seek(time), t); return page.screenshot({ type: 'png' }); };

if (stillsAt) {
  mkdirSync(outDir, { recursive: true });
  const { writeFileSync } = await import('node:fs');
  for (const t of stillsAt) writeFileSync(resolve(outDir, `t${t.toFixed(2)}.png`), await frame(t));
  console.log(`Wrote ${stillsAt.length} stills to ${outDir}`);
} else {
  const scale = `scale=${WIDTH}:${HEIGHT}:flags=lanczos`;
  const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-vf', `${scale},format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-profile:v', 'high', '-movflags', '+faststart', '-an',
    resolve(media, 'handwork-hero.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.round(duration * FPS);
  for (let i = 0; i < total; i++) {
    if (!ffmpeg.stdin.write(await frame(i / FPS))) await once(ffmpeg.stdin, 'drain');
    if (i % 90 === 0) console.log(`frame ${i}/${total}`);
  }
  ffmpeg.stdin.end();
  await once(ffmpeg, 'close');

  const poster = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-vf', scale, '-q:v', '2', resolve(media, 'handwork-hero-poster.jpg')], { stdio: ['pipe', 'inherit', 'inherit'] });
  poster.stdin.end(await frame(posterAt));
  await once(poster, 'close');
  console.log(`Wrote ${duration}s film and poster to ${media}`);
}
await browser.close();
