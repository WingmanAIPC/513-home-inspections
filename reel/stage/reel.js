// 513 Home Inspections highlight reel.
// Every frame is a pure function of time: window.seek(t) lays out the whole
// stage for second t, and the renderer screenshots it at 60 fps.

const FPS = 60;
const DURATION = 47.15;
/** The hub beats were authored on a slightly longer clock; they play this many seconds earlier. */
const HUB_SHIFT = 0.55;
const CAP = "../captures/";

/* ---------- Easing and timing ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, p) => a + (b - a) * p;
const E = {
  lin: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inCubic: (t) => t * t * t,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  inOutQuart: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutExpo: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};
/** Progress of t through [a, b], eased. */
const P = (t, a, b, ease = E.lin) => ease(clamp((t - a) / (b - a)));

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const show = (el, on) => (el.style.visibility = on ? "visible" : "hidden");
const pad = (n) => String(n).padStart(4, "0");

/* ---------- Layout constants ---------- */
const PAGE_W = 1440;
const CHROME = 46;
const frameAt = (x, w) => {
  const viewH = (w * 900) / PAGE_W;
  return { x, y: (1080 - viewH - CHROME) / 2, w, h: viewH + CHROME, r: 18, chrome: CHROME, shadow: 1 };
};
const FULL = { x: 0, y: 0, w: 1920, h: 1080, r: 0, chrome: 0, shadow: 0 };
const CENTER = frameAt(270, 1380);
const RIGHT = frameAt(720, 1100);
const mixGeo = (a, b, p) => Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], p)]));

/* ---------- Pending image decodes for the current frame ---------- */
let pending = [];
function setSrc(img, src) {
  if (img.dataset.cur === src) return;
  img.dataset.cur = src;
  img.src = src;
  pending.push(img.decode().catch(() => {}));
}
const seqSrc = (dir, i) => `${CAP}seq/${dir}/${pad(i)}.jpg`;

/* ---------- Primitives ---------- */
function setBrowser(el, g, extra = "") {
  el.style.width = g.w + "px";
  el.style.height = g.h + "px";
  el.style.borderRadius = g.r + "px";
  el.style.transform = `translate(${g.x}px, ${g.y}px) ${extra}`;
  el.style.boxShadow = `0 60px 110px -40px rgb(14 26 43 / ${0.5 * g.shadow}), 0 14px 34px -12px rgb(14 26 43 / ${0.16 * g.shadow}), 0 0 0 1px rgb(14 26 43 / ${0.07 * g.shadow})`;
  el.querySelector(".chrome").style.height = g.chrome + "px";
  const view = el.querySelector(".view");
  view.style.top = g.chrome + "px";
  return { w: g.w, h: g.h - g.chrome };
}

/** Zoom the page about a focus point given in page-viewport CSS px. */
function setCam(cam, view, zoom, fx, fy) {
  const b = view.w / PAGE_W;
  const s = b * zoom;
  let tx = fx * b - fx * s;
  let ty = fy * b - fy * s;
  tx = clamp(tx, view.w - PAGE_W * s, 0);
  ty = clamp(ty, Math.min(0, view.h - 900 * s), 0);
  cam.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
}

/** Caption block: masked line rise in, soft blur out. */
function caption(el, t, tin, tout) {
  const OUT = 0.45;
  const on = t >= tin && t <= tout + OUT;
  show(el, on);
  if (!on) return;
  const eb = el.querySelector(".eyebrow");
  const pe = P(t, tin, tin + 0.7, E.outExpo);
  eb.style.opacity = pe;
  eb.style.transform = `translateX(${(1 - pe) * -14}px)`;
  eb.querySelector("i").style.transform = `scaleX(${pe})`;
  el.querySelectorAll("h2 .ln > span").forEach((s, i) => {
    const p = P(t, tin + 0.1 + i * 0.08, tin + 1.05 + i * 0.08, E.outExpo);
    s.style.transform = `translateY(${(1 - p) * 108}%)`;
  });
  const sub = el.querySelector(".sub");
  const ps = P(t, tin + 0.35, tin + 1.15, E.outCubic);
  sub.style.opacity = ps;
  sub.style.transform = `translateY(${(1 - ps) * 14}px)`;
  const q = P(t, tout, tout + OUT, E.inCubic);
  el.style.opacity = 1 - q;
  el.style.filter = q > 0 ? `blur(${q * 8}px)` : "none";
  el.style.transform = `translateY(calc(-50% - ${q * 22}px))`;
}

