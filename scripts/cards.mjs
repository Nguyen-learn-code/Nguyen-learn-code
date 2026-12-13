// Coastal design system for every non-banner SVG in the profile.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rng, f, f2, esc, wrap, FONTS, C, mix, svgOpen } from './lib/svg.mjs';

// Technology logos (downloaded by scripts/fetch-icons.mjs) embedded as data URIs.
const ICON_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'icons');
const LOGOS = {};
if (fs.existsSync(ICON_DIR)) for (const file of fs.readdirSync(ICON_DIR)) {
  const [key, ext] = file.split('.');
  LOGOS[key] = `data:image/${ext === 'svg' ? 'svg+xml' : 'png'};base64,${fs.readFileSync(path.join(ICON_DIR, file)).toString('base64')}`;
}
// Hand-drawn pictograms (24×24) for concepts that have no logo.
const O = C.deepOcean, T = C.coastalTeal, S = C.sunrise;
const CONCEPTS = {
  rest: `<path d="M3,8h13M12,4l4,4-4,4" stroke="${T}"/><path d="M21,16H8M12,12l-4,4 4,4" stroke="${S}"/>`,
  clean: `<circle cx="12" cy="12" r="10" stroke="${O}"/><circle cx="12" cy="12" r="6.5" stroke="${T}"/><circle cx="12" cy="12" r="3" fill="${S}" stroke="none"/>`,
  cqrs: `<path d="M12,3v6M12,9L5,16M12,9l7,7" stroke="${O}"/><rect x="2" y="16" width="6" height="5" rx="1" stroke="${T}"/><rect x="16" y="16" width="6" height="5" rx="1" stroke="${S}"/>`,
  repository: `<ellipse cx="12" cy="5.5" rx="8" ry="3" stroke="${O}"/><path d="M4,5.5v13c0,1.7 3.6,3 8,3s8,-1.3 8,-3v-13" stroke="${O}"/><path d="M4,12c0,1.7 3.6,3 8,3s8,-1.3 8,-3" stroke="${T}"/>`,
  slice: `<rect x="3" y="3" width="18" height="18" rx="2" stroke="${O}"/><path d="M3,9h18M3,15h18" stroke="${O}" opacity=".45"/><rect x="9.5" y="3" width="5" height="18" fill="${S}" stroke="none" opacity=".85"/>`,
  modular: `<rect x="2" y="2" width="20" height="20" rx="3" stroke="${O}"/><rect x="5" y="5" width="6" height="6" rx="1" fill="${T}" stroke="none"/><rect x="13" y="5" width="6" height="6" rx="1" fill="${S}" stroke="none"/><rect x="5" y="13" width="6" height="6" rx="1" fill="${S}" stroke="none"/><rect x="13" y="13" width="6" height="6" rx="1" fill="${T}" stroke="none"/>`,
  microservices: `<path d="M12,6L5,17M12,6l7,11M5,17h14" stroke="${O}" opacity=".5"/><circle cx="12" cy="5" r="3" fill="${S}" stroke="none"/><circle cx="5" cy="18" r="3" fill="${T}" stroke="none"/><circle cx="19" cy="18" r="3" fill="${T}" stroke="none"/>`,
  totp: `<path d="M12,2l8,3v6c0,5 -3.5,9 -8,11c-4.5,-2 -8,-6 -8,-11V5z" stroke="${O}"/><circle cx="12" cy="11" r="4" stroke="${T}"/><path d="M12,9v2l1.5,1" stroke="${S}"/>`,
  dispatch: `<rect x="3" y="8" width="11" height="9" rx="2.5" stroke="${O}"/><circle cx="8.5" cy="12.5" r="1.8" fill="${T}" stroke="none"/><path d="M5.5,17v2M11.5,17v2" stroke="${O}"/><path d="M15,6h6M18,3l3,3-3,3" stroke="${S}"/><path d="M15,14h4" stroke="${T}" opacity=".7"/>`,
  telemetry: `<rect x="4" y="5" width="12" height="16" rx="2" stroke="${O}"/><path d="M8,5V3h4v2" stroke="${O}"/><rect x="7" y="12" width="6" height="6" rx=".8" fill="${T}" stroke="none"/><path d="M18,9a4,4 0 0 1 0,6M20.5,6.5a7.5,7.5 0 0 1 0,11" stroke="${S}"/>`,
  safety: `<path d="M8,2h8l6,6v8l-6,6H8l-6,-6V8z" fill="${S}" stroke="none"/><path d="M8,12h8" stroke="${C.foam}" stroke-width="2.6"/>`,
  zone: `<circle cx="12" cy="12" r="8.5" stroke="${S}" stroke-dasharray="3 2.4"/><path d="M1.5,12h21M12,1.5v21" stroke="${O}" opacity=".55"/><rect x="9" y="9.5" width="6" height="5" rx="1.4" fill="${T}" stroke="none"/>`,
  rbac: `<circle cx="8" cy="8" r="3" stroke="${O}"/><path d="M2.5,19c0,-3.5 2.5,-6 5.5,-6s5.5,2.5 5.5,6" stroke="${O}"/><rect x="14" y="12" width="8" height="7" rx="1.5" fill="${S}" stroke="none"/><path d="M15.8,12v-2a2.2,2.2 0 0 1 4.4,0v2" stroke="${S}"/>`,
};
function techIcon(key, x, y, size) {
  if (LOGOS[key]) return `<image href="${LOGOS[key]}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`;
  if (CONCEPTS[key]) return `<g transform="translate(${x},${y}) scale(${f2(size / 24)})" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${CONCEPTS[key]}</g>`;
  return `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 4}" fill="${C.coastalTeal}"/>`;
}

