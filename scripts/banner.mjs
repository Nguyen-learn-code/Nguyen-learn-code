// Beyond the Horizon — programmatic, layered, animated SVG banner of Nha Trang Bay.
// Every scene element is its own layer (sky, sun/moon, clouds, ranges, Hon Tre,
// city, sea, waves, boats, shore, Tram Huong Tower, palms, road, birds, title).
// Animation is pure SMIL so it plays inside a GitHub README <img>.

import { rng, f, f2, esc, smooth, sample, poly, yAt, ridge, mix, FONTS, svgOpen } from './lib/svg.mjs';

export const W = 1500, H = 500, HZ = 232;

// ---------------------------------------------------------------------------
// Time-of-day states. Nha Trang Bay faces EAST: the sun rises out of the sea
// (right) and sets behind the western mountains (left, behind the city).
// ---------------------------------------------------------------------------
export const STATES = {
  sunrise: {
    label: 'SUNRISE', icon: '◒', window: '05:00 – 08:00',
    sky: [['0', '#26315C'], ['.38', '#5B4F86'], ['.72', '#C47D7E'], ['.9', '#F2B387'], ['1', '#FCD9A6']],
    sun: { x: 1300, y: 236, r: 19, core: '#FFF1CF', glow: '#FFB772', glowR: 230, op: 0.95 },
    moon: null, stars: 0.35,
    sea: [['0', '#EDBE9C'], ['.1', '#B79AA6'], ['.42', '#4F8698'], ['1', '#1F4E61']],
    glitter: { x: 1300, color: '#FFD9A0', op: 0.95, w: 1 },
    waveHi: '#F9D7B9', waveLo: '#1B4558', waveOp: 0.42, shallow: '#7FC2BE',
    mtn: ['#8A7AA0', '#6A6390', '#4A4E72'], haze: '#E8AF9C',
    island: ['#3C4C6A', '#8E7A8C'], islandDeep: '#2C3955', distant: '#9F8AA6',
    city: '#A99AAE', cityShade: '#655D80', cityGlass: '#D8B2A6', winLit: 0.14,
    sand: '#E9CFB3', wet: '#B79E92', foam: '#FFF3E4',
    park: '#36564A', tree: ['#2C473E', '#6E7F5E'], road: '#4F4B5C', roadLine: '#E9C77A', stone: '#DCC9BD', stoneShade: '#A3949E',
    tower: '#F8E7D3', towerShade: '#B49FAE', glass: ['#7FA6D6', '#2F5C97'], towerGlow: 0.18,
    palm: ['#203430', '#56684F'], trunk: '#594943',
    cloud: ['#FFCFA8', '#8E749B'], cloudOp: 0.9,
    text: '#FFF7EC', shadow: '#2A2140', lights: 0.3, lightDir: 1, birds: true,
    tint: ['#FF9D6B', 0.07],
  },
  day: {
    label: 'DAYTIME', icon: '○', window: '08:00 – 16:30',
    sky: [['0', '#2B78BE'], ['.45', '#5DA6DA'], ['.82', '#A8D5EB'], ['1', '#E2F2F4']],
    sun: { x: 1235, y: 62, r: 21, core: '#FFFDF0', glow: '#FFF2C2', glowR: 190, op: 0.85 },
    moon: null, stars: 0,
    sea: [['0', '#8ED0D2'], ['.12', '#5CBFC4'], ['.5', '#2F9AA6'], ['1', '#14606F']],
    glitter: { x: 1235, color: '#FFFFFF', op: 0.85, w: 1.25 },
    waveHi: '#E6FAF8', waveLo: '#145A67', waveOp: 0.45, shallow: '#9DE3DA',
    mtn: ['#8FB0C2', '#6B9496', '#4E7C66'], haze: '#CFE6EE',
    island: ['#36704F', '#73A26C'], islandDeep: '#2B5B43', distant: '#8FB2BD',
    city: '#EEF2F2', cityShade: '#A9BDC6', cityGlass: '#6E9DB8', winLit: 0,
    sand: '#F3E9D2', wet: '#CDBFA5', foam: '#FFFFFF',
    park: '#4C8A4F', tree: ['#2F6A3E', '#7FB164'], road: '#6A7277', roadLine: '#F3D27A', stone: '#ECE6DA', stoneShade: '#BDB6A8',
    tower: '#FBF9F3', towerShade: '#C9C3B6', glass: ['#86CBEF', '#1E5F9F'], towerGlow: 0,
    palm: ['#2A5A36', '#79A65A'], trunk: '#8A7358',
    cloud: ['#FFFFFF', '#C9DCE8'], cloudOp: 0.95,
    text: '#FFFFFF', shadow: '#0E3A5A', lights: 0, lightDir: 0.6, birds: true,
    tint: ['#FFFFFF', 0],
  },
  sunset: {
    label: 'SUNSET', icon: '◓', window: '16:30 – 18:30',
    sky: [['0', '#2F3570'], ['.35', '#7B5590'], ['.68', '#DD7A6C'], ['.88', '#F5A86A'], ['1', '#FBC98A']],
    sun: { x: 182, y: 160, r: 23, core: '#FFE3A6', glow: '#FF9558', glowR: 260, op: 0.95 },
    moon: null, stars: 0.12,
    sea: [['0', '#E3A08C'], ['.14', '#A7849F'], ['.48', '#4A6D8C'], ['1', '#1F3D58']],
    glitter: { x: 860, color: '#FFC08A', op: 0.55, w: 2.2 },
    waveHi: '#F7C2A8', waveLo: '#1A3450', waveOp: 0.4, shallow: '#8FAFC0',
    mtn: ['#7C5A82', '#5A4570', '#3B3358'], haze: '#E79A86',
    island: ['#5D5378', '#9C6E7E'], islandDeep: '#40395E', distant: '#A57F97',
    city: '#C59C99', cityShade: '#5F4D70', cityGlass: '#F2B48E', winLit: 0.3,
    sand: '#E2BFA6', wet: '#A98E90', foam: '#FFEDE0',
    park: '#33473F', tree: ['#2A3A36', '#7A6A55'], road: '#4A4256', roadLine: '#F0B870', stone: '#D9BCB0', stoneShade: '#93808E',
    tower: '#F9DEC6', towerShade: '#A78298', glass: ['#7F86C9', '#3A4F97'], towerGlow: 0.35,
    palm: ['#1F2B2B', '#5D584A'], trunk: '#4E3F3E',
    cloud: ['#FFB38A', '#7A5786'], cloudOp: 0.92,
    text: '#FFF4EA', shadow: '#2B1A38', lights: 0.6, lightDir: -1, birds: true,
    tint: ['#FF8A5C', 0.08],
  },
  night: {
    label: 'NIGHT', icon: '●', window: '18:30 – 05:00',
    sky: [['0', '#050C1A'], ['.4', '#0B192C'], ['.8', '#16304F'], ['1', '#264A6C']],
    sun: null,
    moon: { x: 1240, y: 72, r: 15 }, stars: 1,
    sea: [['0', '#2A4A68'], ['.12', '#183551'], ['.5', '#0E263C'], ['1', '#071322']],
    glitter: { x: 1240, color: '#DCE9FF', op: 0.7, w: 0.8 },
    waveHi: '#6F95B8', waveLo: '#040C17', waveOp: 0.38, shallow: '#2D6A7E',
    mtn: ['#1C2C45', '#152339', '#101B2D'], haze: '#28466A',
    island: ['#0F1E33', '#1A2D47'], islandDeep: '#0B1626', distant: '#1E3350',
    city: '#1C2B42', cityShade: '#111C2E', cityGlass: '#2B3E5A', winLit: 0.55,
    sand: '#4A4F5E', wet: '#353B4A', foam: '#B8CCE0',
    park: '#13241F', tree: ['#0E1C19', '#22382F'], road: '#1C2431', roadLine: '#C9A45A', stone: '#5A5F6E', stoneShade: '#353A48',
    tower: '#FFF0D6', towerShade: '#B9A58F', glass: ['#A6ECFF', '#2B8BE0'], towerGlow: 1,
    palm: ['#0A1512', '#1D2E28'], trunk: '#231E1F',
    cloud: ['#2E4566', '#16263D'], cloudOp: 0.55,
    text: '#FAF8F2', shadow: '#000000', lights: 1, lightDir: 0, birds: false,
    tint: ['#0B192C', 0.12],
  },
};

// ---------------------------------------------------------------------------
// Geography (shared by every state)
// ---------------------------------------------------------------------------
const FAR_SAND = [[-10, 262], [150, 254], [330, 246], [480, 240], [612, 236]];
const FAR_SHORE = [[-10, 274], [117, 266], [331, 251], [480, 243], [618, 237]];
const CITY_BASE = [[-10, 259], [150, 251], [330, 243], [480, 238], [612, 234]];
const NEAR_SHORE = [[-10, 296], [120, 302], [260, 312], [400, 326], [518, 338], [640, 350], [760, 366], [900, 384], [1035, 404], [1160, 426], [1280, 448], [1400, 472], [1520, 496]];
const PROMENADE = [[-10, 322], [120, 330], [260, 341], [400, 355], [518, 367], [640, 381], [760, 399], [900, 421], [1035, 445], [1160, 470], [1270, 496], [1320, 512]];
const ROAD_TOP = [[-10, 432], [150, 444], [300, 460], [420, 478], [520, 498], [560, 512]];
const TOWER = { x: 420, y: 414, s: 0.78 };
const nearShore = sample(NEAR_SHORE, 5);
const promenade = sample(PROMENADE, 5);
const SEAWARD = [0.16, -0.99]; // unit normal pointing from beach to sea

