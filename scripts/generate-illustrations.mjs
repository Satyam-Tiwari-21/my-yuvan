/**
 * Generates original, on-brand ILLUSTRATIONS for every image slot except the
 * director portraits, written to public/images/<key>.jpg.
 *
 * These are stand-ins until the client supplies real photography. To replace one,
 * just overwrite the .jpg with a real photo of the same filename. No code change.
 *
 * Usage:  node scripts/generate-illustrations.mjs            (all)
 *         node scripts/generate-illustrations.mjs hero kbc   (keys containing these words)
 *
 * No people are drawn, by design: the brief forbids identifiable people as placeholders.
 */
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "images");

/* ── palette & tones ─────────────────────────────────────────────────────── */
const C = {
  tealDeep: "#15332F",
  teal: "#1F4A45",
  tealLight: "#3C7068",
  cream: "#F6EFE3",
  saffron: "#E3A33B",
  marigold: "#F0A830",
  coral: "#D9503A",
  brown: "#6E3A2A",
  clay: "#A4542F",
  dark: "#0E1C19",
  gold: "#C98A2E",
};
const TONES = {
  dusk: ["#0E2320", "#2A2B2C", "#7A3A35", "#D9653F"],
  warm: ["#121B19", "#3A2620", "#8A4A2C", "#E3A33B"],
  teal: ["#0B1C19", "#15332F", "#1F4A45", "#4A7C72"],
  night: ["#08130F", "#10241F", "#1C3A34", "#3A5A50"],
  rose: ["#13201D", "#3B2328", "#8B3B36", "#E0784B"],
};

/* ── deterministic randomness ────────────────────────────────────────────── */
function seedFrom(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => Math.round(n * 10) / 10;

/* ── shared defs & layers ────────────────────────────────────────────────── */
function defs(tone) {
  const t = TONES[tone];
  return `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${t[0]}"/><stop offset="0.45" stop-color="${t[1]}"/>
    <stop offset="0.8" stop-color="${t[2]}"/><stop offset="1" stop-color="${t[3]}"/>
  </linearGradient>
  <radialGradient id="glowWarm"><stop offset="0" stop-color="#FFD58A" stop-opacity="0.9"/><stop offset="0.35" stop-color="${C.saffron}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.saffron}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowCoral"><stop offset="0" stop-color="${C.coral}" stop-opacity="0.55"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bokehA"><stop offset="0" stop-color="#FFE2A8" stop-opacity="0.75"/><stop offset="0.7" stop-color="${C.saffron}" stop-opacity="0.25"/><stop offset="1" stop-color="${C.saffron}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bokehB"><stop offset="0" stop-color="${C.cream}" stop-opacity="0.55"/><stop offset="1" stop-color="${C.cream}" stop-opacity="0"/></radialGradient>
  <radialGradient id="bokehC"><stop offset="0" stop-color="#F08A6A" stop-opacity="0.55"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>
  <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6D38A"/><stop offset="0.5" stop-color="${C.saffron}"/><stop offset="1" stop-color="#A86A22"/></linearGradient>
  <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.coral}"/><stop offset="0.5" stop-color="#F7B54A"/><stop offset="1" stop-color="#FFF2C8"/></linearGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7B5" stop-opacity="0.35"/><stop offset="1" stop-color="#FFE7B5" stop-opacity="0"/></linearGradient>
  <filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.07"/></feComponentTransfer></filter>
  <pattern id="jaali" width="56" height="56" patternUnits="userSpaceOnUse">
    <path d="M28 4 L52 28 L28 52 L4 28 Z" fill="none" stroke="${C.cream}" stroke-width="1.2"/>
    <circle cx="28" cy="28" r="7" fill="none" stroke="${C.cream}" stroke-width="1.2"/>
    <circle cx="0" cy="0" r="3" fill="${C.cream}"/><circle cx="56" cy="0" r="3" fill="${C.cream}"/>
    <circle cx="0" cy="56" r="3" fill="${C.cream}"/><circle cx="56" cy="56" r="3" fill="${C.cream}"/>
  </pattern>
</defs>`;
}

const sky = (w, h) => `<rect width="${w}" height="${h}" fill="url(#sky)"/>`;
const jaali = (w, h, op = 0.05) => `<rect width="${w}" height="${h}" fill="url(#jaali)" opacity="${op}"/>`;
const glow = (cx, cy, r, id = "glowWarm", op = 1) =>
  `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#${id})" opacity="${op}"/>`;
const finish = (w, h) =>
  `<rect width="${w}" height="${h}" fill="url(#vignette)"/><rect width="${w}" height="${h}" filter="url(#grain)"/>`;

function bokeh(r, w, h, n, { yMax = 1, minR = 10, maxR = 60 } = {}) {
  const ids = ["bokehA", "bokehA", "bokehB", "bokehC"];
  let s = "";
  for (let i = 0; i < n; i++) {
    const rad = minR + r() * (maxR - minR);
    s += `<circle cx="${f(r() * w)}" cy="${f(r() * h * yMax)}" r="${f(rad)}" fill="url(#${ids[Math.floor(r() * ids.length)]})" opacity="${f(0.35 + r() * 0.6)}"/>`;
  }
  return `<g filter="url(#blur3)">${s}</g>`;
}

/** Catenary-ish string of glowing bulbs. */
function stringLights(x0, y0, x1, y1, sag, count, size = 7) {
  const cx = (x0 + x1) / 2;
  const cy = Math.max(y0, y1) + sag;
  let s = `<path d="M${f(x0)} ${f(y0)} Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke="#2B2420" stroke-width="2" fill="none" opacity="0.8"/>`;
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
    s += `<circle cx="${f(x)}" cy="${f(y + size)}" r="${size * 3.2}" fill="url(#glowWarm)" opacity="0.6"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y + size)}" r="${size * 0.7}" fill="#FFE9B8"/>`;
  }
  return s;
}

/** Swag of marigold flowers along a curve. */
function garland(x0, y0, x1, y1, sag, n, size = 13) {
  const cx = (x0 + x1) / 2;
  const cy = Math.max(y0, y1) + sag;
  let s = "";
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
    const col = i % 3 === 0 ? C.coral : C.marigold;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${size}" fill="${col}"/><circle cx="${f(x)}" cy="${f(y)}" r="${size * 0.55}" fill="#C46A1C" opacity="0.55"/>`;
    if (i % 4 === 2) s += `<ellipse cx="${f(x + size)}" cy="${f(y + size * 0.6)}" rx="${size * 0.8}" ry="${size * 0.35}" fill="#3F6B3A" transform="rotate(30 ${f(x + size)} ${f(y + size * 0.6)})"/>`;
  }
  return s;
}

/** Pointed (Mughal/Rajput) arch path. */
function arch(x, base, w, spring) {
  const k = w * 0.62;
  return `M${f(x)} ${f(base)} L${f(x)} ${f(spring)} C${f(x)} ${f(spring - k * 0.7)} ${f(x + w * 0.35)} ${f(spring - k)} ${f(x + w / 2)} ${f(spring - k * 1.12)} C${f(x + w * 0.65)} ${f(spring - k)} ${f(x + w)} ${f(spring - k * 0.7)} ${f(x + w)} ${f(spring)} L${f(x + w)} ${f(base)} Z`;
}