const INK = '#E8EEF0';
const MUTED = '#9DB8BF';

// Shared card shell: midnight→deep-ocean gradient, faint chart contours, hairline border.
function shell(w, h, id, { contours = true, seed = 1 } = {}) {
  const R = rng(seed);
  let lines = '';
  if (contours) {
    for (let i = 0; i < 5; i++) {
      const y0 = R.range(0.2, 1) * h, amp = R.range(6, 18);
      let d = `M-10,${f(y0)}`;
      for (let x = 0; x <= w + 60; x += 60) d += `Q${f(x + 30)},${f(y0 + (i % 2 ? amp : -amp))} ${f(x + 60)},${f(y0)}`;
      lines += `<path d="${d}"/>`;
    }
  }
  return `<defs>
<linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.midnight}"/><stop offset="1" stop-color="${C.deepOcean}"/></linearGradient>
<clipPath id="${id}clip"><rect width="${w}" height="${h}" rx="16"/></clipPath>
</defs>
<rect width="${w}" height="${h}" rx="16" fill="url(#${id}bg)"/>
<g clip-path="url(#${id}clip)" fill="none" stroke="${C.coastalTeal}" stroke-width=".8" opacity=".16">${lines}</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="${C.coastalTeal}" stroke-opacity=".45"/>`;
}

// Gentle animated wave strip along the bottom of a card.
function waveStrip(w, y, id, color = C.turquoise, op = 0.35) {
  const P = 120;
  let d = `M${-P},${y}`;
  for (let x = -P; x <= w + P; x += P) d += `q${P / 4},-5 ${P / 2},0t${P / 2},0`;
  return `<g clip-path="url(#${id}clip)"><path d="${d}" fill="none" stroke="${color}" stroke-width="1.2" opacity="${op}"><animateTransform attributeName="transform" type="translate" from="0 0" to="${P} 0" dur="9s" repeatCount="indefinite"/></path>
<path d="${d}" transform="translate(${P / 2},7)" fill="none" stroke="${color}" stroke-width="1" opacity="${f2(op * 0.6)}"><animateTransform attributeName="transform" type="translate" from="${P / 2} 7" to="${-P / 2} 7" dur="13s" repeatCount="indefinite"/></path></g>`;
}

// Tiny Vietnamese ghe silhouette with eye and flag (used as a motif).
export const gheIcon = (fill = C.sand) => `<path d="M-14,-3Q0,-2 15,-6Q13,-1 9,0H-11Q-14,-1 -14,-3Z" fill="${fill}"/><path d="M-11,0H9Q11,-.6 12,-1.6H-12.8Z" fill="${C.sunrise}"/><path d="M1,-3.4V-14" stroke="${fill}" stroke-width=".9"/><path d="M1,-14h5v3h-5z" fill="#DA251D"/><circle cx="11.2" cy="-4" r=".8" fill="${C.midnight}"/>`;

// ---------------------------------------------------------------------------
// Section headers: each section is a different hour on the bay, so scrolling
// the profile moves from sunrise to night. Sun/moon, birds, clouds or stars,
// waves and a small ghe sailing along the bottom.
const PHASES = {
  sunrise: { sky: ['#252C5A', '#6A4F86', '#E39A7B'], sea: '#2A4F66', wave: '#F7C9A8', orb: { x: 760, y: 64, r: 13, c: '#FFE6B0', g: '#FFB06E' }, birds: true, clouds: ['#F6B897', .55], stars: .25, time: '05:30', label: 'SUNRISE' },
  day: { sky: ['#1F6FAE', '#3E93CC', '#8CCBE4'], sea: '#1E7F8C', wave: '#E6FAF8', orb: { x: 660, y: 22, r: 11, c: '#FFFBEA', g: '#FFF1B8' }, birds: true, clouds: ['#FFFFFF', .8], stars: 0, time: '12:00', label: 'MIDDAY' },
  sunset: { sky: ['#3A2560', '#B0506E', '#F57A45'], sea: '#2A3D5E', wave: '#F7B999', orb: { x: 520, y: 66, r: 15, c: '#FFC27A', g: '#FF7A45' }, birds: true, clouds: ['#F49A7E', .6], stars: .15, time: '17:45', label: 'SUNSET' },
  night: { sky: ['#050C1A', '#0B192C', '#1A3352'], sea: '#0D2236', wave: '#7FA6C8', moon: { x: 650, y: 28, r: 10 }, birds: false, clouds: ['#2E4566', .45], stars: 1, time: '21:00', label: 'NIGHT' },
};