// ---------------------------------------------------------------------------
function defs(S) {
  const stops = (arr) => arr.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
  const L = S.lightDir;
  const lit = L > 0 ? ['0', '1'] : ['1', '0'];
  return `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${stops(S.sky)}</linearGradient>
<linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="${HZ}" x2="0" y2="${H}">${stops(S.sea)}</linearGradient>
<radialGradient id="sunGlow"><stop offset="0" stop-color="${S.sun?.glow ?? '#fff'}" stop-opacity=".95"/><stop offset=".22" stop-color="${S.sun?.glow ?? '#fff'}" stop-opacity=".45"/><stop offset=".55" stop-color="${S.sun?.glow ?? '#fff'}" stop-opacity=".12"/><stop offset="1" stop-color="${S.sun?.glow ?? '#fff'}" stop-opacity="0"/></radialGradient>
<radialGradient id="moonGlow"><stop offset="0" stop-color="#DDE8FF" stop-opacity=".55"/><stop offset=".3" stop-color="#9FB8E0" stop-opacity=".18"/><stop offset="1" stop-color="#9FB8E0" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".95"/><stop offset=".35" stop-color="#FFC86B" stop-opacity=".35"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></radialGradient>
<radialGradient id="bulb"><stop offset="0" stop-color="#FFFDF0" stop-opacity="1"/><stop offset=".3" stop-color="#FFF3C0" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient>
<radialGradient id="towerHalo"><stop offset="0" stop-color="#FFE9C4" stop-opacity=".55"/><stop offset=".45" stop-color="#9ED8FF" stop-opacity=".16"/><stop offset="1" stop-color="#9ED8FF" stop-opacity="0"/></radialGradient>
<linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="${S.cloud[0]}"/><stop offset="1" stop-color="${S.cloud[1]}"/></linearGradient>
<linearGradient id="islandG" x1="0" y1="0" x2="1" y2="0"><stop offset="${lit[0]}" stop-color="${S.island[0]}"/><stop offset="${lit[1]}" stop-color="${S.island[1]}"/></linearGradient>
${S.mtn.map((c, i) => `<linearGradient id="mtn${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, S.haze, 0.55 - i * 0.12)}"/></linearGradient>`).join('')}
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.haze}" stop-opacity="0"/><stop offset=".7" stop-color="${S.haze}" stop-opacity=".45"/><stop offset="1" stop-color="${S.haze}" stop-opacity=".1"/></linearGradient>
<linearGradient id="petal" x1="0" y1="0" x2="1" y2="0"><stop offset="${L >= 0 ? 0 : 1}" stop-color="${S.towerShade}"/><stop offset=".55" stop-color="${mix(S.tower, S.towerShade, 0.25)}"/><stop offset="${L >= 0 ? 1 : 0}" stop-color="${S.tower}"/></linearGradient>
<linearGradient id="petalB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.towerShade}"/><stop offset="1" stop-color="${mix(S.towerShade, S.tower, 0.35)}"/></linearGradient>
<linearGradient id="uplight" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFE2A8" stop-opacity="${0.55 * S.towerGlow}"/><stop offset=".6" stop-color="#FFE2A8" stop-opacity="${0.12 * S.towerGlow}"/><stop offset="1" stop-color="#FFE2A8" stop-opacity="0"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.glass[0]}"/><stop offset="1" stop-color="${S.glass[1]}"/></linearGradient>
<linearGradient id="shallow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.shallow}" stop-opacity="0"/><stop offset="1" stop-color="${S.shallow}" stop-opacity=".75"/></linearGradient>
<linearGradient id="vignette" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${S.lights > 0.9 ? 0.35 : 0.18}"/></linearGradient>
<linearGradient id="treeG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L >= 0 ? S.tree[0] : S.tree[1]}"/><stop offset="1" stop-color="${L >= 0 ? S.tree[1] : S.tree[0]}"/></linearGradient>
<linearGradient id="treeG2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.tree[1]}"/><stop offset=".7" stop-color="${S.tree[0]}"/></linearGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="forest" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.55 1.1" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="shadow" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="1.5" stdDeviation="2.5" flood-color="${S.shadow}" flood-opacity=".55"/></filter>
<clipPath id="seaClip"><path d="${seaPolygon()}"/></clipPath>
<clipPath id="landClip"><path d="${poly([...nearShore, [1520, 512], [-10, 512]])}"/></clipPath>
</defs>`;
}

function seaPolygon() {
  const far = sample(FAR_SHORE, 6);
  return poly([...far, [618, HZ], [1520, HZ], [1520, 496], ...[...nearShore].reverse()]);
}

// ---------------------------------------------------------------------------
function stars(S, R) {
  if (!S.stars) return '';
  let out = '';
  const n = S.stars > 0.9 ? 150 : 40;
  const maxY = S.stars > 0.9 ? HZ - 25 : 95;
  for (let i = 0; i < n; i++) {
    const x = R.range(0, W), y = R.range(4, maxY) * (0.35 + 0.65 * R());
    const r = R() < 0.08 ? R.range(1.1, 1.6) : R.range(0.35, 0.95);
    const op = f2(S.stars * R.range(0.35, 1) * (1 - (y / maxY) * 0.5));
    if (i % 4 === 0) {
      const d = f(R.range(3, 8)), b = f(-R.range(0, 8));
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f2(r)}" fill="#FFF8E7" opacity="${op}"><animate attributeName="opacity" values="${op};${f2(op * 0.25)};${op}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`;
    } else out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f2(r)}" fill="#FFF8E7" opacity="${op}"/>`;
  }
  return `<g id="stars">${out}</g>`;
}

function sun(S, second = false) {
  const s = S.sun;
  if (!s) return '';
  if (second) // glow that bleeds over the ridgeline in front of a setting sun
    return `<circle cx="${s.x}" cy="${s.y}" r="${s.glowR * 0.55}" fill="url(#sunGlow)" opacity=".55"/>`;
  const rays = S.label === 'DAYTIME' ? '' : Array.from({ length: 9 }, (_, i) => {
    const a = (-180 + 22.5 * i) * Math.PI / 180 + (s.x < 600 ? 0.1 : -0.1);
    const a1 = a - 0.035, a2 = a + 0.035, L = 420;
    return `<path d="M${s.x},${s.y}L${f(s.x + Math.cos(a1) * L)},${f(s.y + Math.sin(a1) * L)}L${f(s.x + Math.cos(a2) * L)},${f(s.y + Math.sin(a2) * L)}Z"/>`;
  }).join('');
  return `<g id="sun">
<circle cx="${s.x}" cy="${s.y}" r="${s.glowR}" fill="url(#sunGlow)" opacity="${s.op}"><animate attributeName="opacity" values="${s.op};${f2(s.op * 0.82)};${s.op}" dur="9s" repeatCount="indefinite"/></circle>
${rays ? `<g fill="${s.core}" opacity=".07">${rays}<animate attributeName="opacity" values=".04;.09;.04" dur="11s" repeatCount="indefinite"/></g>` : ''}
<circle cx="${s.x}" cy="${s.y}" r="${s.r * 1.7}" fill="${s.core}" opacity=".28"/>
<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.core}"/>
</g>`;
}

function moon(S) {
  const m = S.moon;
  if (!m) return '';
  return `<g id="moon">
<circle cx="${m.x}" cy="${m.y}" r="${m.r * 9}" fill="url(#moonGlow)"><animate attributeName="opacity" values="1;.8;1" dur="10s" repeatCount="indefinite"/></circle>
<mask id="moonMask"><rect x="${m.x - 30}" y="${m.y - 30}" width="60" height="60" fill="#fff"/><circle cx="${m.x + m.r * 0.62}" cy="${m.y - m.r * 0.38}" r="${m.r * 0.98}" fill="#000"/></mask>
<g mask="url(#moonMask)"><circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="#F6F1DE"/>
<circle cx="${m.x - 5}" cy="${m.y + 3}" r="3" fill="#D9D2BC" opacity=".6"/><circle cx="${m.x - 8}" cy="${m.y - 4}" r="1.8" fill="#D9D2BC" opacity=".5"/><circle cx="${m.x - 1}" cy="${m.y + 9}" r="1.5" fill="#D9D2BC" opacity=".5"/></g>
</g>`;
}