/** Big centred lines on navy panels. */
function riseLines(root, t, t0, stagger = 0.09, dur = 1.0) {
  root.querySelectorAll(".ln > span").forEach((s, i) => {
    const p = P(t, t0 + i * stagger, t0 + i * stagger + dur, E.outExpo);
    s.style.transform = `translateY(${(1 - p) * 108}%)`;
  });
}
function fadeUp(el, t, t0, dur = 0.8, dist = 18) {
  const p = P(t, t0, t0 + dur, E.outCubic);
  el.style.opacity = p;
  el.style.transform = `translateY(${(1 - p) * dist}px)`;
}

/** Pointer overlay (hub browser), positions in page px. */
function cursorAt(el, x, y, down, ripple, alpha = 1) {
  el.style.opacity = alpha;
  el.style.transform = `translate(${x - 5}px, ${y - 3}px) scale(${down ? 0.86 : 1})`;
  const ring = el.querySelector(".ring");
  ring.style.opacity = ripple > 0 && ripple < 1 ? (1 - ripple) * 0.9 : 0;
  ring.style.transform = `scale(${0.4 + ripple * 1.2})`;
}
/** Finger overlay (phone and tablet), positions in device CSS px. */
function touchAt(el, x, y, alpha, press, ripple) {
  el.style.opacity = alpha;
  el.style.transform = `translate(${x}px, ${y}px) scale(${1 - 0.18 * press})`;
  const ring = el.querySelector(".ring");
  ring.style.opacity = ripple > 0 && ripple < 1 ? (1 - ripple) * 0.9 : 0;
  ring.style.transform = `scale(${1 + ripple * 1.1})`;
}

/* ---------- Image sequences ---------- */
const META = {};
/** Piecewise time remap: segments of [fromFrame, toFrame, speed]. Returns frame index for local seconds. */
function remap(segs, local) {
  let t = local;
  for (const [a, b, speed] of segs) {
    const len = (b - a) / (FPS * speed);
    if (t <= len) return Math.round(a + t * FPS * speed);
    t -= len;
  }
  return segs[segs.length - 1][1];
}
const segDuration = (segs) => segs.reduce((s, [a, b, v]) => s + (b - a) / (FPS * v), 0);
/** The most recent tap/press before frame k (for finger and click overlays). */
function lastEvent(meta, k, pred) {
  for (let i = Math.min(k, meta.length - 1); i >= 0; i--) if (pred(meta[i])) return meta[i];
  return null;
}

/* ---------- Timeline ---------- */
const T = {
  intro: [0, 3.15],
  hero: 2.55,
  w2: [6.3, 10.7],
  w3: [10.9, 14.5],
  w4: [15.0, 19.6],
  hubTitle: [19.2, 22.9],
  h1: [22.75, 26.1],
  h2: [26.5, 29.65],
  h3: [29.9, 33.35],
  h4: [33.75, 37.95],
  mont: [38.3, 41.0],
  end: [41.0, 44.7],
  logos: [44.7, 47.7],
};

const CITIES = ["fairfield", "mason", "west-chester", "loveland", "blue-ash", "milford", "lebanon", "springboro", "hamilton", "oxford", "cincinnati", "dayton"];