export function sectionHeader(num, title, kicker, phase = 'day') {
  const P = PHASES[phase];
  const w = 900, h = 84, id = 'h' + num, sea = 66;
  const R = rng(num.charCodeAt(1) * 7 + 3);
  let stars = '';
  if (P.stars) for (let i = 0; i < (P.stars > 0.5 ? 55 : 14); i++) {
    const x = R.range(380, 890), y = R.range(6, sea - 14), op = f2(P.stars * R.range(0.4, 1));
    stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f2(R.range(0.4, 1.1))}" fill="#FFF8E7" opacity="${op}">${i % 3 === 0 ? `<animate attributeName="opacity" values="${op};${f2(op * 0.2)};${op}" dur="${f(R.range(2.5, 6))}s" begin="-${f(R.range(0, 5))}s" repeatCount="indefinite"/>` : ''}</circle>`;
  }
  let orb = '';
  if (P.orb) {
    const o = P.orb;
    orb = `<circle cx="${o.x}" cy="${o.y}" r="${o.r * 5}" fill="url(#${id}glow)"><animate attributeName="opacity" values="1;.75;1" dur="7s" repeatCount="indefinite"/></circle><circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="${o.c}"/>`;
  } else {
    const m = P.moon;
    orb = `<circle cx="${m.x}" cy="${m.y}" r="${m.r * 5}" fill="url(#${id}glow)"/><mask id="${id}moon"><rect x="${m.x - 20}" y="${m.y - 20}" width="40" height="40" fill="#fff"/><circle cx="${m.x + 6}" cy="${m.y - 4}" r="${m.r}" fill="#000"/></mask><circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="#F6F1DE" mask="url(#${id}moon)"/>`;
  }
  const glowC = P.orb ? P.orb.g : '#B9CCF0';
  // drifting clouds (seamless loop)
  let cl = '';
  for (let i = 0; i < 4; i++) {
    const x = R.range(0, w), y = R.range(10, 40), s = R.range(0.6, 1.1);
    cl += `<g transform="translate(${f(x)},${f(y)}) scale(${f2(s)})"><ellipse rx="34" ry="5"/><ellipse cx="-8" cy="-4" rx="12" ry="6"/><ellipse cx="7" cy="-5" rx="10" ry="7"/></g>`;
  }
  const clouds = `<g fill="${P.clouds[0]}" opacity="${P.clouds[1]}"><g>${cl}<g transform="translate(${w},0)">${cl}</g><animateTransform attributeName="transform" type="translate" from="0 0" to="${-w} 0" dur="140s" repeatCount="indefinite"/></g></g>`;
  // birds crossing occasionally
  const a = 'M-4,0Q-2,-2.6 0,0Q2,-2.6 4,0', b = 'M-4,-.2Q-2,1.3 0,0Q2,1.3 4,-.2';
  const bird = (dx, dy, s, fl) => `<path transform="translate(${dx},${dy}) scale(${s})" d="${a}" fill="none" stroke="${phase === 'day' ? '#1B3B55' : '#2A1E3A'}" stroke-width="1.1" stroke-linecap="round"><animate attributeName="d" values="${a};${b};${a}" dur="${fl}s" repeatCount="indefinite"/></path>`;
  const birds = P.birds ? `<g><g>${bird(0, 0, 1, 0.8)}${bird(12, 5, 0.8, 0.9)}${bird(-10, 6, 0.75, 0.75)}</g><animateMotion path="M940,30Q700,14 450,28T-40,22" dur="34s" begin="-${(num.charCodeAt(1) * 9) % 30}s" keyPoints="0;1;1" keyTimes="0;.6;1" calcMode="linear" repeatCount="indefinite"/></g>` : '';
  // sea, reflection and waves
  const refl = P.orb ? `<g fill="${P.orb.c}">${[0, 1, 2, 3].map((i) => `<rect x="${(P.orb.x - 14 + i * 3) - i * 2}" y="${sea + 3 + i * 4}" width="${28 - i * 4}" height="1.3" rx=".6" opacity=".7"><animate attributeName="opacity" values=".15;.8;.15" dur="${2 + i * 0.7}s" repeatCount="indefinite"/></rect>`).join('')}</g>`
    : `<g fill="#DCE9FF">${[0, 1, 2, 3].map((i) => `<rect x="${P.moon.x - 10 + i * 2}" y="${sea + 3 + i * 4}" width="${20 - i * 4}" height="1.1" opacity=".5"><animate attributeName="opacity" values=".1;.6;.1" dur="${2.2 + i * 0.6}s" repeatCount="indefinite"/></rect>`).join('')}</g>`;
  let wv = `M-60,${sea + 2}`;
  for (let x = -60; x < w + 60; x += 30) wv += 'q7.5,-2.5 15,0t15,0';
  const lantern = phase === 'night' ? '<circle cx="-11" cy="-7" r="5" fill="url(#' + id + 'lamp)"/><circle cx="-11" cy="-7" r="1" fill="#FFF3C9"/>' : '';
  const scrim = `<linearGradient id="${id}scrim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.midnight}" stop-opacity=".55"/><stop offset=".42" stop-color="${C.midnight}" stop-opacity=".1"/><stop offset=".6" stop-color="${C.midnight}" stop-opacity="0"/></linearGradient>`;
  return `${svgOpen(w, h, `${num} — ${title}`)}
<defs>
<linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset=".6" stop-color="${P.sky[1]}"/><stop offset="1" stop-color="${P.sky[2]}"/></linearGradient>
<radialGradient id="${id}glow"><stop offset="0" stop-color="${glowC}" stop-opacity=".7"/><stop offset=".35" stop-color="${glowC}" stop-opacity=".2"/><stop offset="1" stop-color="${glowC}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}lamp"><stop offset="0" stop-color="#FFD98A" stop-opacity=".9"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></radialGradient>
<filter id="${id}sh" x="-10%" y="-50%" width="120%" height="200%"><feDropShadow dx="0" dy="1" stdDeviation="1.6" flood-color="#000" flood-opacity=".45"/></filter>
${scrim}
<clipPath id="${id}clip"><rect width="${w}" height="${h}" rx="16"/></clipPath>
</defs>
<g clip-path="url(#${id}clip)">
<rect width="${w}" height="${h}" fill="url(#${id}sky)"/>
${stars}${orb}${clouds}${birds}
<rect y="${sea}" width="${w}" height="${h - sea}" fill="${P.sea}"/>
${refl}
<path d="${wv}" fill="none" stroke="${P.wave}" stroke-opacity=".55"><animateTransform attributeName="transform" type="translate" from="0 0" to="30 0" dur="5s" repeatCount="indefinite"/></path>
<path d="${wv}" transform="translate(0,8)" fill="none" stroke="${P.wave}" stroke-opacity=".25"><animateTransform attributeName="transform" type="translate" from="15 8" to="-15 8" dur="7s" repeatCount="indefinite"/></path>
<g transform="translate(0,${sea + 1})"><g>${lantern}${gheIcon(phase === 'night' ? '#8FA3B8' : C.sand)}<animateTransform attributeName="transform" type="translate" values="-30 0;930 0" dur="45s" begin="-${(num.charCodeAt(1) * 11) % 40}s" repeatCount="indefinite"/></g></g>
<rect width="${w}" height="${sea}" fill="url(#${id}scrim)"/>
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="${C.coastalTeal}" stroke-opacity=".5"/>
<g filter="url(#${id}sh)">
<text x="28" y="45" font-family="${FONTS.mono}" font-size="13" fill="${C.sunrise}" letter-spacing="2" font-weight="700">${esc(num)}</text>
<path d="M62,28v22" stroke="${C.foam}" stroke-opacity=".5"/>
<text x="78" y="47" font-family="${FONTS.display}" font-size="26" fill="${C.foam}">${esc(title)}</text>
</g>
</svg>
`;
}