// --- Clouds: cumulus banks near the horizon + high cirrus streaks, drifting in two seamless loops.
function cloudShape(R, x, y, w, h, kind) {
  let s = '';
  if (kind === 'streak') {
    const n = R.int(3, 5);
    for (let i = 0; i < n; i++) {
      const cx = x + (i - n / 2) * (w / n) * R.range(0.7, 1.1);
      s += `<ellipse cx="${f(cx)}" cy="${f(y + R.range(-h, h) * 0.3)}" rx="${f((w / n) * R.range(0.8, 1.4))}" ry="${f(h * R.range(0.25, 0.5))}"/>`;
    }
  } else {
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(h * 0.28)}"/>`;
    const n = R.int(5, 8);
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * 2 - 1;
      const r = h * R.range(0.3, 0.52) * (1 - 0.45 * Math.abs(t));
      s += `<circle cx="${f(x + t * w * 0.38)}" cy="${f(y - r * R.range(0.35, 0.8))}" r="${f(r)}"/>`;
    }
  }
  return s;
}
function clouds(S, R) {
  const layer = (n, yMin, yMax, sc, dur, op, kinds) => {
    let one = '';
    for (let i = 0; i < n; i++) {
      const kind = R.pick(kinds);
      const x = (i + R.range(0.1, 0.9)) * (W / n);
      const y = R.range(yMin, yMax);
      const depth = (y - 20) / (HZ - 20);
      const w = (kind === 'streak' ? R.range(180, 320) : R.range(90, 190)) * sc * (1.2 - depth * 0.6);
      const h = (kind === 'streak' ? R.range(10, 18) : R.range(28, 46)) * sc * (1.2 - depth * 0.6);
      one += `<g fill="url(#cloud)">${cloudShape(R, x, y, w, h, kind)}</g>`;
    }
    return `<g opacity="${op}"><g>${one}<g transform="translate(${W},0)">${one}</g><animateTransform attributeName="transform" type="translate" from="0 0" to="${-W} 0" dur="${dur}s" repeatCount="indefinite"/></g></g>`;
  };
  return `<g id="clouds" opacity="${S.cloudOp}">
${layer(6, 26, 120, 1, 420, 0.75, ['streak', 'streak', 'cumulus'])}
${layer(7, 150, 205, 0.75, 300, 0.95, ['cumulus', 'cumulus', 'streak'])}
</g>`;
}

// --- Mountain ranges west of the city (layered, hazy) ---
function ranges(S, R) {
  const A = ridge([[-10, 178], [60, 160], [130, 176], [205, 150], [290, 170], [370, 156], [450, 182], [520, 196], [590, 214], [660, 232], [700, 238]], R, 9);
  const B = ridge([[-10, 204], [50, 192], [120, 206], [190, 188], [260, 206], [340, 199], [420, 214], [500, 222], [580, 232], [640, 240]], R, 6);
  const Cc = ridge([[-10, 226], [80, 216], [160, 228], [240, 221], [330, 233], [420, 236], [520, 241], [620, 244]], R, 4);
  const close = (p) => poly([...p, [p[p.length - 1][0], 270], [-10, 270]]);
  return { far: `<path d="${close(A)}" fill="url(#mtn0)"/>`, rest: `<path d="${close(B)}" fill="url(#mtn1)"/><rect x="0" y="180" width="700" height="70" fill="url(#haze)" opacity=".5"/><path d="${close(Cc)}" fill="url(#mtn2)"/>` };
}

// --- Hon Tre island, Vinpearl sign, resort, ferris wheel, cable car ---
function honTre(S, R) {
  const top = ridge([[600, 238], [650, 227], [700, 213], [750, 199], [800, 187], [845, 175], [880, 163], [910, 168], [942, 157], [975, 166], [1010, 180], [1050, 194], [1095, 204], [1140, 212], [1190, 222], [1240, 230], [1290, 238]], R, 7);
  const foot = ridge([[690, 238], [740, 228], [800, 222], [860, 214], [920, 218], [985, 210], [1040, 222], [1100, 228], [1170, 238]], R, 4);
  const island = poly([...top, [1290, 240], [600, 240]]);
  const footP = poly([...foot, [1170, 240], [690, 240]]);
  // ravines running down from the peaks
  let rav = '';
  for (const [x, y] of [[880, 165], [942, 158], [975, 167], [845, 176], [1050, 195], [800, 188], [1010, 181]]) {
    const pts = [[x, y]];
    let cx = x, cy = y;
    for (let k = 0; k < 4; k++) { cx += R.range(-7, 7); cy += R.range(9, 14); pts.push([cx, Math.min(cy, 236)]); }
    rav += `<path d="${smooth(pts)}"/>`;
  }
  const L = S.lights;
  // resort strip at the island's western foot
  let resort = '';
  const RR = rng(41);
  for (let x = 880; x < 1080; x += RR.range(5, 9)) {
    const h = RR.range(2, 6), y = 236 - h;
    resort += `<rect x="${f(x)}" y="${f(y)}" width="${f(RR.range(3, 6))}" height="${f(h)}"/>`;
  }
  let resortLights = '';
  if (L > 0.2) for (let i = 0; i < 40; i++) resortLights += `<circle cx="${f(RR.range(880, 1085))}" cy="${f(RR.range(229, 236))}" r=".7"/>`;
  // ferris wheel (Vinpearl), slowly rotating
  const fw = { x: 1095, y: 220, r: 12 };
  let spokes = '';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; spokes += `M${fw.x},${fw.y}L${f(fw.x + Math.cos(a) * fw.r)},${f(fw.y + Math.sin(a) * fw.r)}`; }
  const wheelCol = L > 0.5 ? '#FFD9F0' : mix(S.city, '#ffffff', 0.4);
  const wheel = `<g id="ferris-wheel" stroke="${wheelCol}" fill="none" stroke-width=".6" opacity="${L > 0.5 ? 1 : 0.8}">
<path d="M${fw.x - 6},236L${fw.x},${fw.y}L${fw.x + 6},236"/>
<g><circle cx="${fw.x}" cy="${fw.y}" r="${fw.r}" ${L > 0.5 ? 'stroke="#FF8FCF" stroke-dasharray="1 1.6" stroke-width="1.1"' : ''}/><path d="${spokes}" stroke-width=".35"/>
<animateTransform attributeName="transform" type="rotate" from="0 ${fw.x} ${fw.y}" to="360 ${fw.x} ${fw.y}" dur="90s" repeatCount="indefinite"/></g></g>`;
  // VINPEARL sign — small, uppercase, on the hillside facing the city
  const sign = `<text x="925" y="190" transform="rotate(-3 925 190)" font-family="${FONTS.body}" font-size="8.5" font-weight="700" letter-spacing="2.2" fill="${L > 0.5 ? '#FFF4CF' : '#F7F5EE'}" opacity="${L > 0.5 ? 1 : 0.88}" text-anchor="middle"${L > 0.5 ? ' filter="url(#glow)"' : ''}>VINPEARL${L > 0.5 ? '<animate attributeName="opacity" values="1;.82;1" dur="6s" repeatCount="indefinite"/>' : ''}</text>`;
  return `<g id="hon-tre">
<path d="${island}" fill="url(#islandG)"/>
<path d="${island}" fill="#000" opacity="${S.lights > 0.9 ? 0.18 : 0.22}" filter="url(#forest)"/>
<g fill="none" stroke="${S.islandDeep}" stroke-width="1.3" opacity=".55" stroke-linecap="round">${rav}</g>
<path d="${footP}" fill="${S.islandDeep}" opacity=".55"/>
<g fill="${L > 0.5 ? '#2A3A55' : mix(S.city, '#ffffff', 0.2)}" opacity=".9">${resort}</g>
${resortLights ? `<g fill="#FFE2A0" opacity="${L}">${resortLights}</g>` : ''}
${wheel}
${sign}
</g>`;
}

// Vinpearl cable car: tall lattice pylons from the mainland (south end of the city) out to Hon Tre.
function cableCar(S) {
  const L = S.lights;
  const col = L > 0.5 ? '#6E86A8' : mix(S.cityShade, S.city, 0.3);
  const pylon = (x, base, top) => {
    let d = `M${x - 3.2},${base}L${x - 0.6},${top}M${x + 3.2},${base}L${x + 0.6},${top}M${x - 3.5},${top}h7`;
    for (let y = base, k = 0; y > top + 2; y -= 4, k++) {
      const t1 = (base - y) / (base - top), t2 = (base - (y - 4)) / (base - top);
      const w1 = 3.2 - 2.6 * t1, w2 = 3.2 - 2.6 * t2;
      d += k % 2 ? `M${f(x - w1)},${f(y)}L${f(x + w2)},${f(y - 4)}` : `M${f(x + w1)},${f(y)}L${f(x - w2)},${f(y - 4)}`;
    }
    return d;
  };
  const pts = [[612, 226], [668, 192], [728, 186], [790, 200]];
  const cable = `M612,226Q640,214 668,192Q698,194 728,186Q760,196 790,200`;
  const cabins = [0, 1, 2, 3].map((i) =>
    `<g><rect x="-1.4" y="0" width="2.8" height="2.4" rx=".5" fill="${L > 0.5 ? '#FFE7A8' : '#E9EEF2'}"/><path d="M0,0v-2" stroke="${col}" stroke-width=".4"/><animateMotion dur="80s" begin="${-i * 20}s" repeatCount="indefinite" path="${cable}"/></g>`).join('');
  return `<g id="cable-car">
<path d="${pylon(668, 240, 192)}${pylon(728, 240, 186)}" stroke="${col}" stroke-width=".55" fill="none"/>
<path d="${cable}" stroke="${col}" stroke-width=".5" fill="none" opacity=".9"/>
<path d="${cable}" transform="translate(0,1.2)" stroke="${col}" stroke-width=".35" fill="none" opacity=".6"/>
${L > 0.5 ? pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#FF6B5E"><animate attributeName="opacity" values="1;.3;1" dur="3s" repeatCount="indefinite"/></circle>`).join('') : ''}
${cabins}
</g>`;
}

function distantIslands(S, R) {
  const a = ridge([[1330, 238], [1355, 229], [1385, 222], [1420, 228], [1452, 238]], R, 3);
  const b = ridge([[1470, 238], [1488, 232], [1512, 231]], R, 2);
  const c = ridge([[1182, 238], [1205, 233], [1222, 235], [1240, 238]], R, 2);
  return `<g id="distant-islands" fill="${S.distant}" opacity=".85">