/** Row of arches as a dark venue backdrop with some lit openings. */
function arcade(r, w, top, bottom, count, color = C.dark, op = 0.85) {
  const bayW = w / count;
  let s = `<rect x="0" y="${f(top)}" width="${w}" height="${f(bottom - top)}" fill="${color}" opacity="${op}"/>`;
  for (let i = 0; i < count; i++) {
    const x = i * bayW + bayW * 0.18;
    const aw = bayW * 0.64;
    const lit = r() > 0.35;
    s += `<path d="${arch(x, bottom - (bottom - top) * 0.08, aw, top + (bottom - top) * 0.45)}" fill="${lit ? C.saffron : "#1E2E2A"}" opacity="${lit ? f(0.3 + r() * 0.4) : 0.9}"/>`;
  }
  return s;
}

/** Small domed pavilion (chhatri). */
function chhatri(cx, base, w, color) {
  const pillarH = w * 0.55;
  const top = base - pillarH;
  let s = `<rect x="${f(cx - w * 0.6)}" y="${f(base)}" width="${f(w * 1.2)}" height="${f(w * 0.12)}" fill="${color}"/>`;
  for (const dx of [-0.42, -0.14, 0.14, 0.42]) s += `<rect x="${f(cx + dx * w - w * 0.05)}" y="${f(top)}" width="${f(w * 0.1)}" height="${f(pillarH)}" fill="${color}"/>`;
  s += `<rect x="${f(cx - w * 0.62)}" y="${f(top - w * 0.1)}" width="${f(w * 1.24)}" height="${f(w * 0.12)}" fill="${color}"/>`;
  s += `<path d="M${f(cx - w * 0.5)} ${f(top - w * 0.1)} Q${f(cx - w * 0.5)} ${f(top - w * 0.75)} ${f(cx)} ${f(top - w * 0.8)} Q${f(cx + w * 0.5)} ${f(top - w * 0.75)} ${f(cx + w * 0.5)} ${f(top - w * 0.1)} Z" fill="${color}"/>`;
  s += `<rect x="${f(cx - w * 0.03)}" y="${f(top - w * 1.05)}" width="${f(w * 0.06)}" height="${f(w * 0.27)}" fill="${color}"/>`;
  return s;
}

/** Heritage palace silhouette (generic, inspired by Malwa architecture). */
function palace(r, w, h, groundY) {
  const col = "#0C1916";
  const bodyW = w * 0.62;
  const x0 = (w - bodyW) / 2;
  let s = "";
  const floors = 4;
  const floorH = h * 0.085;
  for (let fl = 0; fl < floors; fl++) {
    const inset = fl * bodyW * 0.06;
    const y = groundY - (fl + 1) * floorH;
    const fw = bodyW - inset * 2;
    s += `<rect x="${f(x0 + inset)}" y="${f(y)}" width="${f(fw)}" height="${f(floorH + 1)}" fill="${col}"/>`;
    s += `<rect x="${f(x0 + inset - 6)}" y="${f(y - 5)}" width="${f(fw + 12)}" height="7" fill="${col}"/>`;
    const n = Math.max(5, Math.round(fw / 70));
    for (let i = 0; i < n; i++) {
      const bw = fw / n;
      const ax = x0 + inset + i * bw + bw * 0.22;
      const lit = r() > 0.3;
      s += `<path d="${arch(ax, y + floorH * 0.92, bw * 0.56, y + floorH * 0.5)}" fill="${lit ? "#F2B85A" : "#1D2B27"}" opacity="${lit ? f(0.55 + r() * 0.4) : 1}"/>`;
    }
  }
  const roofY = groundY - floors * floorH - 5;
  s += chhatri(w / 2, roofY, w * 0.07, col);
  s += chhatri(x0 + bodyW * 0.22, roofY + floorH * 0.0 + bodyW * 0.18 * 0 , w * 0.045, col);
  s += chhatri(x0 + bodyW * 0.78, roofY, w * 0.045, col);
  // side towers
  for (const tx of [x0 - w * 0.03, x0 + bodyW - w * 0.03]) {
    s += `<rect x="${f(tx)}" y="${f(groundY - floorH * 5)}" width="${f(w * 0.06)}" height="${f(floorH * 5)}" fill="${col}"/>`;
    s += chhatri(tx + w * 0.03, groundY - floorH * 5, w * 0.05, col);
  }
  s += `<rect x="0" y="${f(groundY)}" width="${w}" height="${f(h - groundY)}" fill="#0A1412"/>`;
  return s;
}

/** Clay diya with flame and glow. */
function diya(cx, cy, s) {
  return `<g>
    <circle cx="${f(cx)}" cy="${f(cy - s * 0.55)}" r="${f(s * 2.2)}" fill="url(#glowWarm)" opacity="0.85"/>
    <path d="M${f(cx - s)} ${f(cy - s * 0.15)} Q${f(cx)} ${f(cy + s * 0.85)} ${f(cx + s)} ${f(cy - s * 0.15)} Q${f(cx + s * 1.15)} ${f(cy - s * 0.35)} ${f(cx + s * 1.25)} ${f(cy - s * 0.42)} L${f(cx - s * 0.6)} ${f(cy - s * 0.3)} Z" fill="${C.clay}"/>
    <ellipse cx="${f(cx + s * 0.1)}" cy="${f(cy - s * 0.28)}" rx="${f(s * 1.05)}" ry="${f(s * 0.18)}" fill="#7A3A1E"/>
    <path d="M${f(cx + s * 0.55)} ${f(cy - s * 0.4)} Q${f(cx + s * 0.3)} ${f(cy - s * 0.95)} ${f(cx + s * 0.62)} ${f(cy - s * 1.45)} Q${f(cx + s * 0.95)} ${f(cy - s * 0.95)} ${f(cx + s * 0.7)} ${f(cy - s * 0.4)} Z" fill="url(#flame)"/>
  </g>`;
}