// ---------------------------------------------------------------------------
const ICONS = {
  robot: `<rect x="10" y="22" width="36" height="20" rx="5"/><circle cx="17" cy="45" r="4"/><circle cx="39" cy="45" r="4"/><path d="M22,22v-5h12v5"/><circle cx="28" cy="14" r="3"/><path d="M20,9a11,11 0 0 1 16,0M16,5a17,17 0 0 1 24,0" opacity=".6"/><path d="M16,30h8M32,30h8"/>`,
  shelves: `<path d="M6,8v42M30,8v42M6,18h24M6,32h24M6,46h24"/><rect x="10" y="10" width="7" height="7"/><rect x="19" y="24" width="8" height="7"/><rect x="9" y="38" width="9" height="7"/><rect x="36" y="34" width="15" height="10" rx="3"/><circle cx="40" cy="47" r="2.5"/><circle cx="48" cy="47" r="2.5"/><path d="M43.5,34v-6"/>`,
  passport: `<rect x="12" y="4" width="32" height="46" rx="3"/><circle cx="28" cy="20" r="8"/><path d="M20,20h16M28,12c-4,4 -4,12 0,16M28,12c4,4 4,12 0,16"/><path d="M16,38h24M16,43h24" stroke-dasharray="2 1.5"/>`,
  dashboard: `<rect x="4" y="8" width="48" height="38" rx="4"/><path d="M4,16h48"/><path d="M12,40v-8M20,40v-14M28,40v-10M36,40v-17"/><path d="M42,24l2,2 4,-5M42,33l2,2 4,-5"/>`,
  cloud: `<path d="M14,30a9,9 0 0 1 2,-17a12,12 0 0 1 23,3a8,8 0 0 1 2,16H14Z"/><rect x="14" y="38" width="9" height="8"/><rect x="25" y="38" width="9" height="8"/><rect x="36" y="38" width="9" height="8"/><path d="M28,32v6"/>`,
  boat: `<path d="M6,34Q28,37 51,29Q48,38 42,40H11Q6,38 6,34Z"/><path d="M28,34V8"/><path d="M28,9h11v6h-11z"/><path d="M14,34V22h12v12"/><circle cx="46" cy="33" r="1.2"/><path d="M2,48q6,-3 12,0t12,0t12,0t12,0" opacity=".6"/>`,
};