<path d="${poly([...a, [1452, 240], [1330, 240]])}"/><path d="${poly([...b, [1512, 240], [1470, 240]])}"/><path d="${poly([...c, [1240, 240], [1182, 240]])}" opacity=".8"/></g>`;
}

// ---------------------------------------------------------------------------
// Sea: base gradient, shallow-water band, reflections, animated wave rows.
// ---------------------------------------------------------------------------
function sea(S, R) {
  let out = `<rect x="0" y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#sea)"/>`;
  // horizon haze line
  out += `<rect x="0" y="${HZ - 1}" width="${W}" height="6" fill="${S.haze}" opacity=".35" filter="url(#blur2)"/>`;
  // shallow turquoise water hugging the near beach
  out += `<g clip-path="url(#seaClip)"><path d="${smooth(NEAR_SHORE)}" fill="none" stroke="${S.shallow}" stroke-width="70" opacity=".45" filter="url(#soft)"/></g>`;
  return out;
}

function glitter(S, R) {
  const g = S.glitter;
  let out = '';
  // broad soft reflection column
  out += `<ellipse cx="${g.x}" cy="${HZ + 120}" rx="${60 * g.w}" ry="140" fill="${g.color}" opacity="${f2(g.op * 0.13)}" filter="url(#soft)"/>`;
  for (let i = 0; i < 95; i++) {
    const t = Math.pow(R(), 1.35);
    const y = HZ + 3 + t * (H - HZ - 10);
    const spread = (8 + (y - HZ) * 0.42) * g.w;
    const x = g.x + (R() + R() + R() - 1.5) * spread * 1.1;
    const len = (2 + (y - HZ) * 0.09) * R.range(0.6, 1.6);
    const th = 0.6 + (y - HZ) * 0.006;
    const op = f2(g.op * R.range(0.45, 1));
    const d = f(R.range(1.8, 4.5)), b = f(-R.range(0, 4));
    out += `<rect x="${f(x - len / 2)}" y="${f(y)}" width="${f(len)}" height="${f2(th)}" rx="${f2(th / 2)}" opacity="${op}"><animate attributeName="opacity" values="${f2(op * 0.15)};${op};${f2(op * 0.15)}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></rect>`;
  }
  // night: reflected city / resort lights as shimmering vertical streaks
  let streaks = '';
  if (S.lights > 0.5) {
    for (const [x0, x1, y0] of [[880, 1085, 238], [40, 600, 268]]) {
      for (let i = 0; i < 26; i++) {
        const x = R.range(x0, x1), y = y0 + R.range(0, 6), h = R.range(5, 16);
        const op = f2(R.range(0.25, 0.6));
        streaks += `<rect x="${f(x)}" y="${f(y)}" width="${f2(R.range(0.6, 1.4))}" height="${f(h)}" fill="#FFD58A" opacity="${op}"><animate attributeName="opacity" values="${op};${f2(op * 0.3)};${op}" dur="${f(R.range(2, 5))}s" begin="-${f(R.range(0, 4))}s" repeatCount="indefinite"/></rect>`;
      }
    }
  }
  return `<g id="reflection" clip-path="url(#seaClip)"><g fill="${g.color}">${out}</g>${streaks}</g>`;
}

function waves(S, R) {
  let out = '', tiles = '';
  const rows = 24;
  for (let k = 0; k < rows; k++) {
    const t = Math.pow((k + 0.5) / rows, 1.7);
    const y = HZ + 3 + t * (H - HZ - 4);
    const sc = 0.12 + t * 1.1;
    const P = Math.round(140 + sc * 160);
    let crest = '', trough = '';
    for (let x = R.range(0, 20); x < P; x += R.range(14, 34) * sc + 6) {
      const w = R.range(10, 30) * sc + 3, h = R.range(0.6, 1.6) * sc + 0.3;
      const yy = y + R.range(-3, 3) * sc;
      crest += `M${f(x)},${f(yy)}q${f(w / 2)},${f(-h)} ${f(w)},0`;
      trough += `M${f(x + w * 0.25)},${f(yy + h * 0.9 + 0.5)}h${f(w * 0.6)}`;
    }
    tiles += `<g id="w${k}"><path d="${trough}" stroke="${S.waveLo}" stroke-width="${f2(0.4 + sc * 0.9)}" opacity="${f2(0.18 + t * 0.2)}"/><path d="${crest}" stroke="${S.waveHi}" stroke-width="${f2(0.35 + sc * 0.8)}" opacity="${f2(S.waveOp * (0.55 + t * 0.6))}"/></g>`;
    let uses = '';
    for (let rep = -1; rep <= Math.ceil(W / P) + 1; rep++) uses += `<use href="#w${k}" x="${rep * P}"/>`;
    const dir = k % 2 ? 1 : -1;
    const dur = f((P / (4 + sc * 9)) * (k % 3 === 0 ? 1.25 : 1));
    const bob = f2(0.4 + sc * 1.2);
    out += `<g>${uses}<animateTransform attributeName="transform" type="translate" values="0 0;${f(dir * P / 2)} ${bob};${dir * P} 0" dur="${dur}s" repeatCount="indefinite"/></g>`;
  }
  return `<defs><g fill="none" stroke-linecap="round">${tiles}</g></defs><g id="waves" fill="none" stroke-linecap="round" clip-path="url(#seaClip)">${out}</g>`;
}

// Surf lines rolling toward the beach + foam wash on the sand.
function shoreline(S) {
  const [nx, ny] = SEAWARD;
  const d = smooth(NEAR_SHORE.slice(2));
  const surf = [0, 1, 2].map((i) => `<path d="${d}" stroke-dasharray="${[70, 16, 30, 22, 110, 14, 46, 30][i % 8]} 18 ${40 + i * 13} 24 90 12" stroke-dashoffset="${i * 57}" opacity="0">
<animateTransform attributeName="transform" type="translate" values="${f(nx * 34)} ${f(ny * 34)};${f(nx * 3)} ${f(ny * 3)}" dur="9s" begin="${-i * 3}s" repeatCount="indefinite"/>
<animate attributeName="opacity" values="0;.75;.55;0" keyTimes="0;.45;.85;1" dur="9s" begin="${-i * 3}s" repeatCount="indefinite"/></path>`).join('');
  const full = smooth(NEAR_SHORE);
  return {
    surf: `<g id="surf" fill="none" stroke-linecap="round" clip-path="url(#seaClip)" stroke="${S.foam}" stroke-width="1.6">${surf}</g>`,
    wash: `<g id="shore-wash" fill="none" stroke-linecap="round">
<g clip-path="url(#landClip)"><path d="${full}" stroke="${S.wet}" stroke-width="12" opacity=".75"/></g>
<g stroke="${S.foam}"><path d="${full}" stroke-width="2.4" stroke-dasharray="120 6 40 4 200 8 60 5"><animateTransform attributeName="transform" type="translate" values="${f(nx * 5)} ${f(ny * 5)};${f(-nx * 3)} ${f(-ny * 3)};${f(nx * 5)} ${f(ny * 5)}" dur="9s" repeatCount="indefinite"/><animate attributeName="opacity" values=".55;.95;.55" dur="9s" repeatCount="indefinite"/></path>
<path d="${full}" stroke-width="1" opacity=".6" transform="translate(${f(nx * 10)},${f(ny * 10)})" stroke-dasharray="30 22 60 18 14 30"><animate attributeName="stroke-dashoffset" values="0;-260" dur="18s" repeatCount="indefinite"/></path></g>
</g>`,
  };
}