/* ---------- Scenes ---------- */
function sceneIntro(t) {
  const el = $("#intro");
  const [a, b] = T.intro;
  const on = t < b;
  show(el, on);
  if (!on) return;
  const wipe = P(t, 2.55, 3.15, E.inOutQuart);
  el.style.transform = `translateY(${-wipe * 100}%)`;
  const inner = el.querySelector(".inner");
  inner.style.transform = `translateY(${wipe * 260}px)`;
  inner.style.opacity = 1 - P(t, 2.5, 2.95);

  const mark = $("#introMark");
  const pm = P(t, 0.1, 0.8, E.outExpo);
  const roof = mark.querySelector(".roof");
  roof.style.strokeDasharray = "1";
  roof.style.strokeDashoffset = 1 - P(t, 0.3, 1.0, E.inOutCubic);
  const chim = mark.querySelector(".chim");
  chim.style.opacity = P(t, 0.85, 1.0);
  const num = mark.querySelector(".num");
  const pn = P(t, 0.55, 1.1, E.outExpo);
  num.style.opacity = pn;
  num.style.transform = `translateY(${(1 - pn) * 7}px)`;

  // Mark starts alone in the centre, then slides left as the wordmark opens.
  const word = $("#introWord");
  const wordW = word.offsetWidth + 30;
  const pw = P(t, 0.95, 1.75, E.inOutQuart);
  const lockup = $("#introLockup");
  lockup.style.transform = `translateX(${(1 - pw) * (wordW / 2)}px)`;
  mark.style.opacity = pm;
  mark.style.transform = `scale(${0.82 + 0.18 * pm})`;
  word.style.clipPath = `inset(-20px ${(1 - pw) * 100}% -20px 0)`;
  word.firstElementChild.style.transform = `translateX(${(1 - pw) * -40}px)`;
  word.lastElementChild.style.transform = `translateX(${(1 - P(t, 1.1, 1.9, E.outExpo)) * -40}px)`;
  const tag = $("#introTag");
  fadeUp(tag, t, 1.55, 0.9, 16);
}

function sceneSite(t, view) {
  // Website browser: hero full-bleed -> centred window -> right column; scroll; city pages; exit.
  const el = $("#bSite");
  const on = t >= T.hero && t < 15.4;
  show(el, on);
  if (!on) return;
  const pull = P(t, 4.3, 5.7, E.inOutQuart);
  const slide = P(t, 5.9, 6.95, E.inOutQuart);
  let g = pull < 1 ? mixGeo(FULL, CENTER, pull) : mixGeo(CENTER, RIGHT, slide);
  // Exit to the right as the phone arrives.
  const exit = P(t, 14.55, 15.3, E.inCubic);
  const v = setBrowser(el, g, `translateX(${exit * 1100}px) rotate(${exit * 4}deg)`);
  el.style.opacity = 1 - P(t, 14.95, 15.3);

  const cam = el.querySelector(".cam");
  const strip = el.querySelector(".scroll");
  const header = $("#homeHeader");
  const city = $("#cityImg");
  const url = el.querySelector(".url span");

  // Scroll through the home page.
  const scroll = 2620 * P(t, 7.0, 10.55, E.inOutCubic);
  strip.style.transform = `translateY(${-scroll}px)`;

  // Hero settles while the navy intro wipes away.
  let zoom = lerp(1.08, 1, P(t, 2.55, 4.6, E.outCubic));
  let fx = 330, fy = 330;

  // City pages: dissolve in, zoom on the headline, flip through towns, ease out.
  const cityIn = P(t, 10.65, 10.95, E.inOutCubic);
  if (t >= 10.65) {
    const zin = P(t, 11.0, 11.85, E.inOutCubic);
    const zout = P(t, 13.95, 14.55, E.inOutCubic);
    zoom = lerp(1, lerp(1.42, 1.0, zout), zin);
    fx = 60; fy = 118;
    const k = Math.min(CITIES.length - 1, Math.floor(CITIES.length * P(t, 11.35, 13.95, E.inOutSine)));
    setSrc(city, `${CAP}prep/city_${CITIES[k]}.jpg`);
    url.textContent = `513homeinspections.com/home-inspector-${CITIES[k]}-oh`;
  } else {
    url.textContent = "513homeinspections.com";
  }
  city.style.opacity = cityIn;
  city.style.transform = `translateY(${(1 - cityIn) * 24}px)`;
  header.style.opacity = 1 - cityIn;
  strip.style.opacity = 1 - cityIn;
  setCam(cam, v, zoom, fx, fy);

  // Counter in the caption.
  $("#count").textContent = Math.round(103 * P(t, 11.3, 13.95, E.outCubic));
}

