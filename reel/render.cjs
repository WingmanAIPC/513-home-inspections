// Renders reel/stage/index.html to an MP4, frame by frame.
//
//   NODE_PATH=$(npm root -g) node reel/render.cjs                 full render -> reel/out/513-highlight-reel.mp4
//   NODE_PATH=$(npm root -g) node reel/render.cjs --stills 3,12.5  PNG stills -> reel/out/stills/
//   ... --from 20 --to 30                                         render part of the timeline
//
// Each worker opens its own page, seeks to every frame time and pipes PNG
// screenshots into its own ffmpeg; the parts are joined without re-encoding.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'out');
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const WORKERS = Number(opt('workers', 4));
const NAME = opt('name', '513-highlight-reel');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, () => resolve(server)));
}

async function openStage(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`http://localhost:${port}/stage/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => window.ready);
  return page;
}

async function renderPart(port, from, to, file, fps) {
  // One browser per worker: pages in a shared browser share one compositor.
  const browser = await chromium.launch();
  const page = await openStage(browser, port);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', opt('preset', 'medium'), '-crf', '14', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-tune', 'animation',
    '-r', String(fps), '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((resolve, reject) => ff.on('close', (c) => (c === 0 ? resolve() : reject(new Error('ffmpeg ' + c)))));
  for (let f = from; f < to; f++) {
    await page.evaluate((t) => window.seek(t), f / fps);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - from) % 60 === 0) console.log(`  ${path.basename(file)} frame ${f - from}/${to - from} ${new Date().toISOString().slice(11, 19)}`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const port = server.address().port;
  const browser = await chromium.launch();

  const stills = opt('stills');
  if (stills) {
    const dir = path.join(OUT, opt('dir', 'stills'));
    fs.mkdirSync(dir, { recursive: true });
    const page = await openStage(browser, port);
    for (const s of stills.split(',')) {
      const t = Number(s);
      await page.evaluate((t) => window.seek(t), t);
      await page.screenshot({ path: path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.png`) });
    }
    console.log('stills written to', dir);
  } else {
    const probe = await openStage(browser, port);
    const { fps, duration } = await probe.evaluate(() => ({ fps: window.FPS, duration: window.DURATION }));
    await probe.close();
    const first = Math.round(Number(opt('from', 0)) * fps);
    const last = Math.round(Number(opt('to', duration)) * fps);
    const per = Math.ceil((last - first) / WORKERS);
    const parts = [];
    for (let w = 0; w < WORKERS; w++) {
      const a = first + w * per, b = Math.min(last, a + per);
      if (a < b) parts.push({ a, b, file: path.join(OUT, `part${w}.mp4`) });
    }
    console.log(`rendering frames ${first}-${last} at ${fps} fps with ${parts.length} workers`);
    const started = Date.now();
    await Promise.all(parts.map((p) => renderPart(port, p.a, p.b, p.file, fps)));
    const list = path.join(OUT, 'parts.txt');
    fs.writeFileSync(list, parts.map((p) => `file '${p.file}'`).join('\n'));
    const final = path.join(OUT, `${NAME}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', final]);
    parts.forEach((p) => fs.unlinkSync(p.file));
    fs.unlinkSync(list);
    console.log(`wrote ${final} in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
  await browser.close();
  server.close();
})();