// ---------------------------------------------------------------------------
// Boats: Vietnamese ghe with painted bow eyes, VN flags and squid-fishing
// lamp lines; plus round thung chai basket boats with a conical non la hat.
// ---------------------------------------------------------------------------
function ghe(S, x, y, s, flip, seed, { lamps = true } = {}) {
  const R = rng(seed);
  const L = S.lights;
  const hull = 'M-60,-15Q-2,-11 62,-27Q55,-9 40,0L-49,0Q-60,-4 -60,-15Z';
  const red = 'M-50,0L40,0Q47,-3 50,-7L-55,-7Q-56,-3 -50,0Z';
  const hullBlue = ['#2C6FB5', '#2F7FA8', '#3A6CC0'][seed % 3];
  const hullCol = mix(hullBlue, S.city === '#1C2B42' ? '#0A1424' : S.shadow, L > 0.9 ? 0.55 : 0.15);
  const flagA = 'M6,-64L23,-62L23,-52L6,-54Z';
  const flagB = 'M6,-64Q14,-66 23,-61Q22,-56 23,-51Q14,-56 6,-54Z';
  let bulbs = '';
  if (lamps) {
    for (const [x1, y1, x2, y2] of [[6, -58, -52, -36], [6, -58, 54, -34]]) {
      for (let i = 1; i <= 6; i++) {
        const t = i / 7, bx = x1 + (x2 - x1) * t, by = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 4;
        bulbs += L > 0.5
          ? `<circle cx="${f(bx)}" cy="${f(by + 2.5)}" r="5" fill="url(#bulb)"/><circle cx="${f(bx)}" cy="${f(by + 2.5)}" r="1.3" fill="#FFFDF2"/>`
          : `<circle cx="${f(bx)}" cy="${f(by + 2.5)}" r="1.1" fill="#EDEAE0" stroke="#555" stroke-width=".3"/>`;
      }
    }
  }
  const wire = lamps ? `<path d="M6,-58Q-24,-42 -52,-36M6,-58Q32,-40 54,-34" stroke="#3b3b3b" stroke-width=".5" fill="none"/>` : '';
  const body = `
<ellipse cx="0" cy="1.5" rx="66" ry="4" fill="#000" opacity=".18"/>
<g transform="scale(1,-.55) translate(0,-1)" opacity=".18"><path d="${hull}" fill="${hullCol}"/></g>
${wire}
<path d="M6,-14V-66" stroke="#5B4030" stroke-width="1.6"/>
<path d="M-30,-15V-44" stroke="#5B4030" stroke-width="1.1"/>
<path d="${flagA}" fill="#DA251D"><animate attributeName="d" values="${flagA};${flagB};${flagA}" dur="1.8s" repeatCount="indefinite"/></path>
<path d="M14.5,-61.6l1,2.9h3l-2.4,1.8.9,2.9-2.5-1.8-2.5,1.8.9-2.9-2.4-1.8h3z" fill="#FFDD00"><animateTransform attributeName="transform" type="translate" values="0 0;0 -.8;0 0" dur="1.8s" repeatCount="indefinite"/></path>
<path d="M-44,-15h38v-18h-38z" fill="${mix('#E9DFC8', S.shadow, L > 0.9 ? 0.45 : 0.1)}"/>
<path d="M-47,-33h44v-3.5h-44z" fill="${mix('#2C6FB5', S.shadow, 0.2)}"/>
<path d="M-41,-29h7v6h-7zM-31,-29h7v6h-7zM-21,-29h7v6h-7z" fill="${L > 0.5 ? '#FFD98A' : '#5C8FB5'}"/>
<path d="${hull}" fill="${hullCol}"/>
<path d="${red}" fill="#B43A2C"/>
<path d="M-58,-14Q-2,-10 60,-25" stroke="#F5F1E6" stroke-width="1.6" fill="none"/>
<path d="M-56,-10Q-2,-6.5 55,-17" stroke="#E2B23A" stroke-width=".9" fill="none"/>
<g transform="translate(47,-16)"><path d="M-5,0Q0,-3.4 5,0Q0,3.4 -5,0Z" fill="#fff" stroke="#B43A2C" stroke-width=".8"/><circle r="1.5" fill="#111"/></g>
${bulbs}`;
  const rot = f(R.range(1.2, 2.2)), d1 = f(R.range(4.5, 6.5)), d2 = f(R.range(3, 4.2)), b = f(-R.range(0, 5));
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="${d2}s" begin="${b}s" repeatCount="indefinite"/>
<g><animateTransform attributeName="transform" type="rotate" values="-${rot};${rot};-${rot}" dur="${d1}s" begin="${b}s" repeatCount="indefinite"/>${body}</g></g>
<path d="M-62,2q8,-2 16,0t16,0" stroke="${S.foam}" stroke-width="1" fill="none" opacity=".5"><animate attributeName="opacity" values=".1;.6;.1" dur="${d2}s" repeatCount="indefinite"/></path>
</g>`;
}

function basketBoat(S, x, y, s, seed) {
  const R = rng(seed);
  const L = S.lights;
  const dark = mix('#3A2C22', S.shadow, L > 0.9 ? 0.5 : 0.1);
  const weave = Array.from({ length: 7 }, (_, i) => `M${-13 + i * 4.3},-3Q${-12 + i * 4.3},4 ${-11 + i * 4.3},5`).join('');
  const body = `
<ellipse cx="0" cy="2" rx="17" ry="3.2" fill="#000" opacity=".2"/>
<path d="M-15,-3Q-14,6 0,6.5Q14,6 15,-3Z" fill="${dark}"/>
<path d="${weave}" stroke="#7A5C3E" stroke-width=".5" fill="none" opacity=".7"/>
<ellipse cx="0" cy="-3" rx="15" ry="3.4" fill="#5A4330" stroke="#9A7650" stroke-width=".9"/>
<path d="M2,-3v-9.5" stroke="${mix('#2E4A6A', S.shadow, 0.2)}" stroke-width="4.2" stroke-linecap="round"/>
<circle cx="2" cy="-14" r="2.1" fill="#C69072"/>
<path d="M-4.8,-14.2L2,-20.5L8.8,-14.2Z" fill="${L > 0.9 ? '#8C826A' : '#E8D3A0'}"/>
<path d="M4,-9L14,-2L19,4" stroke="#6B4F35" stroke-width=".9" fill="none"/>
${L > 0.5 ? '<circle cx="-9" cy="-6" r="6" fill="url(#bulb)"/><circle cx="-9" cy="-6" r="1.2" fill="#FFF7D6"/>' : ''}`;
  const rot = f(R.range(2.5, 4)), d = f(R.range(3.5, 5)), b = f(-R.range(0, 4));
  return `<g transform="translate(${x},${y}) scale(${s})"><g><animateTransform attributeName="transform" type="rotate" values="-${rot};${rot};-${rot}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>
<animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 -1.2;0 0" dur="${f(d * 0.7)}s" begin="${b}s" repeatCount="indefinite"/>${body}</g></g>`;
}

function boats(S) {
  return `<g id="boats">
${ghe(S, 1365, 239, 0.15, true, 4, { lamps: false })}
${ghe(S, 820, 244, 0.22, false, 5)}
${ghe(S, 1010, 268, 0.42, true, 6)}
${ghe(S, 1180, 252, 0.3, false, 7)}
${basketBoat(S, 700, 344, 1, 11)}
${basketBoat(S, 865, 366, 1.1, 12)}
${basketBoat(S, 618, 318, 0.8, 13)}
${ghe(S, 1190, 392, 0.95, false, 8)}
</g>`;
}

// ---------------------------------------------------------------------------
// Far shore: beach strip, waterfront trees and the Tran Phu skyline.
// ---------------------------------------------------------------------------
function farShore(S, R) {
  const sand = poly([...sample(FAR_SAND, 6), ...[...sample(FAR_SHORE, 6)].reverse()]);
  const ground = poly([...sample(CITY_BASE, 6), ...[...sample(FAR_SAND, 6)].reverse()]);
  let trees = '';
  for (let x = -6; x < 610; x += R.range(3, 7)) {
    const y = yAt(CITY_BASE, x) + 1.5, sc = 1 - x / 900;
    const r = R.range(1.6, 3.6) * sc;
    trees += `<circle cx="${f(x)}" cy="${f(y - r * 0.6)}" r="${f2(r)}"/>`;
    if (R() < 0.25) trees += `<path d="M${f(x)},${f(y)}l${f(0.6 * sc)},${f(-9 * sc)}" stroke-width="${f2(0.7 * sc)}" stroke="${S.tree[0]}"/><circle cx="${f(x + 0.6 * sc)}" cy="${f(y - 9 * sc)}" r="${f2(2.4 * sc)}"/>`;
  }
  return {
    ground: `<g id="far-shore"><path d="${ground}" fill="${mix(S.park, S.haze, 0.35)}"/><path d="${sand}" fill="${mix(S.sand, S.haze, 0.25)}"/>
<path d="${poly(sample(FAR_SHORE, 6), false)}" fill="none" stroke="${S.foam}" stroke-width="1" opacity=".7" stroke-dasharray="40 8 20 6"><animate attributeName="opacity" values=".35;.8;.35" dur="7s" repeatCount="indefinite"/></path></g>`,
    trees: `<g id="waterfront-trees" fill="${mix(S.tree[0], S.haze, 0.25)}">${trees}</g>`,
  };
}