export function projectCard(p, i) {
  const w = 440, h = 268, id = 'p' + i;
  const desc = wrap(p.description, 62).slice(0, 3);
  const arch = wrap(p.architecture, 64).slice(0, 2);
  let cx = 28;
  const chips = p.stack.map((s) => {
    const cw = s.length * 6.4 + 18;
    const out = `<g transform="translate(${f(cx)},230)"><rect width="${f(cw)}" height="20" rx="10" fill="${C.coastalTeal}" fill-opacity=".18" stroke="${C.coastalTeal}" stroke-opacity=".6"/><text x="${f(cw / 2)}" y="13.8" text-anchor="middle">${esc(s)}</text></g>`;
    cx += cw + 7;
    return out;
  }).join('');
  return `${svgOpen(w, h, `${p.name} — ${p.description}`)}
${shell(w, h, id, { seed: i + 3 })}
<text x="28" y="36" font-family="${FONTS.mono}" font-size="10" letter-spacing="2" fill="${C.sunrise}">№ ${String(i + 1).padStart(2, '0')} · ${esc(p.domain.toUpperCase())}</text>
<text x="28" y="72" font-family="${FONTS.display}" font-size="22" fill="${C.foam}">${esc(p.name)}</text>
<g transform="translate(356,22)" fill="none" stroke="${C.turquoise}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[p.icon] || ICONS.boat}</g>
<g font-family="${FONTS.body}" font-size="12.5" fill="${INK}" opacity=".9">${desc.map((l, k) => `<text x="28" y="${100 + k * 18}">${esc(l)}</text>`).join('')}</g>
<text x="28" y="166" font-family="${FONTS.mono}" font-size="9" letter-spacing="2" fill="${MUTED}">ROUTE</text>
<g font-family="${FONTS.mono}" font-size="10.5" fill="${C.turquoise}">${arch.map((l, k) => `<text x="28" y="${182 + k * 15}">${esc(l)}</text>`).join('')}</g>
<text x="28" y="${arch.length > 1 ? 218 : 206}" font-family="${FONTS.mono}" font-size="9" letter-spacing="2" fill="${MUTED}">LANDFALL</text>
<text x="96" y="${arch.length > 1 ? 218 : 206}" font-family="${FONTS.display}" font-style="italic" font-size="12.5" fill="${C.sand}">${esc(p.outcome)}</text>
<g font-family="${FONTS.mono}" font-size="10.5" fill="${C.foam}">${chips}</g>
${p.url ? `<text x="412" y="244" text-anchor="end" font-family="${FONTS.mono}" font-size="10" fill="${C.sunrise}">↗</text>` : ''}
${waveStrip(w, 264, id, C.turquoise, 0.3)}
</svg>
`;
}

// ---------------------------------------------------------------------------
const GLYPHS = {
  compass: `<circle cx="12" cy="12" r="10"/><path d="M12,4l3,8-3,8-3,-8z"/><path d="M12,2v2M12,20v2M2,12h2M20,12h2"/>`,
  anchor: `<circle cx="12" cy="5" r="2.5"/><path d="M12,7.5V21M7,11h10M4,14a8,8 0 0 0 16,0"/>`,
  sail: `<path d="M11,2V19M11,3L20,17H11M10,5L4,17h6"/><path d="M3,20q9,3 18,0"/>`,
  depth: `<path d="M12,2v14M8,12l4,4 4,-4"/><path d="M2,20q2.5,-2 5,0t5,0t5,0t5,0"/>`,
  lighthouse: `<path d="M9,22l1.5,-14h3L15,22z"/><path d="M8.5,8h7M10,8V5h4v3M12,5V3"/><path d="M15,5l6,-2M15,6.5l6,2M9,5L3,3M9,6.5L3,8.5" opacity=".7"/>`,
  robot: `<rect x="4" y="8" width="16" height="11" rx="3"/><circle cx="9" cy="13.5" r="1.4"/><circle cx="15" cy="13.5" r="1.4"/><path d="M12,8V5M10,3.5h4M7,19v2M17,19v2"/>`,
  wheel: `<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.8"/><path d="M12,1.5v21M1.5,12h21M4.6,4.6l14.8,14.8M19.4,4.6L4.6,19.4"/>`,
};