function scenePhone(t) {
  const el = $("#phone");
  const on = t >= 14.6 && t < 20.7;
  show(el, on);
  if (!on) return;
  const enter = P(t, 14.75, 15.75, E.outExpo);
  const exit = P(t, 19.65, 20.5, E.inCubic);
  const x = 1060, y = 81;
  el.style.transform = `translate(${x - exit * 120}px, ${y + (1 - enter) * 900}px) rotate(${(1 - enter) * 6}deg) scale(${1 - exit * 0.06})`;
  el.style.opacity = 1 - P(t, 20.15, 20.5);

  const m = META.mobile;
  // Home hero, tap "Book online", then the booking page plays at 1.2x.
  let k;
  if (t < 16.05) k = 0;
  else if (t < 16.2) k = 4;
  else k = Math.min(m.frames - 1, 5 + Math.floor((t - 16.2) * FPS * 1.2));
  setSrc($("#phoneSeq"), seqSrc("mobile", k));
  const touch = $("#phoneTouch");
  const ev = lastEvent(m.meta, k, (f) => f.phase === "tap");
  if (ev) {
    const since = k === 4 ? (t - 16.05) * FPS * 1.2 : k - ev.k;
    const age = since / (FPS * 1.2);
    const alpha = clamp(1 - (age - 0.25) / 0.2) * clamp(age / 0.05 + 0.3);
    touchAt(touch, ev.x, ev.y, alpha, P(age, 0, 0.12) * (1 - P(age, 0.12, 0.3)), P(age, 0.02, 0.5, E.outCubic));
  } else touch.style.opacity = 0;
  return { sendAt: 16.2 + (m.frames - 1 - 5) / (FPS * 1.2), send: m.meta[m.frames - 1] };
}

function sceneHubTitle(t, phone) {
  const el = $("#hubTitle");
  const [a, b] = T.hubTitle;
  const on = t >= a && t < b - HUB_SHIFT;
  show(el, on);
  if (!on) return;
  // Circle opens from the "Send my request" button.
  const sendT = phone ? phone.sendAt : 19.3;
  const r = 2300 * P(t, sendT + 0.15, sendT + 1.05, E.inOutCubic);
  const px = $("#phoneTouch").getBoundingClientRect();
  const cx = px.width ? px.left + px.width / 2 : 1270;
  const cy = px.height ? px.top + px.height / 2 : 820;
  el.style.clipPath = t < sendT + 1.05 ? `circle(${r}px at ${cx}px ${cy}px)` : "none";
  const th = t + HUB_SHIFT;
  const wipe = P(th, 22.3, 22.9, E.inOutQuart);
  el.style.transform = `translateY(${-wipe * 100}%)`;
  const inner = el.querySelector(".inner");
  inner.style.transform = `translateY(${wipe * 260}px)`;
  inner.style.opacity = 1 - P(th, 22.25, 22.7);
  const lock = el.querySelector(".lockup");
  const pl = P(t, 19.95, 20.85, E.outExpo);
  lock.style.opacity = pl;
  lock.style.transform = `translateY(${(1 - pl) * 30}px) scale(${0.96 + 0.04 * pl})`;
  riseLines(el, t, 20.25);
}