function skyline(S, R) {
  const L = S.lights;
  let back = '', front = '', wins = '', lit = '', beacons = '';
  const building = (x, w, h, base, sc, row) => {
    const y = base - h;
    const shade = mix(S.cityShade, S.haze, row ? 0.35 : 0.1);
    const face = mix(S.city, S.haze, row ? 0.3 : 0.05);
    const kind = R();
    let shape;
    if (kind < 0.18) shape = `M${f(x)},${f(base)}V${f(y + 6 * sc)}L${f(x + w / 2)},${f(y)}L${f(x + w)},${f(y + 6 * sc)}V${f(base)}Z`;
    else if (kind < 0.36) shape = `M${f(x)},${f(base)}V${f(y + h * 0.18)}H${f(x + w * 0.15)}V${f(y)}H${f(x + w * 0.85)}V${f(y + h * 0.18)}H${f(x + w)}V${f(base)}Z`;
    else if (kind < 0.5) shape = `M${f(x)},${f(base)}V${f(y + 3 * sc)}Q${f(x + w / 2)},${f(y - 3 * sc)} ${f(x + w)},${f(y + 3 * sc)}V${f(base)}Z`;
    else shape = `M${f(x)},${f(base)}V${f(y)}H${f(x + w)}V${f(base)}Z`;
    const side = S.lightDir >= 0 ? `M${f(x)},${f(base)}V${f(y + 2)}h${f(w * 0.28)}V${f(base)}Z` : `M${f(x + w)},${f(base)}V${f(y + 2)}h${f(-w * 0.28)}V${f(base)}Z`;
    const svg = `<path d="${shape}" fill="${face}"/><path d="${side}" fill="${shade}" opacity=".75"/>`;
    if (row) back += svg; else front += svg;
    // windows
    const fh = 3.2 * sc, cw = Math.max(0.7, 1.3 * sc), gap = Math.max(0.6, 1.1 * sc);
    for (let yy = y + 5 * sc; yy < base - 3 * sc; yy += fh) {
      wins += `M${f(x + w * 0.08)},${f(yy)}h${f(w * 0.84)}`;
      if (L > 0 && R() < S.winLit * 1.4) {
        const x0 = x + w * 0.08 + R.range(0, w * 0.4), len = R.range(cw, w * 0.5);
        lit += `M${f(x0)},${f(yy)}h${f(Math.min(len, x + w * 0.92 - x0))}`;
      }
    }
    if (h > 55 && R() < 0.6) {
      beacons += `<circle cx="${f(x + w / 2)}" cy="${f(y - 2)}" r="1.1" fill="#FF4D3D"><animate attributeName="opacity" values="1;.15;1" dur="${f(R.range(2.5, 4))}s" begin="-${f(R.range(0, 3))}s" repeatCount="indefinite"/></circle>`;
    }
    return { cw, gap };
  };
  // back row (hazier, taller variety)
  for (let x = -8; x < 600;) {
    const sc = 1 - x / 780, base = yAt(CITY_BASE, x) - 2;
    const w = R.range(9, 20) * sc + 3;
    const h = (R.range(25, 95) * Math.pow(1 - x / 720, 1.25) + 6) * (R() < 0.15 ? 1.25 : 1);
    building(x, w, h, base, sc, 1);
    x += w + R.range(-2, 3) * sc;
  }
  // front row
  for (let x = -6; x < 590;) {
    const sc = 1 - x / 760, base = yAt(CITY_BASE, x) + 1;
    const w = R.range(10, 24) * sc + 3;
    const h = R.range(14, 70) * Math.pow(1 - x / 700, 1.3) + 5;
    building(x, w, h, base, sc, 0);
    x += w + R.range(1, 6) * sc;
  }
  return `<g id="skyline">${back}${front}
<path d="${wins}" stroke="${S.cityGlass}" stroke-width=".9" stroke-dasharray="1.2 1" opacity="${L > 0.9 ? 0.35 : 0.55}"/>
${lit ? `<path d="${lit}" stroke="#FFD27A" stroke-width="1" stroke-dasharray="1.2 1" opacity="${f2(0.3 + L * 0.7)}"/>` : ''}
${L > 0.4 ? beacons : ''}</g>`;
}

// ---------------------------------------------------------------------------
// Near shore: beach, promenade, park, road, traffic, lamps, people.
// ---------------------------------------------------------------------------
function nearLand(S, R) {
  const L = S.lights;
  const land = poly([...nearShore, [1520, 512], [-10, 512]]);
  const park = poly([...promenade, [1320, 512], [-10, 512]]);
  const road = poly([...sample(ROAD_TOP, 6), [560, 512], [-10, 512]]);
  const roadMid = poly(sample(ROAD_TOP, 6).map(([x, y]) => [x, y + 22]), false);
  // grass texture
  let grass = '';
  for (let i = 0; i < 160; i++) {
    const x = R.range(0, 1250), y0 = yAt(PROMENADE, x);
    const y = R.range(y0 + 10, 510);
    if (y > yAt(ROAD_TOP, x) - 2 && x < 560) continue;
    grass += `M${f(x)},${f(y)}l${f(R.range(-1, 1))},${f(-R.range(1.5, 3.5))}`;
  }
  return `<g id="near-land">
<path d="${land}" fill="${S.sand}"/>
<path d="${park}" fill="${S.park}"/>
<path d="${grass}" stroke="${S.tree[1]}" stroke-width=".8" opacity=".35"/>
<path d="${smooth(PROMENADE)}" fill="none" stroke="${S.stone}" stroke-width="11"/>
<path d="${smooth(PROMENADE.map(([x, y]) => [x, y - 5.5]))}" fill="none" stroke="${S.stoneShade}" stroke-width="1.6"/>
<path d="${smooth(PROMENADE.map(([x, y]) => [x, y + 5]))}" fill="none" stroke="${S.stoneShade}" stroke-width=".8" opacity=".7"/>
<path d="${road}" fill="${S.road}"/>
<path d="${poly(sample(ROAD_TOP, 6), false)}" fill="none" stroke="${S.stone}" stroke-width="3"/>
<path d="${roadMid}" fill="none" stroke="${S.roadLine}" stroke-width="1.4" stroke-dasharray="14 10" opacity=".85"/>
</g>`;
}

function traffic(S) {
  const L = S.lights;
  const lane = (off) => sample(ROAD_TOP, 6).map(([x, y]) => [x, y + off]);
  const l1 = poly([[-40, ROAD_TOP[0][1] + 11], ...lane(11), [600, 525]], false);
  const l2 = poly([[600, 545], ...[...lane(33)].reverse(), [-40, ROAD_TOP[0][1] + 33]], false);
  const head = L > 0.3 ? `<circle cx="9" cy="0" r="6" fill="url(#lamp)"/>` : '';
  const moto = (c) => `<g>${head}<rect x="-5" y="-1" width="10" height="2.4" rx="1.2" fill="#222"/><circle cx="-4" cy="1.8" r="1.6" fill="#111"/><circle cx="4" cy="1.8" r="1.6" fill="#111"/><path d="M-2,-1L0,-6h2" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><circle cx="1" cy="-7.6" r="1.7" fill="${c}"/></g>`;
  const car = (c) => `<g>${head}<rect x="-10" y="-6" width="20" height="7" rx="2.4" fill="${c}"/><path d="M-6,-6l2,-3.6h8l2.4,3.6z" fill="${mix(c, '#000', 0.25)}"/><path d="M-4.4,-6.2l1.4,-2.5h3v2.5zM1,-6.2v-2.5h2.6l1.6,2.5z" fill="${L > 0.5 ? '#FFE2A0' : '#9CC3DA'}"/><circle cx="-6" cy="1.2" r="1.8" fill="#111"/><circle cx="6" cy="1.2" r="1.8" fill="#111"/>${L > 0.3 ? '<circle cx="-10" cy="-2" r="1" fill="#FF3B30"/>' : ''}</g>`;
  const vehicles = [
    [l1, moto('#C0392B'), 26, 0], [l1, moto('#2E86C1'), 26, -9], [l1, car('#F2F2EE'), 22, -15], [l1, moto('#E5B53B'), 28, -21],
    [l2, car('#2D6EA8'), 24, -4], [l2, moto('#1E8449'), 27, -13], [l2, moto('#AA4A8C'), 27, -20],
  ];
  return `<g id="traffic">${vehicles.map(([p, shape, dur, b], i) =>
    `<g><g transform="scale(1,${p === l2 ? -1 : 1})">${shape}</g><animateMotion path="${p}" dur="${dur}s" begin="${b}s" rotate="auto" repeatCount="indefinite"/></g>`).join('')}</g>`;
}

function lamps(S) {
  const L = S.lights;
  let out = '';
  for (let x = 30; x < 1200; x += 92) {
    const y = yAt(PROMENADE, x) + 4, sc = 0.55 + (y - 320) / 260;
    const h = 22 * sc;
    out += `<path d="M${x},${f(y)}v${f(-h)}q0,-2 ${f(3 * sc)},-2" stroke="${mix('#3B4048', S.shadow, 0.2)}" stroke-width="${f2(1.1 * sc)}" fill="none"/><circle cx="${f(x + 3 * sc)}" cy="${f(y - h - 1)}" r="${f2(1.3 * sc)}" fill="${L > 0.3 ? '#FFF3D0' : '#D8D8D0'}"/>`;
    if (L > 0.3) out += `<circle cx="${f(x + 3 * sc)}" cy="${f(y - h)}" r="${f(16 * sc)}" fill="url(#lamp)" opacity="${f2(L)}"/><ellipse cx="${f(x + 3 * sc)}" cy="${f(y + 2)}" rx="${f(12 * sc)}" ry="${f(3 * sc)}" fill="#FFD27A" opacity="${f2(0.25 * L)}"/>`;
  }
  return `<g id="lamps">${out}</g>`;
}

function people(S, R) {
  let out = '';
  const col = ['#C0392B', '#F4F1E8', '#2E86C1', '#E5B53B', '#1E8449', '#8E44AD'];
  for (let i = 0; i < 22; i++) {
    const x = R.range(560, 1150), y = yAt(PROMENADE, x) + R.range(-14, 6), sc = 0.5 + (y - 320) / 200;
    const c = R.pick(col);
    out += `<g transform="translate(${f(x)},${f(y)}) scale(${f2(sc)})"><path d="M0,0v-6" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><path d="M-.6,0v3M.6,0v3" stroke="#333" stroke-width=".9"/><circle cy="-8" r="1.3" fill="#B98A6E"/></g>`;
  }
  // two strollers walking along the promenade
  const walk = poly(sample(PROMENADE.slice(4, 9), 8).map(([x, y]) => [x, y + 1]), false);
  for (const [c, dur, b] of [['#F4F1E8', 120, 0], ['#C0392B', 140, -50]])
    out += `<g><g transform="scale(.75)"><path d="M0,0v-6" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><circle cy="-8" r="1.3" fill="#B98A6E"/><path d="M-.6,0v3M.6,0v3" stroke="#333" stroke-width=".9"/></g><animateMotion path="${walk}" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/></g>`;
  return `<g id="people">${out}</g>`;
}