/** Banyan tree with aerial roots and hanging lanterns. */
function banyan(r, cx, base, s) {
  const leaf = ["#1F4A45", "#24534D", "#2C5E56", "#183C37"];
  let g = "";
  // trunk & roots
  g += `<path d="M${f(cx - s * 0.12)} ${f(base)} C${f(cx - s * 0.1)} ${f(base - s * 0.4)} ${f(cx - s * 0.18)} ${f(base - s * 0.55)} ${f(cx - s * 0.05)} ${f(base - s * 0.75)} L${f(cx + s * 0.08)} ${f(base - s * 0.75)} C${f(cx + s * 0.2)} ${f(base - s * 0.55)} ${f(cx + s * 0.12)} ${f(base - s * 0.4)} ${f(cx + s * 0.14)} ${f(base)} Z" fill="#2A1C16"/>`;
  for (let i = 0; i < 16; i++) {
    const x = cx + (r() - 0.5) * s * 1.6;
    g += `<path d="M${f(x)} ${f(base - s * 0.62 + r() * 30)} Q${f(x + (r() - 0.5) * 20)} ${f(base - s * 0.3)} ${f(x + (r() - 0.5) * 16)} ${f(base)}" stroke="#2A1C16" stroke-width="${f(1.5 + r() * 2.5)}" fill="none" opacity="0.85"/>`;
  }
  // canopy
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI;
    const rx = s * (0.95 + r() * 0.15);
    const x = cx + Math.cos(a) * rx * (0.2 + r() * 0.85) * (r() > 0.5 ? 1 : -1);
    const y = base - s * 0.72 - Math.sin(a) * s * 0.42 * r() - r() * s * 0.08;
    g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * (0.12 + r() * 0.16))}" fill="${leaf[i % 4]}"/>`;
  }
  // lanterns
  for (let i = 0; i < 9; i++) {
    const x = cx + (r() - 0.5) * s * 1.5;
    const y = base - s * (0.55 + r() * 0.12);
    const len = 20 + r() * 50;
    g += `<line x1="${f(x)}" y1="${f(y - len)}" x2="${f(x)}" y2="${f(y)}" stroke="#2A1C16" stroke-width="1.5"/>`;
    g += `<circle cx="${f(x)}" cy="${f(y + 10)}" r="40" fill="url(#glowWarm)" opacity="0.7"/>`;
    g += `<rect x="${f(x - 8)}" y="${f(y)}" width="16" height="22" rx="6" fill="#F4C26B"/>`;
  }
  return g;
}