export function arsenal(groups) {
  // Compact ledger: one band per harbor — glyph + name on the left, logo chips
  // flowing on the right. A dashed route links the harbor glyphs top to bottom.
  const w = 900, pad = 18, lw = 206, cx0 = pad + lw, cw = w - cx0 - pad - 14;
  const rowGap = 8, bandPad = 11, chipH = 26, chipGap = 6;
  let y = pad, bands = '', route = [];
  groups.forEach((g, i) => {
    let x = 0, line = 0, chips = '';
    g.items.forEach((item) => {
      const s = item.name ?? item, wChip = s.length * 6.4 + 38;
      if (x > 0 && x + wChip > cw) { x = 0; line++; }
      chips += `<g transform="translate(${f(x)},${line * (chipH + chipGap)})"><rect width="${f(wChip)}" height="${chipH}" rx="13" fill="${C.midnight}" fill-opacity=".55" stroke="${C.coastalTeal}" stroke-opacity=".55"/><rect x="3" y="3" width="20" height="20" rx="10" fill="${C.foam}"/>${techIcon(item.icon, 5, 5, 16)}<text x="29" y="17">${esc(s)}</text></g>`;
      x += wChip + 7;
    });
    const bh = bandPad * 2 + (line + 1) * chipH + line * chipGap;
    const gy = y + bh / 2;
    route.push([pad + 30, gy]);
    bands += `<g transform="translate(${pad},${y})">
<rect width="${w - pad * 2}" height="${bh}" rx="11" fill="${C.deepOcean}" fill-opacity=".55" stroke="${C.coastalTeal}" stroke-opacity=".35"/>
<circle cx="30" cy="${bh / 2}" r="15" fill="${C.midnight}" stroke="${C.sunrise}" stroke-opacity=".6"/>
<g transform="translate(20,${bh / 2 - 10}) scale(.84)" fill="none" stroke="${C.sunrise}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[g.glyph] || GLYPHS.compass}</g>
<text x="56" y="${bh / 2 + 6}" font-family="${FONTS.display}" font-size="16" fill="${C.foam}">${esc(g.harbor)}</text>
<path d="M${lw - 8},${bandPad}v${bh - bandPad * 2}" stroke="${C.coastalTeal}" stroke-opacity=".35" stroke-dasharray="2 3"/>
<g transform="translate(${lw + 4},${bandPad})" font-family="${FONTS.mono}" font-size="11" fill="${INK}">${chips}</g>
</g>`;
    y += bh + rowGap;
  });
  const h = y - rowGap + pad;
  const d = 'M' + route.map((p) => p.map(f).join(',')).join('L');
  return `${svgOpen(w, h, 'Technical arsenal: ' + groups.map((g) => `${g.harbor}: ${g.items.map((i) => i.name ?? i).join(', ')}`).join('; '))}
${shell(w, h, 'ar', { seed: 11 })}
<path d="${d}" fill="none" stroke="${C.sand}" stroke-opacity=".3" stroke-width="1.2" stroke-dasharray="3 5"><animate attributeName="stroke-dashoffset" from="0" to="-64" dur="6s" repeatCount="indefinite"/></path>
${bands}
</svg>
`;
}

// ---------------------------------------------------------------------------
const num = (n) => (n == null ? '—' : Number(n).toLocaleString('en-US'));

// ---------------------------------------------------------------------------
// Contribution Voyage: a thung chai (round basket boat) rows across the
// contribution sea row by row. Each day with contributions is a fish: as the
// basket arrives it leaps out of the water, flips and lands in the basket,
// leaving a ripple and empty water behind. The sea refills at the end of the loop.
const FISH = 'M-5.5,0Q-1,-3.6 4.5,-.3Q5.4,0 4.5,.3Q-1,3.6 -5.5,0Z';
const FISH_TAIL = 'M-4.8,0L-8.6,-3L-7.6,0L-8.6,3Z';
const FISH_COLORS = ['', '#9FD8DB', C.turquoise, '#F2B36B', C.sunrise];

function basket() {
  // fisherman in a non la, rowing a woven basket boat
  const weave = Array.from({ length: 6 }, (_, i) => `M${-9 + i * 3.6},-1.6Q${-8.4 + i * 3.6},3 ${-7.8 + i * 3.6},4`).join('');
  return `<ellipse cx="0" cy="4.6" rx="13" ry="2.2" fill="${C.midnight}" opacity=".45"/>
<path d="M-11,-1.5Q-10.4,5.2 0,5.6Q10.4,5.2 11,-1.5Z" fill="#3A2C22"/>
<path d="${weave}" stroke="#8A6A48" stroke-width=".55" fill="none" opacity=".8"/>
<ellipse cx="0" cy="-1.5" rx="11" ry="2.6" fill="#5A4330" stroke="#B08A5E" stroke-width=".8"/>
<path d="M0,-2v-7" stroke="#2E5A7A" stroke-width="3.6" stroke-linecap="round"/>
<circle cx="0" cy="-10.6" r="1.7" fill="#C69072"/>
<path d="M-5.6,-10.8L0,-16L5.6,-10.8Z" fill="#E8D3A0" stroke="#B89B62" stroke-width=".4"/>
<g><path d="M1,-6L9,1.5L11,6" stroke="#B08A5E" stroke-width=".9" fill="none" stroke-linecap="round"/>
<animateTransform attributeName="transform" type="rotate" values="-10 1 -6;14 1 -6;-10 1 -6" dur="1.6s" repeatCount="indefinite"/></g>`;
}