// ---------------------------------------------------------------------------
// Tram Huong Tower — lotus-bud agarwood tower: twin outer petals framing a
// blue glass core, flared side petals, a three-petal bud with glass slit on
// top, and scroll/wave sculptures around a stepped plinth.
// ---------------------------------------------------------------------------
function tower(S) {
  const { x, y, s } = TOWER;
  const L = S.towerGlow;
  const lightX = S.lightDir;
  const mirror = (d) => d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_, a, b) => `${-parseFloat(a)},${b}`);
  // Units: ground at 0, tip at -322. Geometry follows the real tower:
  // flared base petals -> twin pointed arch petals framing a blue glass strip ->
  // slender white core -> three-petal lotus bud with glass slivers -> finial.
  const flare = 'M-44,-20C-82,-34 -100,-74 -92,-124C-74,-92 -56,-58 -24,-22Z';
  const flare2 = 'M-30,-20C-58,-40 -70,-80 -66,-150C-52,-108 -40,-66 -14,-22Z';
  const core = 'M-24,-20C-26,-90 -24,-160 -18,-206H18C24,-160 26,-90 24,-20Z';
  const frontPetal = 'M-58,-20C-70,-84 -56,-154 -12,-200C-24,-150 -22,-86 -9,-20Z';
  const glassLens = 'M-10,-20C-22,-86 -20,-150 0,-196C20,-150 22,-86 10,-20Z';
  const budGlass = 'M-27,-206C-38,-242 -28,-288 0,-314C28,-288 38,-242 27,-206Z';
  const budSide = 'M-22,-205C-46,-224 -46,-266 -28,-294C-28,-262 -22,-230 -9,-207Z';
  const bud = 'M-15,-205C-25,-242 -17,-284 0,-320C17,-284 25,-242 15,-205Z';
  const rib = 'M-36,-22C-44,-86 -36,-148 -12,-196';
  const budRib = 'M0,-212V-312';
  // glass mullions clipped to the lens
  let mull = '';
  for (let gx = -15; gx <= 15; gx += 5) mull += `M${gx},-18V-198`;
  for (let gy = -28; gy > -198; gy -= 9) mull += `M-24,${gy}H24`;
  const curl = (cx, cy, r) => {
    const pts = [];
    for (let t = 0; t <= 2.6 * Math.PI; t += 0.35) { const rr = r * 0.85 * (1 - t / (3.2 * Math.PI)); pts.push([cx + Math.cos(t + Math.PI) * rr, cy + Math.sin(t + Math.PI) * rr]); }
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#petal)" stroke="${S.towerShade}" stroke-width=".8"/><path d="${smooth(pts)}" fill="none" stroke="${S.towerShade}" stroke-width="1.6" stroke-linecap="round"/>`;
  };
  const curls = [[-86, -26, 15], [-112, -18, 11], [-64, -32, 9.5], [-132, -12, 8], [86, -26, 15], [112, -18, 11], [64, -32, 9.5], [132, -12, 8]].map(([a, b, r]) => curl(a, b, r)).join('');
  const stroke = `stroke="${S.towerShade}" stroke-width=".8"`;
  const shadowDx = -lightX * 50;
  return `<g id="tram-huong-tower" transform="translate(${x},${y}) scale(${s})">
${L > 0 ? `<ellipse cx="0" cy="-150" rx="190" ry="230" fill="url(#towerHalo)" opacity="${f2(L)}"><animate attributeName="opacity" values="${f2(L)};${f2(L * 0.75)};${f2(L)}" dur="8s" repeatCount="indefinite"/></ellipse>` : ''}
<ellipse cx="0" cy="4" rx="200" ry="26" fill="${S.stone}"/>
<ellipse cx="0" cy="4" rx="200" ry="26" fill="none" stroke="${S.stoneShade}" stroke-width="1.2"/>
<ellipse cx="0" cy="3" rx="168" ry="19" fill="none" stroke="${S.stoneShade}" stroke-width=".8" opacity=".7"/>
${S.lights < 0.9 ? `<ellipse cx="${shadowDx}" cy="2" rx="120" ry="10" fill="#000" opacity=".12"/>` : ''}
<path d="M-150,0h300v-6h-300zM-126,-6h252v-6h-252z" fill="${S.stone}" ${stroke}/>
<path d="M-100,-12h200v-7h-200z" fill="${mix(S.stone, S.tower, 0.5)}" ${stroke}/>
<path d="${flare}" fill="url(#petalB)" ${stroke}/><path d="${mirror(flare)}" fill="url(#petalB)" ${stroke}/>
<path d="${core}" fill="url(#petalB)" ${stroke}/>
<path d="${flare2}" fill="url(#petal)" ${stroke}/><path d="${mirror(flare2)}" fill="url(#petal)" ${stroke}/>
<path d="${glassLens}" fill="url(#glass)"/>
<clipPath id="lensClip"><path d="${glassLens}"/></clipPath>
<g clip-path="url(#lensClip)"><path d="${mull}" stroke="${L > 0.5 ? '#E6FBFF' : '#D9ECF7'}" stroke-width="${L > 0.5 ? 0.9 : 0.7}" opacity=".55"/>
<path d="M-30,-60L30,-120V-104L-30,-44Z" fill="#fff" opacity=".14"/>
${L > 0.5 ? `<rect x="-30" y="-200" width="60" height="182" fill="#BFF4FF" opacity=".25"><animate attributeName="opacity" values=".1;.35;.1" dur="7s" repeatCount="indefinite"/></rect>` : ''}</g>
<path d="${frontPetal}" fill="url(#petal)" ${stroke}/><path d="${mirror(frontPetal)}" fill="url(#petal)" ${stroke}/>
<path d="${rib}" fill="none" stroke="${S.towerShade}" stroke-width="1" opacity=".45"/><path d="${mirror(rib)}" fill="none" stroke="${S.towerShade}" stroke-width="1" opacity=".45"/>
<ellipse cx="0" cy="-205" rx="22" ry="4" fill="${mix(S.tower, S.towerShade, 0.4)}" ${stroke}/>
<path d="${budGlass}" fill="url(#glass)"/>
<path d="${budSide}" fill="url(#petalB)" ${stroke}/><path d="${mirror(budSide)}" fill="url(#petal)" ${stroke}/>
<path d="${bud}" fill="url(#petal)" ${stroke}/>
<path d="${budRib}" fill="none" stroke="${S.towerShade}" stroke-width=".8" opacity=".4"/>
${L > 0.5 ? `<path d="${budGlass}" fill="#BFF4FF" opacity=".2"><animate attributeName="opacity" values=".08;.3;.08" dur="7s" repeatCount="indefinite"/></path>` : ''}
<path d="M0,-320V-332" stroke="${S.towerShade}" stroke-width="1.6"/><circle cy="-334" r="2.4" fill="${S.tower}" ${stroke}/>
${curls}
${L > 0.5 ? `<g fill="url(#lamp)"><circle cx="-60" cy="-8" r="22"/><circle cx="60" cy="-8" r="22"/><circle cx="0" cy="-12" r="26"/></g>` : ''}
</g>`;
}

// --- Vegetation ---
function roundTree(S, x, y, r, R) {
  let s = `<path d="M${f(x)},${f(y)}l${f(-r * 0.08)},${f(-r * 0.9)}" stroke="${S.trunk}" stroke-width="${f2(r * 0.18)}"/>`;
  const n = R.int(5, 8);
  for (let i = 0; i < n; i++) {
    const a = R.range(0, Math.PI * 2), d = R.range(0.2, 0.6) * r;
    s += `<circle cx="${f(x + Math.cos(a) * d * 1.3)}" cy="${f(y - r * 1.2 + Math.sin(a) * d * 0.7)}" r="${f(r * R.range(0.45, 0.7))}" fill="url(#treeG${i % 2 ? '' : '2'})"/>`;
  }
  return `<g>${s}</g>`;
}