/* ── motifs: drawn in a 200×200 box centred on 0,0 ───────────────────────── */
const M = {
  trophy: () => `
    <path d="M-58 -78 Q-100 -76 -92 -40 Q-84 -10 -46 -8" fill="none" stroke="url(#gold)" stroke-width="9"/>
    <path d="M58 -78 Q100 -76 92 -40 Q84 -10 46 -8" fill="none" stroke="url(#gold)" stroke-width="9"/>
    <path d="M-60 -86 H60 V-46 Q60 14 0 24 Q-60 14 -60 -46 Z" fill="url(#gold)"/>
    <path d="M-40 -78 V-48 Q-38 0 -6 12" stroke="#FFF1C9" stroke-width="5" fill="none" opacity="0.5"/>
    <rect x="-10" y="22" width="20" height="34" fill="url(#gold)"/>
    <rect x="-42" y="54" width="84" height="16" rx="3" fill="url(#gold)"/>
    <rect x="-56" y="70" width="112" height="18" rx="3" fill="#5A3A1E"/>
    ${star(-88, -96, 10)}${star(92, -100, 7)}${star(-100, 10, 6)}${star(104, 4, 9)}`,
  cricket: () => `
    <ellipse cx="0" cy="86" rx="110" ry="14" fill="#000" opacity="0.25"/>
    ${[-34, -6, 22].map((x) => `<rect x="${x}" y="-46" width="12" height="128" rx="5" fill="${C.cream}"/>`).join("")}
    <rect x="-36" y="-54" width="30" height="7" rx="3" fill="${C.saffron}"/><rect x="-4" y="-54" width="30" height="7" rx="3" fill="${C.saffron}"/>
    <g transform="rotate(-28 -70 20)"><rect x="-82" y="-40" width="22" height="100" rx="9" fill="#E7C489"/><rect x="-76" y="-82" width="10" height="46" rx="4" fill="#3A2A20"/></g>
    <circle cx="74" cy="56" r="16" fill="${C.coral}"/><path d="M62 46 Q74 56 62 68 M86 46 Q74 56 86 68" stroke="#FFE7D9" stroke-width="2" fill="none"/>`,
  quiz: () => `
    ${hexBar(0, -62, 196, 42, "#1F4A45", C.saffron)}
    <path d="M-8 -72 Q-8 -84 2 -84 Q14 -84 14 -74 Q14 -66 4 -62 L4 -56" stroke="${C.cream}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="4" cy="-48" r="3.5" fill="${C.cream}"/>
    ${hexBar(-51, 4, 94, 32, "#1F4A45", C.saffron)}${hexBar(51, 4, 94, 32, C.saffron, "#FFE3A6")}
    ${hexBar(-51, 50, 94, 32, "#1F4A45", C.saffron)}${hexBar(51, 50, 94, 32, "#1F4A45", C.saffron)}
    ${[[-51, 4], [51, 4], [-51, 50], [51, 50]].map(([x, y], i) => `<circle cx="${x - 30}" cy="${y}" r="5" fill="${i === 1 ? C.tealDeep : C.saffron}"/><rect x="${x - 18}" y="${y - 3}" width="44" height="6" rx="3" fill="${i === 1 ? C.tealDeep : C.cream}" opacity="0.8"/>`).join("")}
    <line x1="-100" y1="-62" x2="-118" y2="-62" stroke="${C.saffron}" stroke-width="3"/><line x1="100" y1="-62" x2="118" y2="-62" stroke="${C.saffron}" stroke-width="3"/>`,
  flute: () => `
    <g transform="rotate(-24)">
      <rect x="-110" y="-9" width="220" height="18" rx="9" fill="url(#gold)"/>
      ${[-60, -38, -16, 6, 28].map((x) => `<circle cx="${x}" cy="0" r="3.6" fill="#5A3A1E"/>`).join("")}
      <rect x="-92" y="-10" width="8" height="20" fill="${C.coral}"/><rect x="74" y="-10" width="8" height="20" fill="${C.coral}"/>
      <path d="M-88 10 Q-96 40 -84 64" stroke="${C.coral}" stroke-width="3" fill="none"/><circle cx="-84" cy="68" r="5" fill="${C.marigold}"/>
    </g>
    <g transform="translate(40 -30) rotate(18)">
      <path d="M0 110 Q-6 30 0 -60" stroke="#C9B27A" stroke-width="2.5" fill="none"/>
      ${Array.from({ length: 18 }, (_, i) => { const y = -50 + i * 8.5; const w = 34 - Math.abs(i - 6) * 1.6; return `<path d="M0 ${y} Q${-w} ${y - 6} ${-w - 4} ${y - 16} M0 ${y} Q${w} ${y - 6} ${w + 4} ${y - 16}" stroke="#3E7F5A" stroke-width="1.4" fill="none" opacity="0.8"/>`; }).join("")}
      <ellipse cx="0" cy="-58" rx="24" ry="30" fill="#2E6B4F"/><ellipse cx="0" cy="-56" rx="16" ry="21" fill="${C.gold}"/>
      <ellipse cx="0" cy="-54" rx="11" ry="14" fill="#1E4E7A"/><ellipse cx="0" cy="-52" rx="5" ry="7" fill="#0E1C2E"/>
    </g>`,
  map: () => `
    <path d="M-104 -70 Q-80 -78 -56 -70 Q-30 -62 0 -72 Q30 -80 56 -70 Q80 -62 104 -72 L104 70 Q80 78 56 70 Q30 62 0 72 Q-30 80 -56 70 Q-80 62 -104 72 Z" fill="#E9D4A6"/>
    <path d="M-104 -70 Q-80 -78 -56 -70 Q-30 -62 0 -72 Q30 -80 56 -70 Q80 -62 104 -72 L104 70 Q80 78 56 70 Q30 62 0 72 Q-30 80 -56 70 Q-80 62 -104 72 Z" fill="none" stroke="#B98A4A" stroke-width="3"/>
    <path d="M-80 40 Q-50 -10 -20 20 T40 -10 T78 -40" stroke="${C.coral}" stroke-width="3.5" stroke-dasharray="8 7" fill="none"/>
    <path d="M68 -50 L88 -30 M88 -50 L68 -30" stroke="${C.coral}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-60 -40 L-46 -60 L-32 -40 Z M-40 -40 L-26 -56 L-12 -40 Z" fill="#8C6A3C" opacity="0.7"/>
    <g transform="translate(-70 30)"><circle r="18" fill="none" stroke="#8C6A3C" stroke-width="2"/><path d="M0 -24 L5 0 L0 24 L-5 0 Z" fill="${C.tealDeep}"/><path d="M-24 0 L0 -5 L24 0 L0 5 Z" fill="#8C6A3C"/></g>`,
  pool: () => `
    <rect x="-112" y="-40" width="224" height="120" rx="18" fill="#2F8B8A"/>
    ${[-20, 6, 32, 58].map((y) => `<path d="M-104 ${y} Q-78 ${y - 9} -52 ${y} T0 ${y} T52 ${y} T104 ${y}" stroke="#BFEDE6" stroke-width="3" fill="none" opacity="0.65"/>`).join("")}
    <g transform="translate(30 14)"><circle r="34" fill="none" stroke="${C.coral}" stroke-width="18"/>${[0, 90, 180, 270].map((a) => `<path d="M0 -34 A34 34 0 0 1 24 -24" transform="rotate(${a})" stroke="${C.cream}" stroke-width="18" fill="none"/>`).join("")}</g>
    <path d="M-96 -40 V-84 M-78 -40 V-84 M-96 -74 H-78 M-96 -58 H-78" stroke="${C.cream}" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  film: () => `
    <path d="M-120 -80 L120 -40 L120 40 L-120 80 Z" fill="url(#beam)" opacity="0.6" transform="translate(30 0)"/>
    <g transform="translate(-50 -20)"><circle r="56" fill="#2C2622" stroke="${C.saffron}" stroke-width="5"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${f(Math.cos((a * Math.PI) / 180) * 30)}" cy="${f(Math.sin((a * Math.PI) / 180) * 30)}" r="12" fill="${C.tealDeep}"/>`).join("")}<circle r="8" fill="${C.saffron}"/></g>
    <path d="M-10 30 Q40 20 70 50 Q100 80 130 70" stroke="#2C2622" stroke-width="34" fill="none"/>
    <path d="M-10 30 Q40 20 70 50 Q100 80 130 70" stroke="${C.cream}" stroke-width="22" fill="none" stroke-dasharray="14 6" opacity="0.85"/>`,
  money: () => `
    ${coinStack(-62, 70, 3)}${coinStack(-12, 70, 5)}${coinStack(38, 70, 7)}
    <polyline points="-90,10 -40,-14 0,-4 60,-60" stroke="${C.coral}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M44 -70 L74 -72 L70 -42 Z" fill="${C.coral}"/>
    <path d="M86 70 Q86 30 96 10 M86 40 Q70 30 66 18 Q82 18 88 32 M90 26 Q104 14 112 16 Q108 30 92 30" stroke="#4F8A4A" stroke-width="4" fill="#5E9C55"/>`,
  writing: () => `
    <path d="M-110 50 L-6 36 L-6 -60 L-110 -48 Z" fill="${C.cream}"/><path d="M110 50 L6 36 L6 -60 L110 -48 Z" fill="#EDE2CC"/>
    <path d="M-6 36 Q0 44 6 36 L6 -60 Q0 -52 -6 -60 Z" fill="#C9B79A"/>
    ${[-36, -20, -4, 12].map((y) => `<path d="M-96 ${y} L-20 ${y - 9}" stroke="#9C8A6A" stroke-width="2"/><path d="M20 ${y - 9} L96 ${y}" stroke="#9C8A6A" stroke-width="2"/>`).join("")}
    <path d="M40 30 Q70 -60 120 -110 Q96 -40 52 28 Z" fill="${C.cream}" stroke="#C9B79A" stroke-width="2"/><path d="M46 28 L40 44" stroke="#3A2A20" stroke-width="3"/>
    <path d="M-86 60 h40 v26 a8 8 0 0 1 -8 8 h-24 a8 8 0 0 1 -8 -8 z" fill="#2C3A36"/><rect x="-74" y="52" width="16" height="10" fill="#2C3A36"/>
    <path d="M-120 -96 a30 30 0 1 0 30 34 a24 24 0 1 1 -30 -34 z" fill="#F6E3B4"/>`,
  mic: () => `
    <path d="M0 -120 L-70 110 L70 110 Z" fill="url(#beam)" opacity="0.8"/>
    ${star(-80, -60, 9)}${star(86, -30, 7)}${star(70, -96, 5)}
    <rect x="-24" y="-90" width="48" height="74" rx="24" fill="#3A3E3C"/>
    ${[-74, -62, -50, -38, -26].map((y) => `<line x1="-20" y1="${y}" x2="20" y2="${y}" stroke="#7D8A86" stroke-width="2"/>`).join("")}
    <rect x="-24" y="-90" width="48" height="74" rx="24" fill="none" stroke="url(#gold)" stroke-width="4"/>
    <path d="M-36 -40 Q-36 4 0 4 Q36 4 36 -40" stroke="url(#gold)" stroke-width="5" fill="none"/>
    <rect x="-4" y="4" width="8" height="70" fill="url(#gold)"/><path d="M-40 92 Q0 70 40 92 Z" fill="url(#gold)"/>`,
  runway: () => `
    <path d="M-30 -40 L30 -40 L110 110 L-110 110 Z" fill="#2A2422"/>
    <path d="M-30 -40 L30 -40 L110 110 L-110 110 Z" fill="url(#beam)" opacity="0.5"/>
    ${Array.from({ length: 7 }, (_, i) => { const t = i / 6; const y = -40 + t * 150; const x = 30 + t * 80; return `<circle cx="${f(-x)}" cy="${f(y)}" r="${f(2 + t * 3)}" fill="#FFE2A8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + t * 3)}" fill="#FFE2A8"/>`; }).join("")}
    <g transform="translate(0 -62)">
      <path d="M-16 -46 Q0 -54 16 -46 L20 -20 Q12 -6 14 4 L40 60 Q0 70 -40 60 L-14 4 Q-12 -6 -20 -20 Z" fill="${C.coral}"/>
      <path d="M-14 4 Q0 10 14 4" stroke="${C.saffron}" stroke-width="4" fill="none"/>
      <path d="M-40 60 Q0 70 40 60" stroke="${C.saffron}" stroke-width="3" fill="none"/>
      <line x1="0" y1="-54" x2="0" y2="-70" stroke="#8C7A5C" stroke-width="4"/><circle cx="0" cy="-72" r="4" fill="#8C7A5C"/>
    </g>`,
  fireworks: () =>
    [
      [-50, -40, 58, C.saffron],
      [55, -70, 44, C.coral],
      [40, 20, 36, C.cream],
      [-70, 40, 30, "#F28C5A"],
    ]
      .map(([x, y, r, col]) =>
        Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return `<line x1="${f(x + Math.cos(a) * r * 0.25)}" y1="${f(y + Math.sin(a) * r * 0.25)}" x2="${f(x + Math.cos(a) * r)}" y2="${f(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f(x + Math.cos(a) * (r + 7))}" cy="${f(y + Math.sin(a) * (r + 7))}" r="2.6" fill="${col}"/>`;
        }).join("") + `<circle cx="${x}" cy="${y}" r="${r * 1.2}" fill="url(#glowWarm)" opacity="0.35"/>`,
      )
      .join(""),
  career: () => `
    ${[0, 1, 2, 3].map((i) => `<rect x="${-100 + i * 50}" y="${70 - i * 34}" width="50" height="${40 + i * 34}" fill="${i % 2 ? C.teal : C.tealLight}" stroke="${C.saffron}" stroke-width="1.5"/>`).join("")}
    <path d="M70 -60 L0 -88 L-70 -60 L0 -32 Z" fill="#14201D"/><path d="M-40 -48 V-24 Q0 -6 40 -24 V-48 L0 -32 Z" fill="#14201D"/>
    <path d="M70 -60 L70 -30" stroke="${C.saffron}" stroke-width="3"/><circle cx="70" cy="-26" r="6" fill="${C.saffron}"/>
    <path d="M70 -60 L0 -88 L-70 -60 L0 -32 Z" fill="none" stroke="${C.saffron}" stroke-width="2"/>`,
  travel: () => `
    <circle cx="-20" cy="10" r="80" fill="#1F4A45" stroke="${C.saffron}" stroke-width="3"/>
    <ellipse cx="-20" cy="10" rx="34" ry="80" fill="none" stroke="${C.saffron}" stroke-width="2" opacity="0.6"/>
    <path d="M-100 10 H60 M-90 -30 H50 M-90 50 H50" stroke="${C.saffron}" stroke-width="2" opacity="0.6"/>
    <path d="M-60 -10 q10 -20 30 -14 q14 4 10 20 q-20 16 -40 -6z M0 30 q16 -10 26 4 q-6 20 -26 -4z" fill="#3C7068"/>
    <path d="M-80 70 Q0 -110 110 -70" stroke="${C.cream}" stroke-width="3" stroke-dasharray="6 8" fill="none"/>
    <g transform="translate(104 -74) rotate(18)"><path d="M-26 0 L26 -4 Q34 0 26 4 Z M-4 -2 L-14 -26 L-4 -26 L10 -2 Z M-4 2 L-14 26 L-4 26 L10 2 Z M-24 -1 L-30 -12 L-24 -12 L-16 -1 Z" fill="${C.cream}"/></g>`,
  lamp: () => `
    <ellipse cx="0" cy="96" rx="70" ry="12" fill="#000" opacity="0.3"/>
    <path d="M-50 92 Q0 70 50 92 Z" fill="url(#gold)"/>
    <rect x="-6" y="-40" width="12" height="122" fill="url(#gold)"/>
    ${[-46, 0, 40].map((y, i) => `<ellipse cx="0" cy="${y}" rx="${42 - i * 10}" ry="9" fill="url(#gold)"/>${[-1, 1].map((d) => `<path d="M${d * (36 - i * 10)} ${y - 6} q-4 -12 0 -22 q4 10 0 22z" fill="url(#flame)"/><circle cx="${d * (36 - i * 10)}" cy="${y - 14}" r="22" fill="url(#glowWarm)" opacity="0.7"/>`).join("")}`).join("")}
    <path d="M0 -60 q-6 -16 0 -30 q6 14 0 30z" fill="url(#flame)"/><circle cx="0" cy="-72" r="30" fill="url(#glowWarm)"/>
    <path d="M0 -40 L-10 -54 L0 -62 L10 -54 Z" fill="url(#gold)"/>`,
};

function star(x, y, r) {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.35 : r;
    return `${f(x + Math.cos(a) * rr)},${f(y + Math.sin(a) * rr)}`;
  }).join(" ");
  return `<polygon points="${pts}" fill="#FFE6A8"/>`;
}
function hexBar(cx, cy, w, h, fill, stroke) {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  return `<path d="M${x0} ${cy} L${x0 + h / 2} ${cy - h / 2} L${x1 - h / 2} ${cy - h / 2} L${x1} ${cy} L${x1 - h / 2} ${cy + h / 2} L${x0 + h / 2} ${cy + h / 2} Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
}
function coinStack(x, base, n) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const y = base - i * 11;
    s += `<rect x="${x - 22}" y="${y - 5}" width="44" height="10" fill="#A86A22"/><ellipse cx="${x}" cy="${y - 5}" rx="22" ry="6" fill="url(#gold)"/>`;
  }
  return s;
}
const motif = (name, cx, cy, size) => `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(size / 200)})">${M[name]()}</g>`;

