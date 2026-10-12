// Frame-by-frame capture helpers. Every CSS animation/transition on the page is
// paused and stepped by exactly 1/60 s per captured frame, so UI motion plays at
// real speed in the final 60fps reel no matter how long a screenshot takes.
const fs = require('fs');
const path = require('path');

exports.ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

exports.Recorder = class {
  constructor(page, dir, { quality = 90 } = {}) {
    this.page = page; this.dir = dir; this.k = 0; this.meta = []; this.quality = quality;
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
  }
  async init() {
    await this.page.evaluate(() => {
      window.__anim = new Map();
      window.__step = (k) => {
        for (const a of document.getAnimations()) {
          if (!window.__anim.has(a)) {
            window.__anim.set(a, { k0: k, t0: k === 0 ? (a.currentTime || 0) : 0 });
            a.pause();
          }
          const r = window.__anim.get(a);
          try { a.currentTime = r.t0 + (k - r.k0) * (1000 / 60); } catch (e) {}
        }
      };
    });
  }
  async settle() {
    await this.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  }
  /** Capture one frame. `info` (cursor position etc.) is stored in meta.json. */
  async frame(info = {}) {
    await this.settle();
    await this.page.evaluate((k) => window.__step(k), this.k);
    const file = String(this.k).padStart(4, '0') + '.jpg';
    await this.page.screenshot({ path: path.join(this.dir, file), type: 'jpeg', quality: this.quality });
    this.meta.push({ k: this.k, ...info });
    this.k++;
  }
  save(extra = {}) {
    fs.writeFileSync(path.join(this.dir, 'meta.json'), JSON.stringify({ frames: this.k, ...extra, meta: this.meta }));
  }
};

/** Long page timers (toasts etc.) run in real time; stretch them so slow captures don't outlive them. */
exports.slowTimers = (ctx) =>
  ctx.addInitScript(() => {
    const st = window.setTimeout;
    window.setTimeout = (fn, ms, ...a) => st(fn, ms >= 2500 ? ms * 100 : ms, ...a);
  });
