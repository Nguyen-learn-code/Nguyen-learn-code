// Shared helpers for every generated SVG. Zero dependencies.

export const FONTS = {
  display: "'Playfair Display', 'Playfair', Georgia, 'Times New Roman', serif",
  body: "'Be Vietnam Pro', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  mono: "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
};

// Design-system palette (section 6 of the brief).
export const C = {
  deepOcean: '#123B4A',
  coastalTeal: '#428F91',
  turquoise: '#5CBFC4',
  sand: '#F3E9D2',
  sunrise: '#DB8055',
  foam: '#FAF8F2',
  midnight: '#0B192C',
};

// Deterministic PRNG (mulberry32) so regenerated files only change when inputs change.
export function rng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.int = (a, b) => Math.floor(a + (b - a + 1) * next());
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  return next;
}

export const f = (n) => Math.round(n * 10) / 10;
export const f2 = (n) => Math.round(n * 100) / 100;

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Smooth open/closed path through points (Catmull-Rom -> cubic Bézier).
export function smooth(pts, closed = false) {
  const n = pts.length;
  if (n < 2) return '';
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = closed ? pts[(i + 2) % n] : pts[Math.min(i + 2, n - 1)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

// Dense polyline samples along a Catmull-Rom curve (useful for building polygons).
export function sample(pts, step = 6) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n - 1)];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const k = Math.max(2, Math.ceil(len / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}

export const poly = (pts, close = true) =>
  'M' + pts.map((p) => `${f(p[0])},${f(p[1])}`).join('L') + (close ? 'Z' : '');

// y on a polyline for a given x (points sorted by x).
export function yAt(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return pts[pts.length - 1][1];
}

// Natural ridgeline: midpoint displacement between control points.
export function ridge(ctrl, rand, amp = 6, depth = 4) {
  const out = [ctrl[0]];
  const rec = (a, b, d, A) => {
    if (d === 0) { out.push(b); return; }
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (rand() - 0.5) * A];
    rec(a, m, d - 1, A * 0.55);
    rec(m, b, d - 1, A * 0.55);
  };
  for (let i = 1; i < ctrl.length; i++) rec(ctrl[i - 1], ctrl[i], depth, amp);
  return out;
}

const h2r = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const r2h = (r) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = h2r(a), B = h2r(b); return r2h(A.map((v, i) => v + (B[i] - v) * t)); };

// --- Time in Nha Trang (Asia/Ho_Chi_Minh, UTC+7, no DST) ---
export function vnTime(date = new Date()) {
  const t = new Date(date.getTime() + 7 * 3600e3);
  return { h: t.getUTCHours(), m: t.getUTCMinutes(), iso: t.toISOString().slice(0, 10), date: t };
}

export const STATE_WINDOWS = {
  sunrise: [5 * 60, 8 * 60],
  day: [8 * 60, 16 * 60 + 30],
  sunset: [16 * 60 + 30, 18 * 60 + 30],
  // night: everything else
};

export function stateAt(date = new Date()) {
  const { h, m } = vnTime(date);
  const mins = h * 60 + m;
  for (const [k, [a, b]] of Object.entries(STATE_WINDOWS)) if (mins >= a && mins < b) return k;
  return 'night';
}

// Simple word-wrap by an estimated character budget.
export function wrap(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars) { if (cur) lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

export const svgOpen = (w, h, title, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}"${extra}>\n<title>${esc(title)}</title>\n`;