/* ── scene compositions ───────────────────────────────────────────────────── */
function svg(w, h, tone, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(tone)}${sky(w, h)}${body}${finish(w, h)}</svg>`;
}

/** Event cover: venue arcade, lights, central motif on a lit stage. */
function eventCover(key, motifName, tone, w = 1600, h = 1100) {
  const r = rng(seedFrom(key));
  return svg(w, h, tone, `
    ${jaali(w, h, 0.045)}
    ${bokeh(r, w, h, 26, { yMax: 0.7, minR: 14, maxR: 70 })}
    ${arcade(r, w, h * 0.42, h * 0.8, 7, C.dark, 0.7)}
    ${stringLights(-20, h * 0.08, w * 0.55, h * 0.04, h * 0.12, 11)}
    ${stringLights(w * 0.45, h * 0.03, w + 20, h * 0.1, h * 0.14, 11)}
    <rect x="0" y="${f(h * 0.8)}" width="${w}" height="${f(h * 0.2)}" fill="#0A1311"/>
    <ellipse cx="${w / 2}" cy="${f(h * 0.82)}" rx="${f(w * 0.36)}" ry="${f(h * 0.06)}" fill="${C.saffron}" opacity="0.18"/>
    ${glow(w / 2, h * 0.52, h * 0.48, "glowWarm", 0.55)}
    ${motif(motifName, w / 2, h * 0.54, h * 0.56)}
  `);
}

/** Gallery variants: close-up, atmosphere, framed pattern. */
function galleryShot(key, motifName, tone, variant) {
  const r = rng(seedFrom(key));
  if (variant === 1) {
    const w = 1000, h = 1300;
    return svg(w, h, tone, `
      ${bokeh(r, w, h, 34, { minR: 20, maxR: 110 })}
      ${glow(w * 0.55, h * 0.55, w * 0.7, "glowWarm", 0.5)}
      ${motif(motifName, w * 0.5, h * 0.56, w * 0.74)}
      ${garland(-20, h * 0.05, w + 20, h * 0.08, h * 0.12, 26, 14)}`);
  }
  if (variant === 2) {
    const w = 1200, h = 820;
    return svg(w, h, tone, `
      ${bokeh(r, w, h, 40, { minR: 10, maxR: 80 })}
      ${garland(-20, h * 0.02, w * 0.5, h * 0.04, h * 0.18, 22, 12)}
      ${garland(w * 0.5, h * 0.04, w + 20, h * 0.02, h * 0.18, 22, 12)}
      ${stringLights(-20, h * 0.3, w + 20, h * 0.32, h * 0.1, 18, 6)}
      <rect x="0" y="${f(h * 0.78)}" width="${w}" height="${f(h * 0.22)}" fill="#0A1311" opacity="0.8"/>
      ${Array.from({ length: 7 }, (_, i) => diya(w * (0.12 + i * 0.127), h * 0.84, 26)).join("")}
      ${motif(motifName, w * 0.5, h * 0.5, h * 0.36)}`);
  }
  const w = 1200, h = 820;
  return svg(w, h, tone, `
    ${jaali(w, h, 0.12)}
    ${glow(w / 2, h * 0.55, h * 0.6, "glowCoral", 0.6)}
    <path d="${arch(w * 0.3, h * 0.95, w * 0.4, h * 0.42)}" fill="${C.tealDeep}" stroke="${C.saffron}" stroke-width="5"/>
    <path d="${arch(w * 0.33, h * 0.92, w * 0.34, h * 0.45)}" fill="none" stroke="${C.saffron}" stroke-width="1.5" opacity="0.6"/>
    ${glow(w / 2, h * 0.62, h * 0.3, "glowWarm", 0.7)}
    ${motif(motifName, w / 2, h * 0.63, h * 0.4)}
    ${bokeh(r, w, h, 14, { minR: 8, maxR: 30 })}`);
}

/* ── scene registry ───────────────────────────────────────────────────────── */
const eventMotifs = {
  "event-installation": ["lamp", "warm"],
  "event-kbc": ["quiz", "teal"],
  "event-govind": ["flute", "dusk"],
  "event-ypl": ["cricket", "night"],
  "event-treasure-hunt": ["map", "warm"],
  "event-pool-party": ["pool", "teal"],
  "event-movie-show": ["film", "night"],
  "event-my-money": ["money", "teal"],
  "event-award-night": ["trophy", "rose"],
  "event-adab": ["writing", "night"],
  "event-my-idol": ["mic", "dusk"],
  "event-fashion-show": ["runway", "rose"],
  "event-new-year": ["fireworks", "night"],
  "event-my-career": ["career", "teal"],
  "event-overseas-trip": ["travel", "dusk"],
};
const altTone = { warm: "dusk", dusk: "rose", teal: "night", night: "teal", rose: "warm" };

const scenes = {
  hero: () => {
    const w = 2400, h = 1400, r = rng(seedFrom("hero"));
    return svg(w, h, "dusk", `
      ${glow(w * 0.5, h * 0.78, h * 0.7, "glowCoral", 0.7)}
      ${bokeh(r, w, h, 40, { yMax: 0.6, minR: 12, maxR: 70 })}
      ${palace(r, w, h, h * 0.86)}
      ${stringLights(-40, h * 0.12, w * 0.5, h * 0.06, h * 0.16, 16, 9)}
      ${stringLights(w * 0.5, h * 0.06, w + 40, h * 0.14, h * 0.16, 16, 9)}
      ${Array.from({ length: 13 }, (_, i) => diya(w * (0.08 + i * 0.07), h * 0.95, 22)).join("")}`);
  },
  "about-story": () => {
    const w = 1200, h = 1500, r = rng(seedFrom("about-story"));
    return svg(w, h, "warm", `
      ${glow(w / 2, h * 0.45, w * 0.8, "glowWarm", 0.45)}
      ${bokeh(r, w, h, 30, { yMax: 0.6 })}
      ${banyan(r, w / 2, h * 0.88, w * 0.62)}
      <rect x="0" y="${f(h * 0.88)}" width="${w}" height="${f(h * 0.12)}" fill="#0E1512"/>
      ${Array.from({ length: 6 }, (_, i) => diya(w * (0.15 + i * 0.14), h * 0.93, 22)).join("")}`);
  },
  "about-band": () => {
    const w = 2400, h = 1000, r = rng(seedFrom("about-band"));
    return svg(w, h, "warm", `
      ${bokeh(r, w, h, 70, { minR: 14, maxR: 90 })}
      ${[0, 1, 2, 3].map((i) => stringLights(-40 + i * 620, h * (0.1 + (i % 2) * 0.08), 640 + i * 620, h * (0.14 - (i % 2) * 0.04), h * 0.2, 12, 8)).join("")}
      ${garland(-30, h * 0.02, w * 0.5, 0, h * 0.22, 40, 15)}${garland(w * 0.5, 0, w + 30, h * 0.02, h * 0.22, 40, 15)}
      ${arcade(r, w, h * 0.55, h, 12, C.dark, 0.75)}`);
  },
  "page-hero": () => {
    const w = 2400, h = 1000, r = rng(seedFrom("page-hero"));
    let corridor = "";
    for (let i = 0; i < 6; i++) {
      const s = 1 - i * 0.14;
      const aw = w * 0.36 * s;
      corridor += `<path d="${arch(w / 2 - aw / 2, h * (0.5 + 0.5 * s), aw, h * (0.5 - 0.22 * s))}" fill="none" stroke="${C.saffron}" stroke-width="${f(6 * s)}" opacity="${f(0.25 + 0.12 * i)}"/>`;
    }
    return svg(w, h, "teal", `${jaali(w, h, 0.06)}${glow(w / 2, h * 0.6, h * 0.6, "glowWarm", 0.5)}${corridor}${bokeh(r, w, h, 30, { maxR: 60 })}`);
  },
  "join-hero": () => {
    const w = 2400, h = 1000, r = rng(seedFrom("join-hero"));
    return svg(w, h, "warm", `
      ${arcade(r, w, h * 0.2, h * 0.92, 9, "#0C1715", 0.9)}
      <path d="${arch(w * 0.4, h * 0.92, w * 0.2, h * 0.42)}" fill="#F4C26B" opacity="0.85"/>
      ${glow(w / 2, h * 0.7, h * 0.6, "glowWarm", 0.8)}
      <path d="M${w * 0.4} ${h * 0.92} L${w * 0.6} ${h * 0.92} L${w * 0.8} ${h} L${w * 0.2} ${h} Z" fill="#F4C26B" opacity="0.25"/>
      ${garland(w * 0.38, h * 0.3, w * 0.62, h * 0.3, h * 0.06, 16, 12)}
      ${Array.from({ length: 4 }, (_, i) => diya(w * (0.3 - i * 0.06), h * 0.97, 20) + diya(w * (0.7 + i * 0.06), h * 0.97, 20)).join("")}
      ${bokeh(r, w, h, 24, { yMax: 0.4 })}`);
  },
  "matrimony-hero": () => {
    const w = 2400, h = 1000, r = rng(seedFrom("matrimony-hero"));
    let pillars = "";
    for (const x of [w * 0.3, w * 0.7]) pillars += `<rect x="${f(x - 16)}" y="${f(h * 0.28)}" width="32" height="${f(h * 0.62)}" fill="url(#gold)"/>`;
    return svg(w, h, "rose", `
      ${bokeh(r, w, h, 50, { minR: 12, maxR: 80 })}
      ${glow(w / 2, h * 0.6, h * 0.6, "glowWarm", 0.6)}
      <path d="M${w * 0.26} ${h * 0.3} Q${w / 2} ${h * 0.02} ${w * 0.74} ${h * 0.3} Z" fill="${C.coral}" opacity="0.85"/>
      ${pillars}
      ${garland(w * 0.3, h * 0.3, w * 0.7, h * 0.3, h * 0.14, 30, 14)}
      ${Array.from({ length: 9 }, (_, i) => `<line x1="${f(w * (0.32 + i * 0.045))}" y1="${f(h * 0.3)}" x2="${f(w * (0.32 + i * 0.045))}" y2="${f(h * (0.42 + (i % 2) * 0.06))}" stroke="${C.marigold}" stroke-width="10" stroke-dasharray="12 4"/>`).join("")}
      <rect x="0" y="${f(h * 0.9)}" width="${w}" height="${f(h * 0.1)}" fill="#0E1512"/>
      ${Array.from({ length: 5 }, (_, i) => diya(w * (0.38 + i * 0.06), h * 0.92, 24)).join("")}`);
  },
  "matrimony-family": () => {
    const w = 1200, h = 1500, r = rng(seedFrom("matrimony-family"));
    let rangoli = "";
    for (let ring = 0; ring < 4; ring++) {
      const rr = 80 + ring * 70;
      const n = 8 + ring * 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        rangoli += `<ellipse cx="${f(w / 2 + Math.cos(a) * rr)}" cy="${f(h * 0.78 + Math.sin(a) * rr * 0.4)}" rx="${18 - ring * 2}" ry="${8 - ring}" fill="${[C.coral, C.saffron, C.cream, C.tealLight][ring]}" transform="rotate(${f((a * 180) / Math.PI)} ${f(w / 2 + Math.cos(a) * rr)} ${f(h * 0.78 + Math.sin(a) * rr * 0.4)})" opacity="0.9"/>`;
      }
    }
    return svg(w, h, "warm", `
      ${bokeh(r, w, h, 30, { yMax: 0.6 })}
      ${Array.from({ length: 7 }, (_, i) => `<line x1="${f(w * (0.1 + i * 0.13))}" y1="0" x2="${f(w * (0.1 + i * 0.13))}" y2="${f(h * (0.3 + (i % 3) * 0.08))}" stroke="${i % 2 ? C.marigold : C.coral}" stroke-width="16" stroke-dasharray="18 5"/>`).join("")}
      ${rangoli}
      ${diya(w * 0.42, h * 0.78, 46)}${diya(w * 0.6, h * 0.78, 46)}`);
  },
  "welfare-hero": () => {
    const w = 2400, h = 1000, r = rng(seedFrom("welfare-hero"));
    // "One lamp lights another": a row of diyas, the lit ones lighting the next.
    let row = "";
    for (let i = 0; i < 11; i++) {
      const x = w * (0.08 + i * 0.084);
      const y = h * 0.8 - Math.sin((i / 10) * Math.PI) * h * 0.06;
      row += i < 8 ? diya(x, y, 34) : `<path d="M${f(x - 34)} ${f(y - 5)} Q${f(x)} ${f(y + 29)} ${f(x + 34)} ${f(y - 5)} Z" fill="${C.clay}" opacity="0.8"/>`;
    }
    return svg(w, h, "teal", `
      ${bokeh(r, w, h, 40, { yMax: 0.6 })}
      ${banyan(r, w * 0.5, h * 0.72, h * 0.55)}
      <rect x="0" y="${f(h * 0.78)}" width="${w}" height="${f(h * 0.22)}" fill="#0B1513"/>
      ${row}`);
  },
  "business-hero": () => {
    // A city skyline whose lit windows are joined into one network.
    const w = 2400, h = 1000, r = rng(seedFrom("business-hero"));
    let towers = "";
    const nodes = [];
    let x = 0;
    while (x < w) {
      const bw = 90 + r() * 150, bh = h * (0.25 + r() * 0.45);
      towers += `<rect x="${f(x)}" y="${f(h * 0.9 - bh)}" width="${f(bw)}" height="${f(bh)}" fill="#0C1916"/>`;
      for (let wy = h * 0.9 - bh + 30; wy < h * 0.86; wy += 34)
        for (let wx = x + 14; wx < x + bw - 18; wx += 26)
          if (r() > 0.72) towers += `<rect x="${f(wx)}" y="${f(wy)}" width="10" height="14" fill="#F2B85A" opacity="${f(0.4 + r() * 0.5)}"/>`;
      if (r() > 0.4) nodes.push([x + bw / 2, h * 0.9 - bh - 30 - r() * 60]);
      x += bw + 6;
    }
    let net = "";
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < Math.min(nodes.length, i + 3); j++)
        net += `<line x1="${f(nodes[i][0])}" y1="${f(nodes[i][1])}" x2="${f(nodes[j][0])}" y2="${f(nodes[j][1])}" stroke="${C.saffron}" stroke-width="2" opacity="0.5"/>`;
    for (const [nx, ny] of nodes)
      net += `<circle cx="${f(nx)}" cy="${f(ny)}" r="26" fill="url(#glowWarm)"/><circle cx="${f(nx)}" cy="${f(ny)}" r="7" fill="#FFE2A8"/>`;
    return svg(w, h, "dusk", `${glow(w / 2, h * 0.8, h * 0.7, "glowCoral", 0.6)}${bokeh(r, w, h, 30, { yMax: 0.5 })}${net}${towers}<rect x="0" y="${f(h * 0.9)}" width="${w}" height="${f(h * 0.1)}" fill="#0A1412"/>`);
  },
  "careers-hero": () => {
    // Steps rising towards a lit arch: growth, one step at a time.
    const w = 2400, h = 1000, r = rng(seedFrom("careers-hero"));
    let steps = "";
    for (let i = 0; i < 9; i++) {
      const sw = w * 0.5 - i * w * 0.035, sy = h * 0.95 - i * h * 0.06;
      steps += `<rect x="${f(w / 2 - sw / 2)}" y="${f(sy)}" width="${f(sw)}" height="${f(h * 0.06 + 2)}" fill="${i % 2 ? "#1F4A45" : "#24534D"}"/><rect x="${f(w / 2 - sw / 2)}" y="${f(sy)}" width="${f(sw)}" height="3" fill="${C.saffron}" opacity="0.6"/>`;
    }
    return svg(w, h, "teal", `
      ${jaali(w, h, 0.05)}${bokeh(r, w, h, 30, { yMax: 0.5 })}
      <path d="${arch(w * 0.43, h * 0.42, w * 0.14, h * 0.2)}" fill="#F4C26B" opacity="0.9"/>
      ${glow(w / 2, h * 0.3, h * 0.45, "glowWarm", 0.9)}
      ${steps}
      ${motif("career", w * 0.2, h * 0.45, h * 0.42)}${motif("writing", w * 0.8, h * 0.5, h * 0.36)}`);
  },
  "event-management-hero": () => {
    // A stage under spotlights, dressed with garlands.
    const w = 2400, h = 1000, r = rng(seedFrom("event-management-hero"));
    let beams = "";
    for (const [x, a] of [[0.2, 18], [0.4, 6], [0.6, -6], [0.8, -18]])
      beams += `<path d="M${f(w * x - 20)} 0 L${f(w * x + 20)} 0 L${f(w * 0.5 + a * 14 + 200)} ${f(h * 0.82)} L${f(w * 0.5 + a * 14 - 200)} ${f(h * 0.82)} Z" fill="url(#beam)" opacity="0.7"/>`;
    return svg(w, h, "rose", `
      ${bokeh(r, w, h, 40)}
      ${beams}
      <path d="M0 0 H${w} V${f(h * 0.12)} Q${w * 0.75} ${f(h * 0.26)} ${w / 2} ${f(h * 0.14)} Q${w * 0.25} ${f(h * 0.26)} 0 ${f(h * 0.12)} Z" fill="#5A1F1C"/>
      ${garland(0, h * 0.12, w / 2, h * 0.14, h * 0.1, 30, 14)}${garland(w / 2, h * 0.14, w, h * 0.12, h * 0.1, 30, 14)}
      <rect x="${f(w * 0.12)}" y="${f(h * 0.8)}" width="${f(w * 0.76)}" height="${f(h * 0.06)}" fill="#2A1E1A"/>
      <rect x="${f(w * 0.12)}" y="${f(h * 0.8)}" width="${f(w * 0.76)}" height="4" fill="${C.saffron}" opacity="0.7"/>
      <rect x="0" y="${f(h * 0.86)}" width="${w}" height="${f(h * 0.14)}" fill="#0A1311"/>
      ${motif("lamp", w * 0.3, h * 0.62, h * 0.36)}${motif("mic", w * 0.5, h * 0.6, h * 0.4)}${motif("trophy", w * 0.7, h * 0.64, h * 0.3)}`);
  },
  "house-of-brands-hero": () => {
    // A "house" of arches, each lit and holding a brand emblem.
    const w = 2400, h = 1000, r = rng(seedFrom("house-of-brands-hero"));
    let bays = "";
    const n = 6, bw = w * 0.13, gap = w * 0.025, x0 = (w - n * bw - (n - 1) * gap) / 2;
    const gems = ["#E3A33B", "#D9503A", "#F6EFE3", "#3C7068", "#E3A33B", "#D9503A"];
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (bw + gap), cx = x + bw / 2, cy = h * 0.6;
      bays += `<path d="${arch(x, h * 0.86, bw, h * 0.42)}" fill="#14302B" stroke="${C.saffron}" stroke-width="3"/>`;
      bays += glow(cx, cy, bw * 0.6, "glowWarm", 0.6);
      bays += `<path d="M${f(cx)} ${f(cy - 46)} L${f(cx + 40)} ${f(cy - 10)} L${f(cx)} ${f(cy + 46)} L${f(cx - 40)} ${f(cy - 10)} Z" fill="${gems[i]}"/>`;
      bays += `<path d="M${f(cx - 40)} ${f(cy - 10)} L${f(cx + 40)} ${f(cy - 10)} M${f(cx)} ${f(cy - 46)} L${f(cx - 14)} ${f(cy - 10)} L${f(cx)} ${f(cy + 46)} L${f(cx + 14)} ${f(cy - 10)} Z" stroke="#0E1C19" stroke-width="2" fill="none" opacity="0.35"/>`;
    }
    return svg(w, h, "warm", `
      ${jaali(w, h, 0.06)}${bokeh(r, w, h, 26, { yMax: 0.4 })}
      <rect x="${f(x0 - 40)}" y="${f(h * 0.22)}" width="${f(n * bw + (n - 1) * gap + 80)}" height="${f(h * 0.68)}" fill="#0C1916" opacity="0.9"/>
      ${chhatri(w / 2, h * 0.22, w * 0.07, "#0C1916")}${chhatri(x0 + 20, h * 0.22, w * 0.045, "#0C1916")}${chhatri(w - x0 - 20, h * 0.22, w * 0.045, "#0C1916")}
      ${bays}
      <rect x="0" y="${f(h * 0.9)}" width="${w}" height="${f(h * 0.1)}" fill="#0A1311"/>`);
  },
  "chapters-hero": () => {
    // Two pavilions, two cities, joined by a string of lights.
    const w = 2400, h = 1000, r = rng(seedFrom("chapters-hero"));
    return svg(w, h, "dusk", `
      ${glow(w / 2, h * 0.75, h * 0.7, "glowCoral", 0.55)}${bokeh(r, w, h, 36, { yMax: 0.55 })}
      ${chhatri(w * 0.22, h * 0.78, w * 0.16, "#0C1916")}${chhatri(w * 0.78, h * 0.78, w * 0.16, "#0C1916")}
      ${glow(w * 0.22, h * 0.62, h * 0.25, "glowWarm", 0.9)}${glow(w * 0.78, h * 0.62, h * 0.25, "glowWarm", 0.9)}
      ${stringLights(w * 0.22, h * 0.36, w * 0.78, h * 0.36, h * 0.16, 22, 8)}
      ${diya(w * 0.22, h * 0.72, 30)}${diya(w * 0.78, h * 0.72, 30)}
      <rect x="0" y="${f(h * 0.88)}" width="${w}" height="${f(h * 0.12)}" fill="#0A1412"/>
      ${Array.from({ length: 9 }, (_, i) => diya(w * (0.3 + i * 0.05), h * 0.93, 18)).join("")}`);
  },
};