export function voyage(gh) {
  const days = gh.days.slice(-371);
  const first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  const cells = days.map((d, i) => ({ ...d, col: Math.floor((i + first) / 7), row: (i + first) % 7 }));
  const cols = Math.max(...cells.map((c) => c.col)) + 1;
  const cs = 14, gap = 3, step = cs + gap;
  const gx0 = 64, gy0 = 92;
  const gridW = cols * step - gap;
  const w = Math.max(900, gx0 + gridW + 40), h = 300;
  const depth = ['#0F2E3D', '#1D5A66', C.coastalTeal, C.turquoise, C.sand];
  // route: rows alternate direction, joined by half-circle turns
  const xL = gx0 - 22, xR = gx0 + gridW + 22, r = step / 2;
  const yRow = (row) => gy0 + row * step + cs / 2;
  let d = `M${xL},${yRow(0)}`, len = 0;
  const rowStart = [];
  for (let row = 0; row < 7; row++) {
    const ltr = row % 2 === 0;
    rowStart.push(len);
    d += `H${ltr ? xR : xL}`;
    len += xR - xL;
    if (row < 6) { d += `a${r},${r} 0 0 ${ltr ? 1 : 0} 0,${step}`; len += Math.PI * r; }
  }
  const SAIL = 0.9, T = 60;
  const at = (row, x) => ((rowStart[row] + (row % 2 === 0 ? x - xL : xR - x)) / len) * SAIL;
  const px = len / SAIL; // pixels travelled per unit of animation time
  const k = (v) => Math.round(v * 10000) / 10000;
  const END = 0.965;
  let tiles = '', fished = '', fish = '', caught = 0;
  for (const c of cells) {
    const x = gx0 + c.col * step, y = gy0 + c.row * step, cx = x + cs / 2, cy = y + cs / 2;
    tiles += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" rx="3.5" fill="${depth[c.level]}"/>`;
    if (!c.count) continue;
    caught++;
    const dir = c.row % 2 === 0 ? 1 : -1;
    // the leap starts as the basket's bow reaches the tile and ends in the basket
    const t0 = Math.max(at(c.row, cx - dir * 12), 0.0005);
    const D = 0.011; // leap duration (fraction of the loop)
    const t1 = k(t0), tA = k(t0 + D * 0.15), tB = k(t0 + D * 0.5), tC = k(t0 + D * 0.85), tD = k(t0 + D), tE = k(t0 + D + 0.002);
    const land = dir * (D * px - 12); // where the basket is when the fish lands
    const s = 0.95 + c.level * 0.15;
    const col = FISH_COLORS[c.level] || C.turquoise;
    const kt = `0;${t1};${tA};${tB};${tC};${tD};${tE};1`;
    // the tile empties once the fish has jumped
    fished += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" rx="3.5" fill="${depth[0]}" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${tA};${tB};${END};1" dur="${T}s" repeatCount="indefinite"/></rect>`;
    fish += `<g transform="translate(${cx},${cy})">
<circle r="2" fill="none" stroke="${C.foam}" stroke-width="1" opacity="0"><animate attributeName="r" values="2;2;2;11;11" keyTimes="0;${t1};${tA};${tD};1" dur="${T}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;${t1};${tA};${tD};1" dur="${T}s" repeatCount="indefinite"/></circle>
<g opacity="0"><g transform="scale(${dir} 1)"><path d="${FISH_TAIL}" fill="${col}"/><path d="${FISH}" fill="${col}"/><circle cx="2.4" cy="-.7" r=".6" fill="${C.midnight}"/><path d="M-1,-1.6l1.6,-2.2 1,2" fill="${col}" opacity=".8"/></g>
<animateTransform attributeName="transform" type="translate" values="0 0;0 0;${f(land * 0.15)} -9;${f(land * 0.5)} -20;${f(land * 0.85)} -12;${f(land)} -4;${f(land)} -4;0 0" keyTimes="${kt}" dur="${T}s" repeatCount="indefinite"/>
<animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;${-35 * dir};${-5 * dir};${40 * dir};${70 * dir};${70 * dir};0" keyTimes="${kt}" dur="${T}s" repeatCount="indefinite"/>
<animateTransform attributeName="transform" type="scale" additive="sum" values="${s * 0.5};${s * 0.5};${s};${s * 1.1};${s};${s * 0.6};${s * 0.3};${s * 0.5}" keyTimes="${kt}" dur="${T}s" repeatCount="indefinite"/>
<animate attributeName="opacity" values="0;0;1;1;1;.9;0;0" keyTimes="${kt}" dur="${T}s" repeatCount="indefinite"/></g></g>`;
  }
  // month + weekday labels
  let months = '', last = -1;
  for (const c of cells) {
    const m = new Date(c.date + 'T00:00:00Z').getUTCMonth();
    if (c.row === 0 && m !== last) { if (c.col < cols - 2) months += `<text x="${gx0 + c.col * step}" y="${gy0 - 10}">${'JanFebMarAprMayJunJulAugSepOctNovDec'.slice(m * 3, m * 3 + 3)}</text>`; last = m; }
  }
  const wdl = ['', 'Mon', '', 'Wed', '', 'Fri', ''].map((s, i) => (s ? `<text x="${gx0 - 10}" y="${yRow(i) + 3.5}" text-anchor="end">${s}</text>` : '')).join('');
  const legend = depth.map((c, i) => `<rect x="${i * 18}" y="0" width="13" height="13" rx="3" fill="${c}"/>`).join('');
  const ly = gy0 + 7 * step + 22;
  return `${svgOpen(w, h, `Contribution voyage: ${gh.total} contributions in the last year. A Vietnamese basket boat rows across the contribution calendar and every day with contributions jumps into it as a fish.`)}
${shell(w, h, 'vy', { seed: 31 })}
<text x="32" y="40" font-family="${FONTS.mono}" font-size="10" letter-spacing="2.5" fill="${C.sunrise}">CONTRIBUTION VOYAGE · LAST 52 WEEKS</text>
<text x="${w - 32}" y="42" text-anchor="end" font-family="${FONTS.display}" font-size="18" fill="${C.foam}">${num(gh.total)} <tspan font-style="italic" font-size="14" fill="${MUTED}">contributions · ${num(caught)} days of fish in the net</tspan></text>
<g font-family="${FONTS.mono}" font-size="9.5" fill="${MUTED}">${months}${wdl}</g>
<g>${tiles}</g>
<g>${fished}</g>
<path d="${d}" fill="none" stroke="${C.sand}" stroke-opacity=".08" stroke-dasharray="2 5"/>
<g>${fish}</g>
<g><g><g transform="scale(1.05)">${basket()}</g><animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="3.2s" repeatCount="indefinite"/></g>
<animateMotion path="${d}" keyPoints="0;1;1" keyTimes="0;${SAIL};1" calcMode="linear" dur="${T}s" repeatCount="indefinite"/>
<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;${SAIL};.95;1" dur="${T}s" repeatCount="indefinite"/></g>
<g transform="translate(${gx0},${ly})" font-family="${FONTS.mono}" font-size="9.5" fill="${MUTED}"><text x="-8" y="10.5" text-anchor="end">quiet</text>${legend}<text x="${depth.length * 18 + 4}" y="10.5">busy</text>
<g transform="translate(176,6.5)"><g transform="scale(1.1)"><path d="${FISH_TAIL}" fill="${C.sunrise}"/><path d="${FISH}" fill="${C.sunrise}"/></g><text x="14" y="4">fish = a day with commits, PRs, issues or reviews</text></g></g>
<text x="${w - 32}" y="${ly + 10.5}" text-anchor="end" font-family="${FONTS.mono}" font-size="9.5" fill="${MUTED}">streak ${num(gh.streak.current)}d · best ${num(gh.streak.longest)}d · ${num(gh.activeDays)} active days</text>
</svg>
`;
}

// ---------------------------------------------------------------------------
export function footer(tagline) {
  const w = 900, h = 120;
  return `${svgOpen(w, h, tagline)}
<defs><linearGradient id="ftSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.midnight}"/><stop offset=".7" stop-color="#3B3A64"/><stop offset="1" stop-color="${C.sunrise}"/></linearGradient>
<radialGradient id="ftSun"><stop offset="0" stop-color="#FFE2A8"/><stop offset=".4" stop-color="${C.sunrise}" stop-opacity=".6"/><stop offset="1" stop-color="${C.sunrise}" stop-opacity="0"/></radialGradient>
<clipPath id="ftClip"><rect width="${w}" height="${h}" rx="16"/></clipPath></defs>
<g clip-path="url(#ftClip)">
<rect width="${w}" height="${h}" fill="url(#ftSky)"/>
<circle cx="450" cy="92" r="70" fill="url(#ftSun)"><animate attributeName="opacity" values="1;.75;1" dur="8s" repeatCount="indefinite"/></circle>
<circle cx="450" cy="92" r="13" fill="#FFE9BE"/>
<rect y="92" width="${w}" height="28" fill="${C.deepOcean}"/>
<g fill="none" stroke="${C.turquoise}" stroke-opacity=".5">
<path d="M-60,98q15,-3 30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0t30,0"><animateTransform attributeName="transform" type="translate" from="0 0" to="60 0" dur="7s" repeatCount="indefinite"/></path>
<path d="M-60,108q20,-3 40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0" stroke-opacity=".3"><animateTransform attributeName="transform" type="translate" from="0 0" to="-80 0" dur="10s" repeatCount="indefinite"/></path></g>
<path d="M420,94h60" stroke="#FFE2A8" stroke-opacity=".7" stroke-width="2"/>
<g transform="translate(0,95)"><g>${gheIcon('#0B192C')}<animateTransform attributeName="transform" type="translate" values="-40 0;940 0" dur="60s" repeatCount="indefinite"/></g></g>
<text x="450" y="44" text-anchor="middle" font-family="${FONTS.display}" font-style="italic" font-size="20" fill="${C.foam}">${esc(tagline)}</text>
</g>
</svg>
`;
}