function sceneHub(t) {
  const el = $("#bHub");
  const on = t >= 22.2 && t < 34.4;
  show(el, on);
  if (!on) return;
  const enter = P(t, 22.3, 23.3, E.outCubic);
  const exit = P(t, 33.3, 34.05, E.inCubic);
  const v = setBrowser(el, RIGHT, `translate(${exit * 1100}px, ${(1 - enter) * 60}px) rotate(${exit * 4}deg)`);
  el.style.opacity = 1 - P(t, 33.7, 34.05);
  const cam = el.querySelector(".cam");
  const base = $("#hubBase");
  const seq = $("#hubSeq");
  const url = el.querySelector(".url span");
  const cur = $("#cursor");
  const dim = $("#hubDim");
  const lift = $("#hubLift");
  let zoom = 1, fx = 720, fy = 450;

  // H1 overview: start close on the greeting, pull back, then spotlight "Needs attention".
  if (t < 26.5) {
    setSrc(base, `${CAP}prep/h_overview.jpg`);
    url.textContent = "513homeinspections.com/hub";
    zoom = lerp(1.42, 1, P(t, 22.4, 24.1, E.inOutCubic));
    fx = 865; fy = 110;
    const sp = P(t, 24.5, 25.1, E.inOutCubic) * (1 - P(t, 25.95, 26.35, E.inOutCubic));
    dim.style.opacity = sp;
    const R = { x: 938, y: 372, w: 470, h: 489 };
    lift.style.left = R.x + "px"; lift.style.top = R.y + "px";
    lift.style.width = R.w + "px"; lift.style.height = R.h + "px";
    lift.querySelector("img").style.transform = `translate(${-R.x}px, ${-R.y}px)`;
    lift.style.opacity = sp > 0 ? 1 : 0;
    lift.style.transform = `scale(${1 + 0.045 * sp})`;
    lift.style.boxShadow = `0 40px 80px -24px rgb(14 26 43 / ${0.55 * sp}), 0 0 0 1px rgb(255 255 255 / ${0.6 * sp})`;
    seq.style.opacity = 0;
  } else {
    dim.style.opacity = 0;
    lift.style.opacity = 0;
  }

  // H2 leads: dissolve to the board, cursor arrives, the captured drag plays.
  const L = META.leads;
  if (t >= 26.2 && t < 30.0) {
    const xf = P(t, 26.2, 26.55, E.inOutCubic);
    setSrc(base, `${CAP}prep/h_overview.jpg`);
    seq.style.opacity = xf;
    const k = clamp(Math.floor((t - 27.35) * FPS), 0, L.frames - 1);
    setSrc(seq, seqSrc("leads", k));
    url.textContent = "513homeinspections.com/hub/leads";
    const zin = P(t, 26.5, 27.3, E.inOutCubic);
    zoom = lerp(1, 1.2, zin);
    fx = lerp(720, 1440, zin); fy = lerp(450, 300, zin);
    const f = L.meta[k];
    const appear = P(t, 26.65, 26.95);
    const arrive = P(t, 26.65, 27.3, E.inOutCubic);
    const x = t < 27.35 ? lerp(980, f.x, arrive) : f.x;
    const y = t < 27.35 ? lerp(720, f.y, arrive) : f.y;
    const press = L.meta.findIndex((m) => m.down);
    const ripple = k >= press ? P(t, 27.35 + press / FPS, 27.35 + press / FPS + 0.45, E.outCubic) : 0;
    cursorAt(cur, x, y, f.down, ripple, appear);
  }

  // H3 schedule: dissolve, cursor glides over, drag + menu + confirm play at 1.2x.
  const S = META.sched;
  if (t >= 29.6) {
    const xf = P(t, 29.7, 30.05, E.inOutCubic);
    setSrc(base, seqSrc("leads", L.frames - 1));
    seq.style.opacity = xf;
    const SP = 1.3;
    const t0 = 30.5;
    const k = clamp(Math.floor((t - t0) * FPS * SP), 0, S.frames - 1);
    setSrc(seq, seqSrc("sched", k));
    url.textContent = "513homeinspections.com/hub/schedule";
    // Camera: week grid, then drift to the menu once it opens.
    const toMenu = P(t, t0 + S.release / (FPS * SP), t0 + S.release / (FPS * SP) + 0.7, E.inOutCubic);
    zoom = 1.2;
    fx = 1440;
    fy = lerp(300, 900, toMenu);
    const f = S.meta[k];
    const lastLeads = L.meta[L.frames - 1];
    const arrive = P(t, 29.9, 30.5, E.inOutCubic);
    const x = t < t0 ? lerp(lastLeads.x, f.x, arrive) : f.x;
    const y = t < t0 ? lerp(lastLeads.y, f.y, arrive) : f.y;
    let ripple = 0;
    for (const at of [1, S.click]) {
      const ts = t0 + at / (FPS * SP);
      if (t >= ts && t < ts + 0.5) ripple = P(t, ts, ts + 0.45, E.outCubic);
    }
    cursorAt(cur, x, y, f.down, ripple, 1 - P(t, 33.1, 33.4));
  }
  setCam(cam, v, zoom, fx, fy);
}