/* ── job list ─────────────────────────────────────────────────────────────── */
async function main() {
  const filters = process.argv.slice(2);
  // Cross-check event image keys against the data file so nothing is missed.
  const eventsSrc = await readFile(path.join(ROOT, "src", "data", "events.ts"), "utf8");
  const eventKeys = [...eventsSrc.matchAll(/image: "([^"]+)"/g)].map((m) => m[1]);
  const missing = eventKeys.filter((k) => !eventMotifs[k]);
  if (missing.length) throw new Error(`No motif for: ${missing.join(", ")}`);

  const jobs = Object.entries(scenes).map(([key, fn]) => [key, fn]);
  for (const key of eventKeys) {
    const [m, tone] = eventMotifs[key];
    jobs.push([key, () => eventCover(key, m, tone)]);
    jobs.push([`${key}-1`, () => galleryShot(`${key}-1`, m, altTone[tone], 1)]);
    jobs.push([`${key}-2`, () => galleryShot(`${key}-2`, m, tone, 2)]);
    jobs.push([`${key}-3`, () => galleryShot(`${key}-3`, m, altTone[altTone[tone]], 3)]);
  }

  await mkdir(OUT, { recursive: true });
  const todo = filters.length ? jobs.filter(([k]) => filters.some((x) => k.includes(x))) : jobs;
  for (const [key, fn] of todo) {
    const file = path.join(OUT, `${key}.jpg`);
    await sharp(Buffer.from(fn())).jpeg({ quality: 80, mozjpeg: true }).toFile(file);
    process.stdout.write(`✓ ${key}.jpg\n`);
  }
  console.log(`\n${todo.length} illustrations written to public/images/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