function palm(S, x, y, h, lean, R, detailed = false) {
  const tx = x + lean * h * 0.38, ty = y - h;
  const cx = x + lean * h * 0.04, cy = y - h * 0.55;
  // tapered trunk polygon
  const left = [], right = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const px = (1 - t) ** 2 * x + 2 * (1 - t) * t * cx + t * t * tx;
    const py = (1 - t) ** 2 * y + 2 * (1 - t) * t * cy + t * t * ty;
    const dx = 2 * (1 - t) * (cx - x) + 2 * t * (tx - cx), dy = 2 * (1 - t) * (cy - y) + 2 * t * (ty - cy);
    const len = Math.hypot(dx, dy), w = h * 0.03 * (1.25 - t * 0.55);
    left.push([px - (dy / len) * w, py + (dx / len) * w]);
    right.push([px + (dy / len) * w, py - (dx / len) * w]);
  }
  const trunk = poly([...left, ...right.reverse()]);
  const rings = `M${f(x)},${f(y)}Q${f(cx)},${f(cy)} ${f(tx)},${f(ty)}`;
  let fronds = '';
  const n = detailed ? 11 : 9;
  for (let i = 0; i < n; i++) {
    const a = (-200 + (220 / (n - 1)) * i + R.range(-8, 8)) * Math.PI / 180;
    const Lf = h * R.range(0.34, 0.46) * (detailed ? 1 : 0.95);
    const ex = tx + Math.cos(a) * Lf, ey = ty + Math.sin(a) * Lf * 0.75 + Lf * 0.45 * Math.abs(Math.cos(a)) + Lf * 0.15;
    const qx = tx + Math.cos(a) * Lf * 0.55, qy = ty + Math.sin(a) * Lf * 0.62 - Lf * 0.12;
    const d = `M${f(tx)},${f(ty)}Q${f(qx)},${f(qy)} ${f(ex)},${f(ey)}`;
    const col = i % 2 ? S.palm[0] : S.palm[1];
    if (detailed) {
      // explicit leaflets for the big foreground palms
      let lf = '';
      for (let k = 1; k <= 12; k++) {
        const t = k / 13;
        const px = (1 - t) ** 2 * tx + 2 * (1 - t) * t * qx + t * t * ex, py = (1 - t) ** 2 * ty + 2 * (1 - t) * t * qy + t * t * ey;
        const dx = 2 * (1 - t) * (qx - tx) + 2 * t * (ex - qx), dy = 2 * (1 - t) * (qy - ty) + 2 * t * (ey - qy);
        const len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, ll = Lf * 0.2 * (1 - t * 0.7);
        const bx = -dx / len * ll * 0.5, by = -dy / len * ll * 0.5 + ll * 0.35;
        lf += `M${f(px)},${f(py)}l${f(nx * ll + bx)},${f(ny * ll + by)}M${f(px)},${f(py)}l${f(-nx * ll + bx)},${f(-ny * ll + by)}`;
      }
      fronds += `<path d="${lf}" stroke="${col}" stroke-width="${f2(h * 0.009 + 0.6)}" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${f2(h * 0.012 + 0.5)}" fill="none"/>`;
    } else {
      fronds += `<path d="${d}" stroke="${col}" stroke-width="${f2(Lf * 0.2)}" stroke-dasharray="1.6 .9" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${f2(Lf * 0.045 + 0.4)}" fill="none"/>`;
    }
  }
  const coco = `<circle cx="${f(tx - 2)}" cy="${f(ty + 3)}" r="${f2(h * 0.018)}" fill="${S.trunk}"/><circle cx="${f(tx + 2)}" cy="${f(ty + 3.5)}" r="${f2(h * 0.017)}" fill="${S.trunk}"/>`;
  const sway = f2(R.range(1.4, 2.6)), dur = f(R.range(5.5, 8.5)), b = f(-R.range(0, 6));
  return `<g><path d="${trunk}" fill="${S.trunk}"/><path d="${rings}" fill="none" stroke="#000" opacity=".22" stroke-width="${f2(h * 0.05)}" stroke-dasharray="1 ${f2(h * 0.025)}"/>
<g><animateTransform attributeName="transform" type="rotate" values="-${sway} ${f(tx)} ${f(ty)};${sway} ${f(tx)} ${f(ty)};-${sway} ${f(tx)} ${f(ty)}" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/>${fronds}${coco}</g></g>`;
}

function vegetation(S, R) {
  const behind = [], front = [];
  // round tropical trees in the park around the tower
  for (const [x, y, r] of [[250, 382, 20], [300, 398, 24], [180, 372, 18], [560, 396, 22], [612, 408, 20], [520, 404, 16], [120, 360, 16], [680, 420, 22], [210, 420, 26], [650, 452, 26], [90, 404, 24], [330, 438, 18]]) {
    (y < TOWER.y ? behind : front).push([y, roundTree(S, x, y, r, R)]);
  }
  // palm row along the promenade
  for (const x of [40, 150, 255, 575, 690, 1080]) {
    const y = yAt(PROMENADE, x) + 9, h = 30 + (y - 320) * 0.6;
    (y < TOWER.y ? behind : front).push([y, palm(S, x, y, h, R.range(-0.2, 0.25), R)]);
  }
  behind.sort((a, b) => a[0] - b[0]);
  front.sort((a, b) => a[0] - b[0]);
  return { behind: behind.map((v) => v[1]).join(''), front: front.map((v) => v[1]).join('') };
}

function foregroundPalms(S, R) {
  return `<g id="foreground-palms">
${palm(S, 30, 515, 250, 0.42, R, true)}
${palm(S, -20, 520, 190, 0.3, R, true)}
${palm(S, 1490, 520, 215, -0.5, R, true)}
${palm(S, 1420, 530, 150, -0.3, R, true)}
</g>`;
}

function birds(S) {
  if (!S.birds) return '';
  const a = 'M-5,0Q-2.5,-3.2 0,0Q2.5,-3.2 5,0', b = 'M-5,-.2Q-2.5,1.6 0,0Q2.5,1.6 5,-.2';
  const bird = (dx, dy, sc, flap) => `<path transform="translate(${dx},${dy}) scale(${sc})" d="${a}" fill="none" stroke="${S.shadow}" stroke-width="1.1" stroke-linecap="round" opacity=".7"><animate attributeName="d" values="${a};${b};${a}" dur="${flap}s" repeatCount="indefinite"/></path>`;
  const flock = (path, dur, begin, members) => `<g>${members}<animateMotion path="${path}" dur="${dur}s" begin="${begin}s" keyPoints="0;1;1" keyTimes="0;.55;1" calcMode="linear" repeatCount="indefinite"/></g>`;
  return `<g id="seabirds">
${flock('M-40,120Q300,90 650,112T1560,95', 70, -10, bird(0, 0, 1, 0.9) + bird(14, 6, 0.85, 0.8) + bird(-12, 8, 0.8, 1))}
${flock('M1560,150Q1200,128 900,150T-40,130', 90, -55, bird(0, 0, 0.75, 0.85) + bird(10, -5, 0.65, 0.95))}
</g>`;
}

function title(S, profile, state) {
  const t = profile.banner;
  const fade = (i) => { if (process.env.HORIZON_PREVIEW) return ''; const d = 1.6 + i * 0.5, k = f2((0.3 + i * 0.5) / d); return `<animate attributeName="opacity" values="0;0;1" keyTimes="0;${k};1" dur="${d}s" fill="freeze"/>`; };
  return `<g id="title" text-anchor="middle" filter="url(#shadow)" fill="${S.text}">
<text x="800" y="54" font-family="${FONTS.mono}" font-size="10.5" letter-spacing="4" opacity="1">${esc(t.coordinates)}${fade(0)}</text>
<text x="800" y="96" font-family="${FONTS.display}" font-size="36" font-weight="600" letter-spacing="9" opacity="1">${esc(t.title)}${fade(1)}</text>
<path d="M690,112h90M820,112h90" stroke="${S.text}" stroke-width=".8">${fade(2)}</path>
<path d="M795,112l5,-3l5,3l-5,3z" fill="${S.text}">${fade(2)}</path>
<text x="800" y="140" font-family="${FONTS.display}" font-style="italic" font-size="19" opacity="1">${esc(t.subtitle)}${fade(2)}</text>
<text x="800" y="163" font-family="${FONTS.body}" font-size="11" letter-spacing="5" opacity="1">${esc(t.location.toUpperCase())}${fade(3)}</text>
</g>
<g id="time-badge" font-family="${FONTS.mono}" font-size="10" fill="${S.text}" filter="url(#shadow)">
<rect x="1318" y="18" width="164" height="24" rx="12" fill="${S.shadow}" opacity=".28"/>
<circle cx="1334" cy="30" r="4" fill="${state === 'night' ? '#F6F1DE' : S.sun?.core ?? '#fff'}"><animate attributeName="opacity" values="1;.4;1" dur="3s" repeatCount="indefinite"/></circle>
<text x="1346" y="33.5" letter-spacing="1.5">${S.label} · UTC+7</text>
</g>`;
}

// ---------------------------------------------------------------------------
export function renderBanner(state, profile) {
  const S = STATES[state];
  if (!S) throw new Error(`Unknown state "${state}"`);
  const R = rng(20251213); // fixed seed: geometry is identical across states
  const rStars = rng(7), rCloud = rng(99), rGl = rng(5);
  const rg = ranges(S, R);
  const island = honTre(S, R);
  const dist = distantIslands(S, R);
  const fs = farShore(S, R);
  const shore = shoreline(S);
  const sky = skyline(S, R);
  const veg = vegetation(S, R);
  const land = nearLand(S, R);
  const ppl = people(S, R);
  const fg = foregroundPalms(S, R);
  const wv = waves(S, rng(3));
  const tint = S.tint[1] ? `<rect width="${W}" height="${H}" fill="${S.tint[0]}" opacity="${S.tint[1]}"/>` : '';
  return `${svgOpen(W, H, `${profile.banner.title} — ${profile.banner.subtitle}, ${profile.banner.location}. Animated Nha Trang Bay at ${S.label.toLowerCase()}.`, ' preserveAspectRatio="xMidYMid slice"')}
${defs(S)}
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${stars(S, rStars)}
${sun(S)}
${moon(S)}
${clouds(S, rCloud)}
${rg.far}
${sun(S, true)}
${rg.rest}
${island}
${dist}
${sea(S, R)}
${glitter(S, rGl)}
${wv}
${cableCar(S)}
${fs.ground}
${sky}
${fs.trees}
${boats(S)}
${shore.surf}
${land}
${shore.wash}
${veg.behind}
${tower(S)}
${veg.front}
${lamps(S)}
${ppl}
${traffic(S)}
${fg}
${birds(S)}
${tint}
<rect width="${W}" height="${H}" fill="url(#vignette)"/>
${title(S, profile, state)}
</svg>
`;
}