function sceneTablet(t) {
  const el = $("#tablet");
  const on = t >= 33.4 && t < 38.7;
  show(el, on);
  if (!on) return;
  const enter = P(t, 33.55, 34.55, E.outExpo);
  const exit = P(t, 37.85, 38.6, E.inCubic);
  const x = 1000, y = 72;
  el.style.transform = `translate(${x + exit * 1000}px, ${y + (1 - enter) * 1000}px) rotate(${(1 - enter) * -5 + exit * 5}deg) scale(${lerp(0.985, 1.0, P(t, 34, 37.8, E.inOutSine))})`;
  el.style.opacity = 1 - P(t, 38.3, 38.6);
  const m = META.sign;
  // Hold the cover, flick through the three documents, then sign at near real speed.
  const segs = [
    [0, 1, 0.12],
    [1, 70, 2.3],
    [70, 80, 2.0],
    [80, 108, 1.7],
    [108, 202, 1.12],
    [202, 229, 1.7],
    [229, 262, 1.0],
  ];
  const t0 = 34.15;
  const k = clamp(remap(segs, Math.max(0, t - t0)), 0, m.frames - 1);
  setSrc($("#tabletSeq"), seqSrc("sign", k));
  const touch = $("#tabletTouch");
  const f = m.meta[k];
  if (f.phase === "sign") {
    touchAt(touch, f.x, f.y, 0.95, f.down ? 0.25 : 0, 0);
  } else {
    const ev = lastEvent(m.meta, k, (x) => x.phase === "tap" || x.phase === "sign");
    if (ev) {
      const age = (k - ev.k) / (FPS * 1.4);
      const isTap = ev.phase === "tap";
      const alpha = clamp(1 - (age - (isTap ? 0.25 : 0.05)) / 0.2);
      touchAt(touch, ev.x, ev.y, alpha, isTap ? P(age, 0, 0.12) * (1 - P(age, 0.12, 0.3)) : 0, isTap ? P(age, 0.02, 0.5, E.outCubic) : 0);
    } else touch.style.opacity = 0;
  }
}

function sceneWall(t) {
  const el = $("#wall");
  const on = t >= 37.9 && t < 41.7;
  show(el, on);
  if (!on) return;
  const enter = P(t, 38.0, 39.0, E.outCubic);
  el.style.opacity = enter;
  const plane = el.querySelector(".wall-plane");
  plane.style.transform = `perspective(2600px) rotateX(${lerp(30, 22, enter)}deg) rotateY(-10deg) rotateZ(-12deg) scale(${lerp(0.94, 1, enter)})`;
  $$(".wall-col").forEach((c) => {
    const sp = parseFloat(c.dataset.speed);
    c.style.transform = `translateY(${-(t - 37.9) * 70 * sp + (sp - 1) * 120}px)`;
  });
}

function sceneEnd(t) {
  const el = $("#end");
  const [a, b] = T.end;
  const on = t >= a && t < b;
  show(el, on);
  if (!on) return;
  const wipe = P(t, a, a + 0.65, E.inOutQuart);
  el.style.transform = `translateY(${(1 - wipe) * 100}%)`;
  const inner = el.querySelector(".inner");
  inner.style.transform = `translateY(${(1 - wipe) * -200}px) scale(${lerp(1, 1.02, P(t, a + 0.6, b, E.inOutSine))})`;
  const mark = el.querySelector(".mark");
  const pm = P(t, a + 0.45, a + 1.15, E.outExpo);
  mark.style.opacity = pm;
  mark.style.transform = `scale(${0.85 + 0.15 * pm})`;
  fadeUp(el.querySelector(".label"), t, a + 0.6, 0.8, 12);
  riseLines(el, t, a + 0.7, 0.1, 1.1);
  el.querySelectorAll(".chips span").forEach((s, i) => fadeUp(s, t, a + 1.25 + i * 0.07, 0.7, 14));
  fadeUp(el.querySelector(".site"), t, a + 1.6, 0.8, 10);
}

function sceneLogos(t) {
  const el = $("#logos");
  const [a, b] = T.logos;
  const on = t >= a;
  show(el, on);
  if (!on) return;
  // Hard cut on each logo with a white exposure flash and a settle.
  const cuts = [
    { img: $("#logoOL"), at: a, until: a + 1.2 },
    { img: $("#logoJO"), at: a + 1.2, until: a + 2.45 },
  ];
  let flash = 0;
  for (const c of cuts) {
    const live = t >= c.at && t < c.until;
    c.img.style.opacity = live ? Math.min(1, (t - c.at) / 0.04) : 0;
    if (!live) continue;
    const s = P(t, c.at, c.at + 0.9, E.outExpo);
    const bl = 1 - P(t, c.at, c.at + 0.22, E.outCubic);
    c.img.style.transform = `scale(${1.1 - 0.1 * s})`;
    c.img.style.filter = `blur(${bl * 10}px) drop-shadow(0 0 ${bl * 40}px rgb(255 255 255 / ${0.6 * bl}))`;
    flash = Math.max(flash, 0.85 * (1 - P(t, c.at, c.at + 0.2, E.outCubic)));
  }
  $("#flash").style.opacity = flash;
}

/* ---------- Seek ---------- */
window.seek = async (t) => {
  pending = [];
  sceneIntro(t);
  sceneSite(t);
  const phone = scenePhone(t);
  sceneHubTitle(t, phone || { sendAt: 16.2 + (META.mobile.frames - 1 - 5) / (FPS * 1.2) });
  const th = t + HUB_SHIFT;
  sceneHub(th);
  sceneTablet(th);
  sceneWall(th);
  sceneEnd(th);
  sceneLogos(th);
  caption($("#tb-w2"), t, ...T.w2);
  caption($("#tb-w3"), t, ...T.w3);
  caption($("#tb-w4"), t, ...T.w4);
  caption($("#tb-h1"), th, ...T.h1);
  caption($("#tb-h2"), th, ...T.h2);
  caption($("#tb-h3"), th, ...T.h3);
  caption($("#tb-h4"), th, ...T.h4);
  caption($("#tb-m"), th, ...T.mont);
  // Paper ground is hidden behind full-screen panels; keep it static.
  await Promise.all(pending);
};

window.ready = (async () => {
  for (const img of $$("img[data-src]")) img.src = CAP + img.dataset.src;
  await document.fonts.load('700 96px "Jakarta"');
  await document.fonts.load('500 27px "Jakarta"');
  await document.fonts.ready;
  for (const d of ["leads", "sched", "sign", "mobile"]) META[d] = await (await fetch(`${CAP}seq/${d}/meta.json`)).json();
  await Promise.all($$("img").filter((i) => i.src).map((i) => i.decode().catch(() => {})));
  window.FPS = FPS;
  window.DURATION = DURATION;
  await window.seek(0);
  return true;
})();
