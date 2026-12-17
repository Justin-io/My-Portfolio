/*
 * Pure code-drawn ASCII sea life.
 *
 * Nothing here loads an image. Every creature is an original, hand-tuned
 * anatomical field (body, fins, tails, tentacles, shells, spines, patterns)
 * evaluated in normalized coordinates, then sampled into a grid of plain
 * ASCII glyphs. `OceanBackdrop` only ever paints those glyphs.
 */
export const ASCII_COLS = 56;
export const ASCII_ROWS = 34;
export const ASCII_ASPECT = (ASCII_COLS * 4.1) / (ASCII_ROWS * 4.9);
export const ASCII_RAMP = ' .:;-~=+*#%@';

type F = (x: number, y: number) => number;
type Pt = [number, number];
const XM = 0.69;
const YM = 0.5;
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/* ---------- field primitives (all coordinates are physical, y grows down) ---------- */

function E(cx: number, cy: number, rx: number, ry: number, p = 2): F {
  return (x, y) => {
    const a = Math.abs((x - cx) / rx);
    const b = Math.abs((y - cy) / ry);
    const q =
      p === 2
        ? Math.hypot(a, b)
        : Math.pow(Math.pow(a, p) + Math.pow(b, p), 1 / p);
    return clamp01((1 - q) * 8 + 0.35);
  };
}

/** Tapered capsule from a to b. */
function S(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  ra: number,
  rb = ra,
): F {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy || 1e-9;
  return (x, y) => {
    let t = ((x - ax) * dx + (y - ay) * dy) / l2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const r = ra + (rb - ra) * t;
    const d = Math.hypot(x - ax - dx * t, y - ay - dy * t) - r;
    return clamp01(0.5 - d / 0.05);
  };
}

/** Curved limb: polyline of capsule segments with interpolated radii. */
function P(nodes: [number, number, number][]): F {
  return (x, y) => {
    let best = 0;
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const v = S(a[0], a[1], b[0], b[1], a[2], b[2])(x, y);
      if (v > best) best = v;
    }
    return best;
  };
}

function Tri(a: Pt, b: Pt, c: Pt): F {
  const area2 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const abs = Math.abs(area2) || 1e-6;
  const la = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1e-6;
  const lb = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1e-6;
  const lc = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1e-6;
  return (x, y) => {
    const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area2;
    const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area2;
    const w3 = 1 - w1 - w2;
    const d = Math.min((w1 * abs) / la, (w2 * abs) / lb, (w3 * abs) / lc);
    return clamp01(0.5 + d / 0.055);
  };
}

/** Quadratic bezier curve rendered as a tapered polyline. */
function Q(
  ax: number,
  ay: number,
  qx: number,
  qy: number,
  bx: number,
  by: number,
  ra: number,
  rb: number,
  steps = 7,
): F {
  const nodes: [number, number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const m = 1 - t;
    nodes.push([
      m * m * ax + 2 * m * t * qx + t * t * bx,
      m * m * ay + 2 * m * t * qy + t * t * by,
      ra + (rb - ra) * t,
    ]);
  }
  return P(nodes);
}

const sc =
  (f: F, k: number): F =>
  (x, y) =>
    f(x, y) * k;
const max =
  (...fs: F[]): F =>
  (x, y) => {
    let m = 0;
    for (let i = 0; i < fs.length; i++) {
      const v = fs[i](x, y);
      if (v > m) m = v;
    }
    return m;
  };
const add =
  (...fs: F[]): F =>
  (x, y) => {
    let s = 0;
    for (let i = 0; i < fs.length; i++) s += fs[i](x, y);
    return s > 1 ? 1 : s;
  };
const sub =
  (base: F, ...masks: F[]): F =>
  (x, y) => {
    let v = base(x, y);
    for (let i = 0; i < masks.length; i++) v *= 1 - clamp01(masks[i](x, y));
    return v;
  };
/** Piecewise flat field for global modulation. */
const flat =
  (v: number): F =>
  () =>
    v;

/* ---------- shared teleost fish anatomy ---------- */

type TailType =
  'fork' | 'fan' | 'crescent' | 'round' | 'point' | 'veil' | 'shark' | 'paddle';
interface TailSpec {
  type: TailType;
  len: number;
  spread: number;
  dy?: number;
  web?: number;
  rays?: number;
}
interface PatternSpec {
  n: number;
  strength: number;
  dir?: 'v' | 'h' | 'd' | 'e';
  width?: number;
  phase?: number;
  curve?: number;
}
interface SpotSpec {
  cols: number;
  rows: number;
  size: number;
  strength: number;
  mode?: 'light' | 'dark';
  stagger?: boolean;
}
interface FishCfg {
  cx?: number;
  cy?: number;
  rx: number;
  ry: number;
  p?: number;
  tone?: number;
  finTone?: number;
  snout?: [len: number, dy?: number, thick?: number];
  tail?: TailSpec;
  stripes?: PatternSpec;
  spots?: SpotSpec;
  gill?: [offset: number, strength?: number];
  eye?: [dx: number, dy: number, r: number];
  jaw?: number;
  parts?: F[];
  back?: [dx: number, dy: number, rx: number, ry: number];
  post?: (x: number, y: number, v: number) => number;
}

function makeTail(bx: number, by: number, ped: number, t: TailSpec): F {
  const { len, spread } = t;
  const web = t.web ?? 0.48;
  switch (t.type) {
    case 'fork':
      return max(
        S(bx, by - spread * 0.1, bx - len, by - spread, ped * 0.95, 0.012),
        S(bx, by + spread * 0.1, bx - len, by + spread, ped * 0.95, 0.012),
        sc(S(bx, by, bx - len * 0.46, by, ped * 0.82, 0.035), 0.72),
      );
    case 'crescent':
      return max(
        S(bx, by, bx - len * 0.72, by - spread, ped * 0.95, 0.009),
        S(bx, by, bx - len * 0.72, by + spread, ped * 0.95, 0.009),
        sc(
          Tri(
            [bx, by - spread * 0.52],
            [bx, by + spread * 0.52],
            [bx - len * 0.3, by],
          ),
          web + 0.1,
        ),
      );
    case 'fan': {
      const rayFs: F[] = [];
      const n = t.rays ?? 5;
      for (let i = 0; i < n; i++) {
        const a = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        const e = a * Math.PI * 0.46;
        rayFs.push(
          sc(
            S(
              bx,
              by,
              bx - Math.cos(e) * len,
              by + Math.sin(e) * spread * 1.14,
              ped * 0.72,
              0.011,
            ),
            0.88,
          ),
        );
      }
      return max(
        sc(E(bx - len * 0.3, by, len * 0.42, spread * 0.74, 1.6), web),
        ...rayFs,
      );
    }
    case 'veil':
      return max(
        P([
          [bx, by, ped * 0.9],
          [bx - len * 0.34, by - spread * 0.44, ped * 0.78],
          [bx - len * 0.72, by - spread * 0.84, ped * 0.56],
          [bx - len, by - spread * 1.28, 0.01],
        ]),
        P([
          [bx, by, ped * 0.9],
          [bx - len * 0.34, by + spread * 0.44, ped * 0.78],
          [bx - len * 0.72, by + spread * 0.84, ped * 0.56],
          [bx - len, by + spread * 1.28, 0.01],
        ]),
        sc(
          P([
            [bx, by, ped * 0.7],
            [bx - len * 0.48, by - spread * 0.08, ped * 0.5],
            [bx - len * 0.9, by + spread * 0.2, 0.012],
          ]),
          0.85,
        ),
        sc(E(bx - len * 0.34, by, len * 0.38, spread * 0.66, 1.7), web * 0.72),
      );
    case 'shark':
      return max(
        S(bx, by, bx - len, by - spread, ped, 0.01),
        S(bx, by + 0.01, bx - len * 0.5, by + spread * 0.62, ped * 0.9, 0.012),
        sc(E(bx - len * 0.2, by, len * 0.22, spread * 0.4, 1.6), 0.68),
      );
    case 'round':
      return max(
        sc(E(bx - len * 0.36, by, len * 0.46, spread, 2), 0.86),
        sc(S(bx, by, bx - len * 0.55, by, ped * 0.8, 0.03), 0.6),
      );
    case 'paddle':
      return max(
        E(bx - len * 0.36, by, len * 0.48, spread, 2),
        sc(
          Tri(
            [bx, by - spread * 0.6],
            [bx, by + spread * 0.6],
            [bx - len * 0.4, by],
          ),
          web + 0.15,
        ),
      );
    case 'point':
    default:
      return S(bx, by, bx - len, by + (t.dy ?? 0), ped, 0.012);
  }
}

function patternAt(pat: PatternSpec, nx: number, ny: number): number {
  const w = pat.width ?? 0.24;
  const ph = pat.phase ?? 0;
  let f: number;
  switch (pat.dir ?? 'v') {
    case 'h':
      f = ny * pat.n * 0.5 + ph;
      break;
    case 'd':
      f = (nx * 0.8 + ny) * pat.n * 0.38 + ph;
      break;
    case 'e':
      f = (nx * 0.8 - ny) * pat.n * 0.38 + ph;
      break;
    default:
      f = nx * pat.n * 0.5 + Math.abs(ny) * (pat.curve ?? 0.55) + ph;
  }
  return Math.abs(f - Math.round(f)) < w ? 1 : 0;
}

function spotAt(
  sp: SpotSpec,
  nx: number,
  ny: number,
  rx: number,
  ry: number,
): number {
  const gx = (nx * 0.5 + 0.5) * sp.cols;
  const gy = (ny * 0.5 + 0.5) * sp.rows;
  const row = Math.floor(gy);
  const off = sp.stagger === false ? 0 : (row & 1) * 0.5;
  const fx = gx + off;
  const dx = ((fx - Math.floor(fx) - 0.5) / sp.cols) * 2 * rx;
  const dy = ((gy - row - 0.5) / sp.rows) * 2 * ry;
  return clamp01((sp.size - Math.hypot(dx, dy)) / 0.024 + 0.35);
}

function fish(o: FishCfg): F {
  const cx = o.cx ?? 0;
  const cy = o.cy ?? 0;
  const rx = o.rx;
  const ry = o.ry;
  const tone = o.tone ?? 1;
  const finTone = o.finTone ?? 0.76;
  const body = E(cx, cy, rx, ry, o.p ?? 2);
  const back = o.back
    ? E(cx + o.back[0], cy + o.back[1], o.back[2], o.back[3], 2)
    : null;
  const snout = o.snout
    ? S(
        cx + rx * 0.6,
        cy + (o.snout[1] ?? 0),
        cx + rx * 0.6 + o.snout[0],
        cy + (o.snout[1] ?? 0) * 1.35,
        (o.snout[2] ?? 0.38) * ry,
        0.011,
      )
    : null;
  const tail = o.tail
    ? makeTail(
        cx - rx * 0.86,
        cy + (o.tail.dy ?? 0),
        Math.max(0.042, ry * 0.22),
        o.tail,
      )
    : null;
  const parts = o.parts ?? [];
  const eye = o.eye ?? [
    rx * 0.56,
    -ry * 0.24,
    Math.max(0.016, Math.min(0.03, ry * 0.2)),
  ];
  const eyeF = E(cx + eye[0], cy + eye[1], eye[2], eye[2]);
  const jaw = o.jaw ?? 0.45;
  const mouthF = S(
    cx + rx * 0.64,
    cy + ry * 0.26,
    cx + rx * 1.02,
    cy + ry * 0.36,
    0.004,
    0.016 * jaw,
  );
  const gx = o.gill ? cx + rx * o.gill[0] : 0;
  const gs = o.gill ? (o.gill[1] ?? 0.55) : 0;

  return (x, y) => {
    let bodyCov = body(x, y);
    if (back) {
      const b2 = back(x, y);
      if (b2 > bodyCov) bodyCov = b2;
    }
    if (snout) {
      const s2 = snout(x, y);
      if (s2 > bodyCov) bodyCov = s2;
    }
    let bodyVal = 0;
    if (bodyCov > 0) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const nY = clamp01((y - (cy - ry)) / (2 * ry));
      let shade = 1.02 - 0.66 * nY;
      if (o.stripes && Math.abs(nx) <= 1.04 && Math.abs(ny) <= 1.04) {
        shade *= 1 - o.stripes.strength * patternAt(o.stripes, nx, ny);
      }
      if (o.spots && Math.abs(nx) <= 1.04 && Math.abs(ny) <= 1.04) {
        const s = spotAt(o.spots, nx, ny, rx, ry);
        shade *=
          o.spots.mode === 'light'
            ? 1 - o.spots.strength * (1 - s)
            : 1 - o.spots.strength * s;
      }
      let v = bodyCov * clamp01(shade) * tone;
      if (gs > 0 && Math.abs(ny) < 0.6) {
        const arc = gx + Math.abs(ny) * rx * 0.12;
        const line = clamp01(1 - Math.abs(x - arc) / 0.013);
        v *= 1 - gs * line;
      }
      bodyVal = v;
    }
    if (bodyVal > 0) {
      bodyVal *= 1 - 0.94 * eyeF(x, y);
      if (jaw > 0) bodyVal *= 1 - 0.8 * mouthF(x, y);
    }
    let extraVal = 0;
    for (let i = 0; i < parts.length; i++) {
      const pv = parts[i](x, y);
      if (pv > extraVal) extraVal = pv;
    }
    extraVal *= finTone;
    let tailVal = 0;
    if (tail) tailVal = tail(x, y) * finTone;
    let v = bodyVal;
    if (extraVal > v) v = extraVal;
    if (tailVal > v) v = tailVal;
    if (o.post) v = o.post(x, y, v);
    return clamp01(v);
  };
}

/* ================= 0-15 · reef & tropical fish ================= */

const A0: F = fish({
  cx: 0.08,
  cy: 0.02,
  rx: 0.3,
  ry: 0.19,
  stripes: { n: 7, strength: 0.72, width: 0.28 },
  tail: { type: 'fan', len: 0.24, spread: 0.2, rays: 5 },
  gill: [0.3, 0.5],
  parts: [
    S(0.27, -0.125, 0.34, -0.4, 0.024, 0.006),
    S(0.2, -0.14, 0.22, -0.45, 0.024, 0.006),
    S(0.11, -0.155, 0.08, -0.47, 0.024, 0.006),
    S(0.02, -0.16, -0.06, -0.46, 0.024, 0.006),
    S(-0.07, -0.15, -0.19, -0.42, 0.024, 0.006),
    S(-0.15, -0.13, -0.32, -0.35, 0.022, 0.006),
    S(0.08, 0.1, -0.16, 0.38, 0.03, 0.008),
    S(0.06, 0.1, -0.3, 0.32, 0.03, 0.008),
    S(0.04, 0.1, -0.36, 0.22, 0.028, 0.008),
    S(0.04, 0.12, -0.1, 0.44, 0.026, 0.008),
    S(-0.08, 0.19, -0.2, 0.38, 0.022, 0.006),
    S(-0.15, 0.17, -0.3, 0.32, 0.02, 0.006),
  ],
});

const A1: F = fish({
  cx: 0,
  cy: 0.02,
  rx: 0.53,
  ry: 0.085,
  p: 2.1,
  stripes: { n: 22, strength: 0.22, width: 0.25 },
  tail: { type: 'fan', len: 0.16, spread: 0.11, rays: 4 },
  jaw: 0.7,
  eye: [0.36, -0.025, 0.02],
  parts: [
    P([
      [0.49, 0.07, 0.014],
      [0.58, 0.13, 0.011],
      [0.64, 0.24, 0.006],
    ]),
    P([
      [0.47, 0.085, 0.013],
      [0.56, 0.17, 0.01],
      [0.58, 0.29, 0.006],
    ]),
    Tri([0.2, -0.045], [-0.26, -0.055], [-0.36, -0.13]),
    Tri([0.1, 0.09], [-0.26, 0.075], [-0.36, 0.19]),
    Tri([0.32, 0.06], [0.2, 0.08], [0.22, 0.17]),
  ],
});

const A2: F = fish({
  cx: 0.2,
  cy: 0,
  rx: 0.26,
  ry: 0.18,
  tone: 0.96,
  tail: { type: 'veil', len: 0.42, spread: 0.27, web: 0.42 },
  eye: [0.13, -0.05, 0.02],
  parts: [
    Q(0.17, -0.15, 0.02, -0.54, -0.26, -0.4, 0.05, 0.012),
    Q(0.11, -0.16, -0.06, -0.5, -0.34, -0.3, 0.038, 0.01),
    Q(0.36, 0.1, 0.26, 0.44, 0.0, 0.44, 0.028, 0.008),
    Q(0.28, 0.11, 0.12, 0.4, -0.14, 0.4, 0.03, 0.008),
    Q(0.24, 0.1, 0.02, 0.3, -0.24, 0.24, 0.03, 0.008),
  ],
});

const A3: F = fish({
  cx: 0.22,
  cy: 0,
  rx: 0.25,
  ry: 0.165,
  tail: { type: 'veil', len: 0.44, spread: 0.3, web: 0.46 },
  eye: [0.13, -0.045, 0.02],
  parts: [
    Q(0.2, -0.13, 0.02, -0.5, -0.3, -0.33, 0.052, 0.011),
    Q(0.12, -0.145, -0.08, -0.44, -0.36, -0.22, 0.04, 0.01),
    Q(0.06, -0.13, -0.16, -0.32, -0.38, -0.1, 0.036, 0.01),
    Q(0.18, 0.13, 0.02, 0.46, -0.34, 0.3, 0.048, 0.011),
    Q(0.08, 0.14, -0.12, 0.4, -0.38, 0.2, 0.04, 0.01),
    Q(0.02, 0.11, -0.18, 0.28, -0.36, 0.06, 0.034, 0.01),
    P([
      [0.32, 0.12, 0.02],
      [0.25, 0.3, 0.013],
      [0.1, 0.44, 0.006],
    ]),
    P([
      [0.28, 0.13, 0.018],
      [0.18, 0.27, 0.011],
      [0.04, 0.36, 0.006],
    ]),
  ],
});

const A4: F = fish({
  cx: 0.06,
  cy: 0.01,
  rx: 0.27,
  ry: 0.28,
  snout: [0.34, 0.02, 0.3],
  stripes: { n: 4, strength: 0.52, width: 0.26, curve: 0.15 },
  tail: { type: 'fan', len: 0.17, spread: 0.17, rays: 5 },
  eye: [0.15, -0.08, 0.022],
  parts: [
    Tri([0.12, -0.22], [-0.13, -0.19], [-0.24, -0.37]),
    Tri([0.1, 0.24], [-0.12, 0.2], [-0.22, 0.36]),
    Tri([0.2, 0.08], [0.12, 0.13], [0.08, 0.05]),
  ],
});

const A5: F = fish({
  cx: 0.05,
  cy: 0,
  rx: 0.3,
  ry: 0.29,
  p: 2.1,
  stripes: { n: 5, strength: 0.58, width: 0.24, curve: 0.25, phase: 0.15 },
  tail: { type: 'fan', len: 0.17, spread: 0.15, rays: 4 },
  eye: [0.17, -0.08, 0.022],
  parts: [
    Q(0.24, -0.2, -0.06, -0.58, -0.44, -0.34, 0.05, 0.012),
    Q(0.16, -0.24, -0.12, -0.52, -0.46, -0.24, 0.04, 0.01),
    Q(0.2, 0.22, -0.06, 0.54, -0.4, 0.33, 0.046, 0.012),
    Q(0.13, 0.25, -0.12, 0.48, -0.42, 0.23, 0.038, 0.01),
    Tri([0.26, 0.1], [0.16, 0.14], [0.12, 0.03]),
  ],
});

const A6: F = fish({
  cx: 0.05,
  cy: 0.02,
  rx: 0.35,
  ry: 0.2,
  stripes: { n: 5, strength: 0.55, width: 0.22, curve: 0.7 },
  tail: { type: 'crescent', len: 0.23, spread: 0.18 },
  parts: [
    sc(Q(0.28, -0.1, 0.02, -0.36, -0.26, -0.15, 0.05, 0.02), 0.95),
    sc(Q(0.24, 0.14, 0.0, 0.36, -0.26, 0.17, 0.045, 0.02), 0.9),
    Tri([0.26, 0.08], [0.14, 0.12], [0.1, 0.03]),
  ],
});

const A7: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.36,
  ry: 0.2,
  p: 2.05,
  stripes: { n: 3, strength: 0.22, dir: 'h', width: 0.16 },
  tail: { type: 'fork', len: 0.21, spread: 0.15 },
  eye: [0.2, -0.05, 0.022],
  parts: [
    Tri([0.22, -0.16], [0.02, -0.195], [0.15, -0.33]),
    Tri([0.03, -0.195], [-0.2, -0.155], [-0.15, -0.29]),
    Tri([-0.01, 0.195], [-0.2, 0.15], [-0.15, 0.29]),
    Tri([0.24, 0.06], [0.13, 0.1], [0.1, 0.02]),
  ],
});

const A8: F = fish({
  cx: 0,
  cy: 0.01,
  rx: 0.32,
  ry: 0.21,
  p: 2.1,
  back: [0.13, -0.07, 0.2, 0.18],
  spots: { cols: 7, rows: 4, size: 0.02, strength: 0.36, mode: 'light' },
  tail: { type: 'fan', len: 0.17, spread: 0.15, rays: 4 },
  parts: [
    Q(0.24, -0.17, -0.1, -0.46, -0.34, -0.12, 0.05, 0.02),
    Q(0.2, 0.2, -0.06, 0.42, -0.32, 0.14, 0.042, 0.018),
    Tri([0.25, 0.07], [0.14, 0.12], [0.1, 0.02]),
  ],
});

const A9: F = fish({
  cx: 0,
  cy: 0.06,
  rx: 0.35,
  ry: 0.105,
  p: 2.3,
  spots: { cols: 8, rows: 3, size: 0.022, strength: 0.5, mode: 'dark' },
  tail: { type: 'fan', len: 0.15, spread: 0.1, rays: 4 },
  eye: [0.24, -0.04, 0.02],
  parts: [
    Tri([0.25, 0.0], [0.06, -0.035], [0.12, -0.15]),
    Tri([0.06, -0.03], [-0.18, 0.01], [-0.12, -0.09]),
    Tri([-0.02, 0.155], [-0.2, 0.13], [-0.14, 0.21]),
    Tri([0.26, 0.11], [0.14, 0.15], [0.1, 0.07]),
  ],
});

const A10: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.4,
  ry: 0.095,
  p: 2.2,
  stripes: { n: 3, dir: 'h', strength: 0.34, width: 0.14 },
  tail: { type: 'fork', len: 0.18, spread: 0.115 },
  eye: [0.23, -0.025, 0.02],
  parts: [
    Tri([0.08, -0.075], [-0.1, -0.08], [-0.06, -0.17]),
    Tri([0.02, 0.085], [-0.14, 0.075], [-0.1, 0.165]),
    Tri([0.26, 0.03], [0.17, 0.05], [0.15, 0.0]),
  ],
});

const A11: F = fish({
  cx: 0,
  cy: 0.02,
  rx: 0.37,
  ry: 0.21,
  p: 2.15,
  spots: { cols: 6, rows: 4, size: 0.03, strength: 0.5, mode: 'dark' },
  tail: { type: 'round', len: 0.19, spread: 0.17 },
  jaw: 0.85,
  gill: [0.24, 0.5],
  parts: [
    Tri([0.24, -0.15], [0.06, -0.19], [0.15, -0.29]),
    Tri([0.05, -0.19], [-0.16, -0.155], [-0.1, -0.27]),
    Tri([-0.02, 0.2], [-0.2, 0.16], [-0.14, 0.3]),
    Tri([0.24, 0.08], [0.14, 0.14], [0.1, 0.04]),
    Q(-0.14, 0.2, -0.28, 0.28, -0.3, 0.13, 0.04, 0.018),
  ],
});

const A12: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.37,
  ry: 0.17,
  p: 2.05,
  stripes: { n: 16, strength: 0.2, width: 0.24 },
  tail: { type: 'fork', len: 0.21, spread: 0.15 },
  eye: [0.2, -0.045, 0.022],
  parts: [
    Tri([0.1, -0.145], [-0.12, -0.13], [-0.06, -0.29]),
    Tri([0.0, 0.155], [-0.17, 0.13], [-0.11, 0.26]),
    Tri([0.24, 0.06], [0.13, 0.1], [0.1, 0.02]),
  ],
});

const A13: F = fish({
  cx: 0.07,
  cy: 0,
  rx: 0.26,
  ry: 0.275,
  snout: [0.16, 0.02, 0.3],
  stripes: { n: 4, strength: 0.48, width: 0.25, curve: 0.15 },
  tail: { type: 'fan', len: 0.15, spread: 0.145, rays: 5 },
  eye: [0.15, -0.075, 0.022],
  parts: [
    Tri([0.1, -0.22], [-0.12, -0.19], [-0.24, -0.38]),
    Tri([0.08, 0.23], [-0.11, 0.2], [-0.21, 0.36]),
    Tri([0.18, 0.08], [0.11, 0.12], [0.08, 0.04]),
  ],
  post: (x, y, v) => {
    const d = Math.hypot(x + 0.16, y + 0.25);
    return d < 0.06 ? v * (0.25 + 0.75 * clamp01((d - 0.035) / 0.025)) : v;
  },
});

const A14: F = fish({
  cx: 0,
  cy: 0.01,
  rx: 0.36,
  ry: 0.155,
  p: 2.1,
  stripes: { n: 6, strength: 0.34, width: 0.18, curve: 0.9 },
  tail: { type: 'fork', len: 0.19, spread: 0.13 },
  eye: [0.2, -0.04, 0.022],
  parts: [
    Tri([0.22, -0.125], [0.03, -0.145], [0.14, -0.28]),
    Tri([0.03, -0.15], [-0.16, -0.115], [-0.1, -0.24]),
    Tri([-0.01, 0.16], [-0.18, 0.12], [-0.12, 0.26]),
    Tri([0.23, 0.05], [0.13, 0.09], [0.1, 0.02]),
  ],
});

const A15: F = fish({
  cx: 0,
  cy: 0.01,
  rx: 0.4,
  ry: 0.125,
  p: 2.1,
  stripes: { n: 5, dir: 'e', strength: 0.36, width: 0.2 },
  tail: { type: 'fan', len: 0.16, spread: 0.13, rays: 5 },
  eye: [0.25, -0.03, 0.02],
  parts: [
    sc(Q(0.26, -0.075, -0.02, -0.3, -0.34, -0.06, 0.045, 0.02), 0.92),
    sc(Tri([0.0, 0.11], [-0.24, 0.085], [-0.2, 0.2]), 0.9),
    Tri([0.27, 0.05], [0.16, 0.08], [0.14, 0.02]),
  ],
});

/* ================= 16-30 · sharks & open-water fish ================= */

const A16: F = fish({
  cx: 0.04,
  cy: 0,
  rx: 0.45,
  ry: 0.145,
  p: 1.9,
  snout: [0.14, 0.005, 0.36],
  tail: { type: 'shark', len: 0.25, spread: 0.26, web: 0.5 },
  gill: [0.26, 0.6],
  eye: [0.36, -0.032, 0.018],
  jaw: 0.75,
  parts: [
    Tri([0.06, -0.125], [-0.14, -0.1], [-0.1, -0.3]),
    Tri([0.22, 0.115], [0.06, 0.115], [0.1, 0.25]),
    Tri([0.3, 0.075], [0.18, 0.1], [0.19, 0.2]),
    Tri([-0.1, 0.11], [-0.22, 0.08], [-0.2, 0.2]),
  ],
});

const A17: F = fish({
  cx: 0.03,
  cy: 0,
  rx: 0.45,
  ry: 0.15,
  p: 2.4,
  spots: { cols: 9, rows: 5, size: 0.017, strength: 0.52, mode: 'light' },
  stripes: { n: 3, dir: 'h', strength: 0.2, width: 0.12 },
  tail: { type: 'crescent', len: 0.24, spread: 0.25 },
  gill: [0.3, 0.5],
  eye: [0.37, -0.03, 0.016],
  jaw: 0.8,
  parts: [
    Tri([0.04, -0.13], [-0.12, -0.11], [-0.08, -0.25]),
    Tri([0.26, 0.1], [0.08, 0.11], [0.12, 0.27]),
    Tri([-0.12, 0.1], [-0.24, 0.07], [-0.22, 0.2]),
    Tri([0.3, 0.09], [0.2, 0.11], [0.2, 0.19]),
  ],
});

const A18: F = fish({
  cx: 0.03,
  cy: 0.02,
  rx: 0.45,
  ry: 0.16,
  p: 2.1,
  stripes: { n: 8, strength: 0.55, width: 0.16, curve: 0.35 },
  tail: { type: 'shark', len: 0.27, spread: 0.26 },
  gill: [0.25, 0.6],
  eye: [0.34, -0.035, 0.018],
  parts: [
    Tri([0.06, -0.13], [-0.14, -0.1], [-0.1, -0.29]),
    Tri([0.22, 0.13], [0.06, 0.13], [0.1, 0.27]),
    Tri([0.3, 0.08], [0.18, 0.11], [0.19, 0.21]),
    Tri([-0.1, 0.12], [-0.22, 0.09], [-0.2, 0.21]),
  ],
});

const A19: F = fish({
  cx: 0.04,
  cy: 0,
  rx: 0.43,
  ry: 0.15,
  p: 1.85,
  stripes: { n: 16, strength: 0.18, width: 0.22 },
  tail: { type: 'crescent', len: 0.25, spread: 0.27 },
  eye: [0.3, -0.035, 0.02],
  jaw: 0.6,
  parts: [
    Tri([0.1, -0.13], [-0.08, -0.11], [-0.02, -0.25]),
    Tri([-0.1, -0.09], [-0.3, -0.03], [-0.28, -0.13]),
    Tri([-0.34, -0.02], [-0.4, -0.01], [-0.37, -0.06]),
    Tri([0.0, 0.13], [-0.15, 0.08], [-0.12, 0.17]),
    Tri([-0.26, 0.045], [-0.38, 0.02], [-0.36, 0.09]),
    Tri([0.26, 0.09], [0.1, 0.12], [0.08, 0.22]),
    Tri([0.32, 0.06], [0.22, 0.09], [0.2, 0.15]),
  ],
});

const A20: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.52,
  ry: 0.085,
  p: 1.9,
  stripes: { n: 12, strength: 0.3, width: 0.18, curve: 0.9 },
  tail: { type: 'fork', len: 0.2, spread: 0.14 },
  jaw: 0.9,
  eye: [0.35, -0.03, 0.018],
  parts: [
    Tri([0.22, -0.06], [0.1, -0.07], [0.14, -0.16]),
    Tri([-0.18, -0.065], [-0.32, -0.05], [-0.27, -0.14]),
    Tri([0.14, 0.06], [0.02, 0.07], [0.06, 0.14]),
    Tri([-0.16, 0.06], [-0.3, 0.04], [-0.25, 0.13]),
    Tri([0.26, 0.05], [0.18, 0.07], [0.17, 0.02]),
  ],
});

const A21: F = fish({
  cx: 0.04,
  cy: 0.03,
  rx: 0.42,
  ry: 0.115,
  snout: [0.26, -0.01, 0.2],
  stripes: { n: 12, strength: 0.26, width: 0.2, curve: 0.5 },
  tail: { type: 'crescent', len: 0.24, spread: 0.22 },
  eye: [0.28, -0.03, 0.02],
  parts: [
    sc(E(-0.02, -0.25, 0.26, 0.21, 1.7), 0.55),
    Q(0.22, -0.09, 0.08, -0.5, -0.2, -0.42, 0.024, 0.01),
    S(0.16, -0.1, 0.2, -0.44, 0.022, 0.008),
    S(0.08, -0.1, 0.02, -0.46, 0.022, 0.008),
    S(0.0, -0.1, -0.12, -0.45, 0.022, 0.008),
    S(-0.08, -0.09, -0.24, -0.39, 0.022, 0.008),
    Tri([0.24, 0.08], [0.1, 0.1], [0.1, 0.19]),
    sc(Tri([0.14, 0.13], [-0.04, 0.1], [-0.02, 0.19]), 0.9),
    sc(Tri([-0.16, 0.08], [-0.28, 0.04], [-0.26, 0.15]), 0.9),
  ],
});

const A22: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.36,
  ry: 0.16,
  p: 1.9,
  back: [0.14, -0.05, 0.18, 0.14],
  stripes: { n: 3, dir: 'h', strength: 0.24, width: 0.14 },
  tail: { type: 'fork', len: 0.21, spread: 0.16 },
  eye: [0.2, -0.045, 0.024],
  parts: [
    Tri([0.15, -0.15], [-0.08, -0.13], [0.0, -0.27]),
    Tri([-0.06, -0.135], [-0.22, -0.1], [-0.17, -0.22]),
    Tri([-0.02, 0.14], [-0.2, 0.11], [-0.14, 0.23]),
    Tri([0.26, 0.07], [0.14, 0.11], [0.1, 0.03]),
  ],
});

const A23: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.43,
  ry: 0.15,
  p: 1.9,
  back: [0.2, -0.07, 0.16, 0.16],
  spots: { cols: 8, rows: 3, size: 0.018, strength: 0.4, mode: 'light' },
  tail: { type: 'fork', len: 0.22, spread: 0.17 },
  eye: [0.27, -0.04, 0.022],
  parts: [
    Q(0.34, -0.08, 0.0, -0.36, -0.38, -0.06, 0.03, 0.012),
    Q(0.24, 0.13, -0.02, 0.38, -0.36, 0.1, 0.03, 0.012),
    Tri([0.28, 0.08], [0.17, 0.1], [0.15, 0.03]),
  ],
});

const A24: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.42,
  ry: 0.13,
  p: 2.05,
  spots: { cols: 7, rows: 3, size: 0.016, strength: 0.42, mode: 'dark' },
  stripes: { n: 3, dir: 'h', strength: 0.2, width: 0.12 },
  tail: { type: 'fork', len: 0.2, spread: 0.14 },
  jaw: 0.7,
  parts: [
    Tri([0.08, -0.11], [-0.08, -0.1], [-0.04, -0.21]),
    Tri([-0.24, -0.07], [-0.33, -0.04], [-0.3, -0.11]),
    Tri([0.0, 0.12], [-0.16, 0.09], [-0.12, 0.2]),
    Tri([0.27, 0.055], [0.15, 0.085], [0.13, 0.02]),
  ],
});

const A25: F = fish({
  cx: 0,
  cy: 0.01,
  rx: 0.39,
  ry: 0.135,
  p: 2.05,
  spots: { cols: 8, rows: 4, size: 0.019, strength: 0.5, mode: 'dark' },
  stripes: { n: 2, dir: 'h', strength: 0.3, width: 0.2 },
  tail: { type: 'fork', len: 0.17, spread: 0.13 },
  parts: [
    Tri([0.1, -0.115], [-0.07, -0.1], [-0.02, -0.23]),
    Tri([-0.22, -0.075], [-0.3, -0.045], [-0.28, -0.115]),
    Tri([0.0, 0.125], [-0.15, 0.09], [-0.1, 0.21]),
    Tri([0.25, 0.06], [0.14, 0.09], [0.12, 0.02]),
  ],
});

const A26: F = fish({
  cx: 0,
  cy: 0.01,
  rx: 0.36,
  ry: 0.19,
  p: 2.05,
  stripes: { n: 3, dir: 'h', strength: 0.2, width: 0.14 },
  tail: { type: 'fan', len: 0.19, spread: 0.16, rays: 5 },
  eye: [0.23, -0.05, 0.026],
  jaw: 0.6,
  parts: [
    Tri([0.22, -0.15], [0.08, -0.18], [0.16, -0.3]),
    Tri([0.08, -0.18], [-0.14, -0.15], [-0.08, -0.28]),
    Tri([-0.02, 0.19], [-0.2, 0.15], [-0.14, 0.29]),
    Tri([0.25, 0.07], [0.14, 0.11], [0.1, 0.03]),
  ],
});

const A27: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.43,
  ry: 0.115,
  p: 1.9,
  stripes: { n: 10, strength: 0.6, width: 0.16, curve: 1.6 },
  tail: { type: 'crescent', len: 0.21, spread: 0.18 },
  eye: [0.29, -0.03, 0.02],
  parts: [
    Tri([0.12, -0.1], [-0.04, -0.09], [0.02, -0.21]),
    Tri([-0.08, -0.095], [-0.24, -0.06], [-0.2, -0.15]),
    Tri([-0.2, -0.03], [-0.32, -0.03], [-0.28, -0.08]),
    Tri([-0.27, -0.03], [-0.36, -0.03], [-0.33, -0.075]),
    Tri([-0.02, 0.1], [-0.18, 0.07], [-0.14, 0.17]),
    Tri([-0.2, 0.045], [-0.32, 0.035], [-0.28, 0.09]),
    Tri([0.27, 0.06], [0.15, 0.085], [0.13, 0.02]),
  ],
});

const A28: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.42,
  ry: 0.1,
  stripes: { n: 2, dir: 'h', strength: 0.3, width: 0.16 },
  tail: { type: 'fork', len: 0.19, spread: 0.12 },
  eye: [0.27, -0.025, 0.022],
  parts: [
    Tri([0.06, -0.09], [-0.06, -0.085], [-0.02, -0.2]),
    Tri([-0.12, 0.07], [-0.24, 0.05], [-0.2, 0.14]),
    Tri([0.26, 0.04], [0.15, 0.065], [0.13, 0.01]),
  ],
});

const A29: F = fish({
  cx: 0,
  cy: 0.01,
  rx: 0.37,
  ry: 0.19,
  stripes: { n: 14, strength: 0.3, width: 0.26 },
  tail: { type: 'fork', len: 0.23, spread: 0.18 },
  eye: [0.2, -0.06, 0.03],
  jaw: 0.9,
  parts: [
    Tri([0.1, -0.175], [-0.12, -0.15], [-0.06, -0.3]),
    P([
      [0.08, -0.27, 0.02],
      [-0.14, -0.38, 0.012],
      [-0.3, -0.44, 0.006],
    ]),
    Tri([-0.02, 0.19], [-0.2, 0.15], [-0.14, 0.3]),
    Tri([0.26, 0.08], [0.14, 0.12], [0.1, 0.03]),
  ],
});

const A30: F = fish({
  cx: 0.02,
  cy: 0.01,
  rx: 0.46,
  ry: 0.12,
  p: 1.95,
  spots: { cols: 11, rows: 4, size: 0.017, strength: 0.6, mode: 'light' },
  tail: { type: 'shark', len: 0.27, spread: 0.24 },
  gill: [0.24, 0.55],
  eye: [0.35, -0.03, 0.018],
  parts: [
    Tri([0.06, -0.11], [-0.1, -0.095], [-0.06, -0.25]),
    Tri([-0.16, -0.085], [-0.24, -0.07], [-0.22, -0.17]),
    Tri([0.24, 0.1], [0.08, 0.1], [0.12, 0.22]),
    Tri([0.3, 0.07], [0.19, 0.095], [0.2, 0.18]),
    Tri([-0.12, 0.095], [-0.24, 0.07], [-0.22, 0.18]),
  ],
});

/* ================= shared helpers for custom anatomies ================= */

function shaded(
  f: F,
  cy: number,
  ry: number,
  top = 1.02,
  span = 0.66,
  k = 1,
): F {
  return (x, y) => {
    const n = clamp01((y - (cy - ry)) / (2 * ry));
    return clamp01(f(x, y) * (top - span * n) * k);
  };
}

function spotsOn(
  f: F,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sp: SpotSpec,
): F {
  return (x, y) => {
    const v = f(x, y);
    if (v <= 0) return 0;
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    if (Math.abs(nx) > 1.05 || Math.abs(ny) > 1.05) return v;
    const s = spotAt(sp, nx, ny, rx, ry);
    return clamp01(
      v *
        (sp.mode === 'light' ? 1 - sp.strength * (1 - s) : 1 - sp.strength * s),
    );
  };
}

function grid(
  f: F,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  nu: number,
  nv: number,
  strength: number,
  duty = 0.14,
  ellipse = true,
): F {
  return (x, y) => {
    const v = f(x, y);
    if (v <= 0) return 0;
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    if (ellipse && (Math.abs(nx) > 1.03 || Math.abs(ny) > 1.03)) return v;
    const gx = Math.abs(nx * nu - Math.round(nx * nu));
    const gy = Math.abs(ny * nv - Math.round(ny * nv));
    return clamp01(v * (gx < duty || gy < duty ? 1 - strength : 1));
  };
}

function cutLine(
  f: F,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  r: number,
  depth = 0.82,
): F {
  const m = S(ax, ay, bx, by, r, r);
  return (x, y) => f(x, y) * (1 - depth * m(x, y));
}

function eyeCut(f: F, x: number, y: number, r: number, depth = 0.95): F {
  const e = E(x, y, r, r);
  return (px, py) => f(px, py) * (1 - depth * e(px, py));
}

function ring(cx: number, cy: number, rx: number, ry: number, w: number): F {
  return (x, y) => {
    const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
    const d = Math.abs(q - 1) * Math.min(rx, ry);
    return clamp01(1 - d / w);
  };
}

function fluke(
  bx: number,
  by: number,
  len: number,
  spread: number,
  ped: number,
): F {
  return max(
    Q(
      bx,
      by,
      bx - len * 0.55,
      by - spread * 0.05,
      bx - len,
      by - spread * 0.55,
      ped,
      0.01,
    ),
    Q(
      bx,
      by + ped * 0.25,
      bx - len * 0.45,
      by + spread * 0.1,
      bx - len * 0.82,
      by + spread * 0.68,
      ped * 0.9,
      0.01,
    ),
  );
}

/** Jelly bell: bright rim, translucent interior. */
function dome(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rim = 0.4,
  depth = 0.5,
  p = 2,
): F {
  return (x, y) => {
    const a = Math.abs((x - cx) / rx);
    const b = Math.abs((y - cy) / ry);
    const q =
      p === 2
        ? Math.hypot(a, b)
        : Math.pow(Math.pow(a, p) + Math.pow(b, p), 1 / p);
    if (q > 1.12) return 0;
    const cov = clamp01((1 - q) * 8 + 0.35);
    const rimF = clamp01((q - (1 - rim)) / (rim * 0.8));
    return cov * (depth + (1 - depth) * rimF);
  };
}

/** A rounded leaf / frond with a wider middle. */
function leaf(
  ax: number,
  ay: number,
  mx: number,
  my: number,
  bx: number,
  by: number,
  r: number,
  tip = 0.008,
): F {
  return P([
    [ax, ay, r * 0.55],
    [mx, my, r],
    [bx, by, tip],
  ]);
}

/* ================= 31-32 · rays ================= */

const A31: F = shaded(
  max(
    E(0, 0.01, 0.25, 0.14, 2.2),
    sc(Tri([0.25, -0.03], [-0.16, -0.07], [-0.14, -0.4]), 0.88),
    sc(Tri([0.25, 0.05], [-0.16, 0.09], [-0.14, 0.42]), 0.88),
    sc(Q(0.24, -0.03, 0.14, -0.34, -0.18, -0.42, 0.085, 0.022), 0.95),
    sc(Q(0.24, 0.05, 0.14, 0.36, -0.18, 0.44, 0.085, 0.022), 0.95),
    S(0.24, -0.035, 0.36, -0.07, 0.035, 0.018),
    S(0.24, 0.055, 0.36, 0.09, 0.035, 0.018),
    P([
      [-0.2, 0.02, 0.032],
      [-0.4, 0.04, 0.022],
      [-0.55, 0.1, 0.012],
      [-0.63, 0.22, 0.006],
    ]),
  ),
  0,
  0.42,
  0.98,
  0.45,
);

const A32: F = shaded(
  spotsOn(
    max(
      E(0.08, 0.01, 0.27, 0.16, 1.5),
      sc(Tri([0.34, 0.01], [-0.08, -0.09], [-0.12, -0.38]), 0.86),
      sc(Tri([0.34, 0.01], [-0.08, 0.11], [-0.12, 0.4]), 0.86),
      sc(Q(0.32, 0.0, 0.2, -0.3, -0.16, -0.4, 0.075, 0.02), 0.95),
      sc(Q(0.32, 0.02, 0.2, 0.32, -0.16, 0.42, 0.075, 0.02), 0.95),
      S(0.3, -0.02, 0.42, -0.04, 0.025, 0.014),
      S(0.3, 0.04, 0.42, 0.06, 0.025, 0.014),
      P([
        [-0.16, 0.02, 0.032],
        [-0.36, 0.02, 0.02],
        [-0.52, 0.06, 0.011],
        [-0.62, 0.14, 0.006],
      ]),
    ),
    -0.01,
    -0.05,
    0.46,
    0.4,
    { cols: 9, rows: 6, size: 0.02, strength: 0.46, mode: 'light' },
  ),
  -0.06,
  0.42,
  0.98,
  0.44,
);

/* ================= 33-34 · sea turtles ================= */

function turtleShell(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  s: number,
  nu: number,
  nv: number,
): F {
  return shaded(
    max(
      grid(
        sub(
          E(cx, cy, rx, ry, 2.3),
          E(cx, cy + ry * 0.82, rx * 1.05, ry * 0.55, 2),
        ),
        cx,
        cy,
        rx,
        ry,
        nu,
        nv,
        s,
      ),
      sc(E(cx, cy + ry * 0.56, rx * 0.95, ry * 0.2, 2), 0.62),
    ),
    cy,
    ry,
  );
}

const A33: F = max(
  turtleShell(-0.02, 0.0, 0.33, 0.27, 0.6, 4, 2.2),
  shaded(
    max(
      S(0.3, 0.07, 0.44, 0.11, 0.085, 0.062),
      E(0.46, 0.11, 0.095, 0.075, 1.7),
      S(0.51, 0.1, 0.58, 0.15, 0.03, 0.012),
      Q(0.2, 0.13, 0.06, 0.38, -0.28, 0.42, 0.058, 0.014),
      Q(-0.24, 0.14, -0.4, 0.26, -0.5, 0.22, 0.045, 0.014),
      S(-0.3, 0.14, -0.42, 0.16, 0.03, 0.01),
    ),
    0.1,
    0.34,
    0.95,
    0.52,
  ),
);
const A33F: F = eyeCut(
  cutLine(A33, 0.52, 0.135, 0.56, 0.15, 0.006, 0.7),
  0.47,
  0.095,
  0.02,
);

const A34: F = max(
  turtleShell(-0.03, 0.0, 0.37, 0.25, 0.34, 4, 2),
  shaded(
    max(
      S(0.28, 0.07, 0.4, 0.1, 0.08, 0.065),
      E(0.44, 0.1, 0.1, 0.08, 1.8),
      S(0.5, 0.11, 0.56, 0.14, 0.028, 0.014),
      Q(0.18, 0.13, 0.04, 0.36, -0.3, 0.38, 0.062, 0.018),
      Q(-0.28, 0.12, -0.46, 0.3, -0.57, 0.22, 0.05, 0.02),
      S(-0.32, 0.12, -0.44, 0.15, 0.03, 0.01),
    ),
    0.1,
    0.33,
    0.94,
    0.5,
  ),
);
const A34F: F = eyeCut(
  cutLine(A34, 0.5, 0.125, 0.545, 0.14, 0.006, 0.7),
  0.45,
  0.085,
  0.022,
);

/* ================= 35-40 · dolphins & whales ================= */

const dolphinBody = (h: number, r: number, s: number): F =>
  shaded(
    max(
      P([
        [0.34, 0.05, r * 0.5],
        [0.2, 0.0, r * 0.95],
        [0.0, -0.01, r],
        [-0.2, 0.02, r * 0.78],
        [-0.34, 0.03, r * 0.3],
      ]),
      E(0.36, -0.03, 0.1, 0.085, 1.9),
      Q(0.06, -h - 0.02, -0.02, -h - 0.26, -0.17, -h - 0.09, 0.05, 0.012),
      Q(
        0.22,
        h * 0.62,
        0.12,
        h * 0.62 + 0.17,
        -0.05,
        h * 0.62 + 0.17,
        0.045,
        0.014,
      ),
      sc(fluke(-0.35, 0.03, 0.2, 0.2, 0.055), 0.95),
    ),
    -0.02,
    h + 0.06,
    0.99,
    s,
  );

const A35F: F = eyeCut(
  cutLine(
    max(
      dolphinBody(0.17, 0.17, 0.6),
      shaded(S(0.42, 0.04, 0.585, 0.075, 0.05, 0.02), 0.0, 0.2),
    ),
    0.46,
    0.07,
    0.58,
    0.075,
    0.006,
    0.62,
  ),
  0.37,
  -0.025,
  0.02,
);

const A36F: F = eyeCut(
  cutLine(
    shaded(
      max(
        P([
          [0.48, 0.07, 0.08],
          [0.32, 0.02, 0.17],
          [0.08, -0.01, 0.23],
          [-0.18, 0.02, 0.19],
          [-0.4, 0.04, 0.075],
        ]),
        E(0.48, 0.07, 0.1, 0.075, 1.9),
        Tri([-0.02, -0.21], [-0.14, -0.19], [-0.09, -0.3]),
        // famously long knobbly pectoral flippers
        Q(0.28, 0.14, 0.12, 0.44, -0.17, 0.41, 0.058, 0.015),
        E(0.1, 0.31, 0.035, 0.022),
        E(0.0, 0.36, 0.035, 0.02),
        E(-0.1, 0.39, 0.03, 0.018),
        fluke(-0.41, 0.04, 0.2, 0.22, 0.07),
      ),
      -0.01,
      0.27,
      1.0,
      0.58,
    ),
    -0.24,
    -0.15,
    -0.02,
    -0.17,
    0.008,
    0.6,
  ),
  0.45,
  0.055,
  0.02,
);

const orcaBody = shaded(
  max(
    P([
      [0.46, 0.05, 0.08],
      [0.28, 0.01, 0.16],
      [0.02, -0.015, 0.2],
      [-0.24, 0.015, 0.15],
      [-0.42, 0.03, 0.06],
    ]),
    E(0.46, 0.045, 0.11, 0.1, 1.9),
    Q(0.03, -0.2, -0.01, -0.38, -0.06, -0.45, 0.055, 0.012),
    Q(0.25, 0.13, 0.14, 0.34, -0.04, 0.3, 0.058, 0.02),
    fluke(-0.43, 0.03, 0.21, 0.23, 0.06),
  ),
  0,
  0.28,
  1.0,
  0.58,
);
const A37F: F = cutLine(
  eyeCut(
    sub(
      orcaBody,
      E(0.36, -0.075, 0.085, 0.042, 1.8),
      E(0.2, 0.175, 0.19, 0.06, 1.7),
      E(-0.28, -0.02, 0.07, 0.045, 1.7),
    ),
    0.31,
    0.02,
    0.018,
  ),
  0.4,
  0.115,
  0.53,
  0.095,
  0.007,
  0.6,
);

const A38F: F = eyeCut(
  cutLine(
    shaded(
      max(
        P([
          [0.38, 0.05, 0.085],
          [0.22, 0.02, 0.16],
          [0.02, 0.01, 0.205],
          [-0.18, 0.03, 0.155],
          [-0.32, 0.04, 0.06],
        ]),
        E(0.37, -0.01, 0.125, 0.12, 2),
        S(0.01, -0.19, -0.16, -0.14, 0.03, 0.014),
        Q(0.24, 0.14, 0.16, 0.32, 0.0, 0.3, 0.048, 0.02),
        fluke(-0.33, 0.04, 0.19, 0.19, 0.05),
      ),
      0.02,
      0.26,
      0.98,
      0.56,
    ),
    0.44,
    0.09,
    0.53,
    0.06,
    0.006,
    0.55,
  ),
  0.36,
  -0.015,
  0.02,
);

const A39F: F = eyeCut(
  cutLine(
    shaded(
      max(
        P([
          [0.6, 0.075, 0.05],
          [0.46, 0.05, 0.13],
          [0.22, 0.02, 0.2],
          [-0.04, 0.01, 0.205],
          [-0.3, 0.02, 0.13],
          [-0.52, 0.035, 0.04],
        ]),
        Tri([-0.3, -0.115], [-0.42, -0.06], [-0.38, -0.14]),
        Q(0.26, 0.15, 0.1, 0.34, -0.07, 0.3, 0.048, 0.015),
        fluke(-0.53, 0.035, 0.16, 0.17, 0.05),
      ),
      0.02,
      0.24,
      1.0,
      0.6,
    ),
    0.5,
    0.11,
    0.64,
    0.09,
    0.008,
    0.6,
  ),
  0.53,
  0.045,
  0.016,
);
const A39: F = A39F; // jaw fold kept as a line cut above

const A40F: F = eyeCut(
  cutLine(
    shaded(
      max(
        P([
          [0.58, 0.085, 0.06],
          [0.42, 0.05, 0.13],
          [0.18, 0.02, 0.21],
          [-0.08, 0.01, 0.2],
          [-0.32, 0.02, 0.12],
          [-0.48, 0.035, 0.045],
        ]),
        Q(-0.1, -0.19, -0.22, -0.24, -0.3, -0.1, 0.045, 0.012),
        Q(0.28, 0.15, 0.14, 0.35, -0.06, 0.31, 0.05, 0.015),
        fluke(-0.49, 0.035, 0.17, 0.18, 0.05),
      ),
      0.02,
      0.24,
      1.0,
      0.58,
    ),
    -0.28,
    0.2,
    0.08,
    0.21,
    0.01,
    0.45,
  ),
  0.5,
  0.055,
  0.017,
);
const A40: F = A40F;

/* ================= 41-45 · sea lion, manatee, narwhal, otter, penguin ================= */

function patternOn(
  f: F,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  pat: PatternSpec,
): F {
  return (x, y) => {
    const v = f(x, y);
    if (v <= 0) return 0;
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    if (Math.abs(nx) > 1.05 || Math.abs(ny) > 1.05) return v;
    return clamp01(v * (1 - pat.strength * patternAt(pat, nx, ny)));
  };
}

const A41: F = eyeCut(
  cutLine(
    cutLine(
      shaded(
        max(
          P([
            [-0.4, 0.04, 0.05],
            [-0.24, 0.03, 0.13],
            [0.0, 0.01, 0.19],
            [0.26, 0.01, 0.15],
            [0.44, 0.01, 0.08],
          ]),
          E(0.47, 0.0, 0.1, 0.095, 1.9),
          E(0.56, 0.055, 0.06, 0.045, 1.8),
          Q(0.2, 0.13, 0.08, 0.37, -0.2, 0.34, 0.06, 0.018),
          Q(-0.38, 0.06, -0.5, 0.16, -0.62, 0.1, 0.045, 0.014),
          Q(-0.36, 0.08, -0.48, 0.2, -0.58, 0.22, 0.04, 0.014),
          S(0.42, -0.03, 0.37, -0.09, 0.022, 0.012),
        ),
        -0.02,
        0.28,
        0.98,
        0.58,
      ),
      0.6,
      0.065,
      0.64,
      0.06,
      0.008,
      0.75,
    ),
    0.5,
    0.08,
    0.6,
    0.085,
    0.006,
    0.6,
  ),
  0.5,
  -0.01,
  0.019,
);

const A42: F = eyeCut(
  cutLine(
    patternOn(
      shaded(
        max(
          P([
            [-0.3, 0.05, 0.1],
            [-0.12, 0.02, 0.2],
            [0.14, 0.02, 0.23],
            [0.36, 0.04, 0.16],
          ]),
          E(0.42, 0.06, 0.13, 0.12, 1.9),
          E(0.53, 0.11, 0.07, 0.05, 1.8),
          E(-0.5, 0.05, 0.16, 0.15, 1.9),
          S(-0.36, 0.05, -0.46, 0.05, 0.1, 0.09),
          Q(0.2, 0.16, 0.16, 0.31, 0.0, 0.33, 0.05, 0.022),
        ),
        0.02,
        0.3,
        0.96,
        0.56,
      ),
      0.05,
      0.03,
      0.4,
      0.28,
      { n: 8, dir: 'h', strength: 0.2, width: 0.16 },
    ),
    0.52,
    0.125,
    0.6,
    0.1,
    0.006,
    0.6,
  ),
  0.44,
  0.035,
  0.016,
);

const A43: F = (() => {
  const tuskBase = S(0.45, 0.055, 0.655, -0.06, 0.032, 0.009);
  const tusk: F = (x, y) => {
    const v = tuskBase(x, y);
    if (v <= 0) return 0;
    const d = (x - 0.45) * 0.95 + (y - 0.055) * 0.31;
    return v * (0.72 + 0.28 * Math.sin(d * 170));
  };
  const body = shaded(
    max(
      P([
        [0.4, 0.03, 0.085],
        [0.24, 0.0, 0.155],
        [0.02, -0.01, 0.19],
        [-0.2, 0.02, 0.14],
        [-0.36, 0.03, 0.055],
      ]),
      E(0.4, 0.025, 0.11, 0.1, 1.9),
      Q(0.24, 0.13, 0.16, 0.29, 0.0, 0.28, 0.045, 0.018),
      fluke(-0.37, 0.03, 0.18, 0.18, 0.05),
    ),
    0,
    0.25,
    0.92,
    0.5,
  );
  const spotted = spotsOn(body, 0.08, 0.0, 0.36, 0.19, {
    cols: 9,
    rows: 4,
    size: 0.02,
    strength: 0.45,
    mode: 'light',
  });
  return eyeCut(
    cutLine(max(spotted, tusk), 0.46, 0.085, 0.51, 0.07, 0.007, 0.5),
    0.41,
    0.0,
    0.018,
  );
})();

const A44: F = eyeCut(
  cutLine(
    max(
      shaded(
        max(
          P([
            [-0.3, 0.05, 0.1],
            [-0.08, 0.02, 0.175],
            [0.14, 0.01, 0.155],
            [0.28, 0.0, 0.105],
          ]),
          E(0.38, -0.01, 0.115, 0.105, 2),
          E(0.33, -0.095, 0.035, 0.03),
          E(0.47, 0.045, 0.055, 0.042, 1.8),
          E(-0.5, 0.085, 0.16, 0.055, 1.8),
          S(-0.36, 0.06, -0.44, 0.08, 0.07, 0.05),
          Q(0.22, 0.11, 0.26, 0.2, 0.18, 0.24, 0.035, 0.018),
          S(0.16, 0.15, 0.12, 0.22, 0.03, 0.016),
        ),
        -0.03,
        0.26,
        0.98,
        0.52,
      ),
      sc(S(0.5, 0.06, 0.58, 0.02, 0.005, 0.004), 0.6),
      sc(S(0.5, 0.065, 0.59, 0.08, 0.005, 0.004), 0.6),
      sc(S(0.5, 0.07, 0.57, 0.13, 0.005, 0.004), 0.5),
    ),
    0.5,
    0.05,
    0.56,
    0.05,
    0.007,
    0.65,
  ),
  0.4,
  -0.035,
  0.017,
);

const A45: F = eyeCut(
  cutLine(
    shaded(
      max(
        P([
          [-0.3, 0.06, 0.055],
          [-0.1, 0.035, 0.16],
          [0.12, 0.02, 0.165],
          [0.3, -0.015, 0.1],
        ]),
        E(0.35, -0.04, 0.11, 0.105, 1.95),
        S(0.42, -0.015, 0.565, 0.015, 0.035, 0.006),
        S(-0.28, 0.04, -0.4, 0.01, 0.04, 0.016),
        Q(0.14, 0.09, 0.0, 0.27, -0.22, 0.25, 0.038, 0.012),
        Q(0.1, 0.1, -0.04, 0.3, -0.26, 0.3, 0.032, 0.011),
        Tri([-0.28, 0.11], [-0.48, 0.16], [-0.4, 0.05]),
        Tri([-0.26, 0.13], [-0.44, 0.24], [-0.34, 0.13]),
      ),
      -0.1,
      0.3,
      0.7,
      -0.34,
    ),
    0.22,
    0.13,
    0.38,
    0.03,
    0.012,
    0.55,
  ),
  0.38,
  -0.055,
  0.017,
);

/* ================= 46-49 · jellies ================= */

interface JellyOpts {
  cx?: number;
  cy: number;
  rx: number;
  ry: number;
  rim?: number;
  depth?: number;
  p?: number;
  stripes?: PatternSpec;
  spots?: SpotSpec;
  rings?: [number, number, number, number][];
  fringe?: number;
  fringeLen?: number;
  tentacles?: number;
  tentLen?: number;
  tentThick?: number;
  tentWave?: number;
  arms?: number;
  armLen?: number;
  armThick?: number;
  armWave?: number;
  glow?: number;
}

function jelly(o: JellyOpts): F {
  const cx = o.cx ?? 0;
  const cy = o.cy;
  const rx = o.rx;
  const ry = o.ry;
  let bell = dome(cx, cy, rx, ry, o.rim ?? 0.42, o.depth ?? 0.48, o.p ?? 2);
  if (o.stripes) bell = patternOn(bell, cx, cy, rx, ry, o.stripes);
  if (o.spots) bell = spotsOn(bell, cx, cy, rx, ry, o.spots);
  const parts: F[] = [bell];
  if (o.rings) {
    for (const [dx, dy, r1, r2] of o.rings) {
      parts.push(sc(ring(cx + dx, cy + dy, r1, r2, 0.02), 0.72));
    }
  }
  if (o.glow)
    parts.push(sc(dome(cx, cy, rx * 1.32, ry * 1.34, 0.3, 0.2), o.glow));
  const low = cy + ry * 0.86;
  const fringe = o.fringe ?? 0;
  for (let i = 0; i < fringe; i++) {
    const a = fringe === 1 ? 0 : (i / (fringe - 1)) * 2 - 1;
    const x0 = cx + a * rx * 0.88;
    const y0 = low - (1 - a * a) * ry * 0.3;
    const len = (o.fringeLen ?? 0.14) * (0.66 + 0.34 * (1 - Math.abs(a) * 0.6));
    const drift = Math.sin(i * 2.1 + 1) * len * 0.22;
    parts.push(
      sc(
        P([
          [x0, y0, 0.013],
          [x0 + drift, y0 + len * 0.55, 0.008],
          [x0 - drift * 0.5, y0 + len, 0.004],
        ]),
        0.72,
      ),
    );
  }
  const tent = o.tentacles ?? 0;
  for (let i = 0; i < tent; i++) {
    const a = tent === 1 ? 0 : (i / (tent - 1)) * 2 - 1;
    const x0 = cx + a * rx * 0.68;
    const y0 = low - (1 - a * a) * ry * 0.3;
    const len = (o.tentLen ?? 0.26) * (0.72 + 0.28 * Math.cos(a * 1.4));
    const amp = (o.tentWave ?? 0.055) * (0.7 + 0.3 * Math.sin(i * 1.9));
    const th = o.tentThick ?? 0.013;
    const ph = i * 1.37;
    const nodes: [number, number, number][] = [];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      nodes.push([
        x0 + Math.sin(t * 4.6 + ph) * amp * t,
        y0 + len * t,
        th * (1 - t * 0.82) + 0.003,
      ]);
    }
    parts.push(sc(P(nodes), 0.68));
  }
  const arms = o.arms ?? 0;
  for (let i = 0; i < arms; i++) {
    const a = arms === 1 ? 0 : (i / (arms - 1)) * 2 - 1;
    const x0 = cx + a * rx * 0.28;
    const y0 = low - ry * 0.28;
    const len = (o.armLen ?? 0.26) * (0.76 + 0.24 * Math.cos(a * 1.5));
    const amp = o.armWave ?? 0.06;
    const th = o.armThick ?? 0.026;
    const ph = i * 1.9 + 0.6;
    parts.push(
      sc(
        P([
          [x0, y0, th * 0.65],
          [x0 + Math.sin(ph) * amp, y0 + len * 0.3, th],
          [x0 - Math.sin(ph + 0.8) * amp, y0 + len * 0.6, th * 0.72],
          [x0 + Math.sin(ph + 1.6) * amp * 1.2, y0 + len * 0.85, th * 0.4],
          [x0 - Math.sin(ph + 2.2) * amp, y0 + len, 0.006],
        ]),
        0.84,
      ),
    );
  }
  return max(...parts);
}

const A46: F = jelly({
  cy: -0.13,
  rx: 0.4,
  ry: 0.21,
  rim: 0.38,
  depth: 0.44,
  rings: [
    [-0.15, -0.05, 0.06, 0.045],
    [0.15, -0.05, 0.06, 0.045],
    [-0.11, 0.05, 0.055, 0.04],
    [0.11, 0.05, 0.055, 0.04],
  ],
  fringe: 12,
  fringeLen: 0.17,
  arms: 4,
  armLen: 0.24,
  armThick: 0.024,
  armWave: 0.045,
  glow: 0.22,
});

const A47: F = jelly({
  cy: -0.2,
  rx: 0.3,
  ry: 0.23,
  rim: 0.44,
  depth: 0.5,
  stripes: { n: 9, strength: 0.36, width: 0.12, curve: 0.1 },
  fringe: 9,
  fringeLen: 0.13,
  tentacles: 8,
  tentLen: 0.36,
  tentThick: 0.012,
  tentWave: 0.06,
  arms: 4,
  armLen: 0.32,
  armThick: 0.028,
  armWave: 0.075,
  glow: 0.2,
});

const A48: F = jelly({
  cy: -0.16,
  rx: 0.35,
  ry: 0.22,
  rim: 0.42,
  depth: 0.46,
  stripes: { n: 10, strength: 0.5, width: 0.1, curve: 0.25 },
  fringe: 10,
  fringeLen: 0.12,
  tentacles: 6,
  tentLen: 0.24,
  tentThick: 0.013,
  tentWave: 0.05,
  arms: 4,
  armLen: 0.34,
  armThick: 0.025,
  armWave: 0.06,
  glow: 0.22,
});

const A49: F = jelly({
  cy: -0.3,
  rx: 0.23,
  ry: 0.15,
  rim: 0.46,
  depth: 0.52,
  stripes: { n: 6, strength: 0.34, width: 0.14, curve: 0.15 },
  fringe: 6,
  fringeLen: 0.1,
  tentacles: 7,
  tentLen: 0.6,
  tentThick: 0.016,
  tentWave: 0.075,
  arms: 4,
  armLen: 0.54,
  armThick: 0.024,
  armWave: 0.09,
  glow: 0.18,
});

/* ================= 50-51 · seahorse & leafy sea dragon ================= */

const A50: F = eyeCut(
  patternOn(
    shaded(
      max(
        P([
          [0.14, -0.3, 0.07],
          [0.02, -0.27, 0.055],
          [0.02, -0.12, 0.09],
          [-0.03, 0.06, 0.1],
          [-0.08, 0.23, 0.06],
          [-0.02, 0.36, 0.042],
          [0.1, 0.42, 0.03],
          [0.18, 0.35, 0.022],
          [0.11, 0.29, 0.014],
        ]),
        E(0.16, -0.3, 0.1, 0.085, 1.9),
        S(0.24, -0.31, 0.5, -0.25, 0.03, 0.022),
        Tri([0.1, -0.36], [0.2, -0.37], [0.16, -0.47]),
        Q(-0.08, -0.16, -0.24, -0.16, -0.26, -0.1, 0.045, 0.028),
        S(-0.3, -0.1, -0.38, 0.0, 0.03, 0.018),
      ),
      -0.05,
      0.43,
      1.0,
      0.48,
    ),
    -0.03,
    0.05,
    0.14,
    0.32,
    { n: 12, dir: 'h', strength: 0.26, width: 0.16 },
  ),
  0.2,
  -0.31,
  0.018,
);

const A51: F = (() => {
  const body = shaded(
    max(
      P([
        [-0.46, 0.05, 0.028],
        [-0.28, 0.04, 0.06],
        [-0.1, 0.06, 0.1],
        [0.1, 0.02, 0.1],
        [0.24, -0.02, 0.075],
        [0.34, -0.06, 0.05],
      ]),
      E(0.38, -0.065, 0.075, 0.07, 1.9),
      S(0.43, -0.055, 0.64, -0.01, 0.026, 0.02),
      Q(-0.16, -0.04, -0.28, -0.14, -0.34, -0.04, 0.04, 0.022),
    ),
    0.02,
    0.2,
    0.98,
    0.5,
  );
  const fronds = max(
    sc(leaf(0.18, -0.09, 0.0, -0.26, 0.2, -0.42, 0.045), 0.8),
    sc(leaf(0.06, -0.07, -0.04, -0.34, 0.06, -0.44, 0.04), 0.78),
    sc(leaf(-0.08, -0.03, -0.2, -0.3, -0.06, -0.42, 0.04), 0.8),
    sc(leaf(-0.26, -0.01, -0.42, -0.22, -0.46, -0.08, 0.035), 0.8),
    sc(leaf(-0.4, 0.04, -0.56, -0.02, -0.6, 0.12, 0.03), 0.78),
    sc(leaf(0.08, 0.12, 0.02, 0.34, 0.12, 0.46, 0.035), 0.8),
    sc(leaf(-0.08, 0.15, -0.16, 0.36, -0.06, 0.45, 0.035), 0.8),
    sc(leaf(-0.24, 0.1, -0.38, 0.28, -0.34, 0.42, 0.03), 0.8),
    sc(leaf(-0.1, 0.16, -0.26, 0.22, -0.34, 0.2, 0.025), 0.76),
    sc(leaf(0.3, -0.1, 0.34, -0.24, 0.44, -0.3, 0.03), 0.8),
    sc(leaf(0.34, -0.1, 0.24, -0.22, 0.18, -0.26, 0.025), 0.78),
    sc(leaf(0.5, -0.04, 0.58, -0.14, 0.64, -0.2, 0.022), 0.76),
  );
  const spotted = spotsOn(body, 0.02, 0.0, 0.38, 0.16, {
    cols: 8,
    rows: 3,
    size: 0.018,
    strength: 0.34,
    mode: 'dark',
  });
  return eyeCut(max(spotted, fronds), 0.39, -0.085, 0.018);
})();

/* ================= 52-57 · cephalopods & crustaceans ================= */

const A52: F = (() => {
  const mantle = shaded(
    max(
      P([
        [-0.02, 0.02, 0.1],
        [0.18, 0.0, 0.115],
        [0.38, 0.01, 0.07],
        [0.55, 0.02, 0.014],
      ]),
      Tri([0.28, -0.05], [0.54, 0.0], [0.22, -0.17]),
      Tri([0.28, 0.07], [0.54, 0.03], [0.22, 0.19]),
      E(0.0, 0.02, 0.12, 0.1, 1.9),
    ),
    -0.03,
    0.2,
    0.98,
    0.55,
  );
  const spotted = spotsOn(mantle, 0.15, 0.0, 0.38, 0.13, {
    cols: 9,
    rows: 4,
    size: 0.022,
    strength: 0.42,
    mode: 'light',
  });
  const arms = max(
    P([
      [-0.08, -0.03, 0.035],
      [-0.28, -0.09, 0.022],
      [-0.46, -0.07, 0.008],
    ]),
    P([
      [-0.08, 0.0, 0.032],
      [-0.3, -0.02, 0.02],
      [-0.5, -0.03, 0.008],
    ]),
    P([
      [-0.08, 0.03, 0.035],
      [-0.28, 0.05, 0.022],
      [-0.48, 0.0, 0.008],
    ]),
    P([
      [-0.08, 0.06, 0.032],
      [-0.26, 0.1, 0.02],
      [-0.42, 0.17, 0.008],
    ]),
    P([
      [-0.07, 0.07, 0.028],
      [-0.2, 0.16, 0.018],
      [-0.3, 0.25, 0.008],
    ]),
    P([
      [-0.08, 0.04, 0.026],
      [-0.3, 0.09, 0.014],
      [-0.54, 0.15, 0.011],
      [-0.64, 0.13, 0.028],
    ]),
    P([
      [-0.08, 0.02, 0.024],
      [-0.32, 0.16, 0.013],
      [-0.52, 0.27, 0.01],
      [-0.6, 0.26, 0.024],
    ]),
  );
  return eyeCut(max(spotted, sc(arms, 0.88)), 0.02, -0.045, 0.024);
})();

const A53: F = (() => {
  const mantle = shaded(
    max(E(0.27, -0.08, 0.25, 0.2, 1.9), E(0.11, 0.02, 0.15, 0.115, 1.9)),
    -0.12,
    0.3,
    0.98,
    0.55,
  );
  const spotted = spotsOn(mantle, 0.27, -0.08, 0.24, 0.19, {
    cols: 6,
    rows: 4,
    size: 0.02,
    strength: 0.4,
    mode: 'light',
  });
  const arms = max(
    P([
      [-0.04, 0.06, 0.05],
      [-0.25, 0.06, 0.04],
      [-0.42, 0.13, 0.03],
      [-0.5, 0.26, 0.02],
      [-0.42, 0.32, 0.011],
    ]),
    P([
      [-0.02, 0.09, 0.05],
      [-0.18, 0.2, 0.038],
      [-0.28, 0.34, 0.028],
      [-0.2, 0.42, 0.018],
      [-0.08, 0.4, 0.01],
    ]),
    P([
      [0.04, 0.1, 0.05],
      [-0.02, 0.25, 0.036],
      [-0.1, 0.4, 0.026],
      [-0.02, 0.46, 0.016],
      [0.08, 0.42, 0.01],
    ]),
    P([
      [0.08, 0.08, 0.045],
      [0.16, 0.22, 0.034],
      [0.26, 0.32, 0.024],
      [0.36, 0.3, 0.014],
      [0.38, 0.22, 0.009],
    ]),
    P([
      [-0.06, 0.02, 0.045],
      [-0.3, 0.0, 0.035],
      [-0.48, -0.02, 0.026],
      [-0.6, 0.04, 0.016],
      [-0.6, 0.12, 0.009],
    ]),
    P([
      [-0.02, 0.06, 0.04],
      [-0.1, -0.1, 0.03],
      [-0.24, -0.16, 0.02],
      [-0.34, -0.1, 0.012],
    ]),
    P([
      [0.2, 0.14, 0.045],
      [0.3, 0.24, 0.034],
      [0.44, 0.28, 0.024],
      [0.54, 0.22, 0.012],
    ]),
  );
  return eyeCut(
    cutLine(max(spotted, sc(arms, 0.88)), 0.2, 0.05, 0.28, 0.06, 0.006, 0.6),
    0.12,
    0.0,
    0.024,
  );
})();

const A54: F = (() => {
  const body = shaded(
    max(
      P([
        [0.3, -0.05, 0.045],
        [0.16, -0.06, 0.085],
        [0.0, -0.02, 0.09],
        [-0.16, 0.05, 0.072],
        [-0.3, 0.09, 0.055],
        [-0.44, 0.06, 0.032],
      ]),
      Tri([-0.42, 0.05], [-0.56, 0.0], [-0.48, 0.08]),
      Tri([-0.44, 0.07], [-0.58, 0.1], [-0.46, 0.05]),
      Tri([-0.42, 0.08], [-0.5, 0.17], [-0.44, 0.05]),
      Tri([0.24, -0.09], [0.36, -0.12], [0.3, -0.06]),
    ),
    -0.08,
    0.16,
    0.98,
    0.5,
  );
  const seg = patternOn(body, -0.08, 0.0, 0.38, 0.18, {
    n: 9,
    strength: 0.34,
    width: 0.14,
    curve: 0.8,
  });
  const limbs = max(
    S(0.22, 0.02, 0.2, 0.14, 0.012, 0.005),
    S(0.14, 0.04, 0.1, 0.15, 0.011, 0.005),
    S(0.06, 0.06, 0.0, 0.16, 0.011, 0.005),
    S(-0.02, 0.08, -0.1, 0.16, 0.01, 0.005),
    S(-0.1, 0.11, -0.18, 0.18, 0.01, 0.005),
    P([
      [0.32, -0.06, 0.008],
      [0.46, -0.16, 0.006],
      [0.62, -0.14, 0.004],
    ]),
    P([
      [0.32, -0.04, 0.008],
      [0.48, -0.04, 0.006],
      [0.62, 0.02, 0.004],
    ]),
  );
  return eyeCut(max(seg, sc(limbs, 0.8)), 0.3, -0.05, 0.018);
})();

const A55: F = (() => {
  const body = shaded(
    max(
      P([
        [0.36, -0.03, 0.05],
        [0.22, -0.035, 0.08],
        [0.06, 0.0, 0.092],
        [-0.12, 0.04, 0.075],
        [-0.3, 0.08, 0.055],
        [-0.46, 0.04, 0.034],
      ]),
      Tri([0.34, -0.07], [0.56, -0.15], [0.36, -0.015]),
      Tri([-0.44, 0.03], [-0.6, -0.03], [-0.5, 0.07]),
      Tri([-0.46, 0.06], [-0.62, 0.1], [-0.48, 0.04]),
      Tri([-0.42, 0.07], [-0.5, 0.19], [-0.46, 0.04]),
    ),
    -0.07,
    0.17,
    0.98,
    0.52,
  );
  const seg = patternOn(body, -0.06, 0.03, 0.44, 0.16, {
    n: 10,
    strength: 0.36,
    width: 0.13,
    curve: 0.85,
  });
  const limbs = max(
    P([
      [0.24, 0.05, 0.011],
      [0.24, 0.15, 0.008],
      [0.3, 0.22, 0.005],
    ]),
    P([
      [0.16, 0.06, 0.011],
      [0.14, 0.16, 0.008],
      [0.2, 0.25, 0.005],
    ]),
    P([
      [0.08, 0.07, 0.011],
      [0.04, 0.17, 0.008],
      [0.08, 0.26, 0.005],
    ]),
    P([
      [0.0, 0.08, 0.01],
      [-0.06, 0.17, 0.007],
      [-0.04, 0.24, 0.005],
    ]),
    S(-0.1, 0.1, -0.14, 0.19, 0.009, 0.005),
    S(-0.2, 0.1, -0.24, 0.18, 0.009, 0.005),
    P([
      [0.38, -0.06, 0.008],
      [0.5, -0.2, 0.006],
      [0.64, -0.28, 0.004],
    ]),
    P([
      [0.38, -0.03, 0.008],
      [0.5, 0.06, 0.006],
      [0.64, 0.1, 0.004],
    ]),
  );
  return eyeCut(max(seg, sc(limbs, 0.8)), 0.34, -0.045, 0.018);
})();

const A56: F = (() => {
  const raw = shaded(
    max(
      E(0.06, 0.04, 0.23, 0.125, 1.85),
      S(0.2, 0.03, 0.32, 0.05, 0.07, 0.04),
      P([
        [-0.12, 0.05, 0.105],
        [-0.3, 0.08, 0.08],
        [-0.46, 0.05, 0.058],
      ]),
      Tri([-0.44, 0.04], [-0.64, -0.02], [-0.5, 0.09]),
      Tri([-0.46, 0.07], [-0.64, 0.13], [-0.48, 0.05]),
      Tri([-0.42, 0.08], [-0.5, 0.22], [-0.46, 0.05]),
      P([
        [0.24, -0.02, 0.04],
        [0.38, -0.08, 0.034],
        [0.46, -0.12, 0.045],
      ]),
      E(0.54, -0.14, 0.11, 0.062, 1.8),
      P([
        [0.24, 0.08, 0.034],
        [0.38, 0.14, 0.03],
        [0.46, 0.18, 0.036],
      ]),
      E(0.52, 0.2, 0.085, 0.05, 1.8),
    ),
    -0.18,
    0.42,
    0.98,
    0.5,
  );
  const body = sub(
    raw,
    sc(Tri([0.55, -0.145], [0.7, -0.21], [0.7, -0.08]), 0.95),
    sc(Tri([0.52, 0.2], [0.68, 0.26], [0.68, 0.15]), 0.95),
  );
  const seg = patternOn(body, -0.26, 0.06, 0.3, 0.14, {
    n: 6,
    strength: 0.4,
    width: 0.16,
    curve: 0.6,
  });
  const limbs = max(
    P([
      [0.24, 0.0, 0.012],
      [0.2, -0.14, 0.009],
      [-0.06, -0.26, 0.007],
      [-0.34, -0.3, 0.004],
    ]),
    P([
      [0.26, 0.02, 0.012],
      [0.28, -0.12, 0.009],
      [0.12, -0.3, 0.006],
    ]),
    P([
      [0.12, 0.14, 0.016],
      [0.06, 0.26, 0.011],
      [0.12, 0.36, 0.006],
    ]),
    P([
      [0.02, 0.15, 0.016],
      [-0.06, 0.26, 0.011],
      [-0.04, 0.35, 0.006],
    ]),
    P([
      [-0.08, 0.14, 0.014],
      [-0.18, 0.24, 0.01],
      [-0.18, 0.32, 0.006],
    ]),
  );
  return eyeCut(
    max(
      seg,
      sc(limbs, 0.86),
      sc(S(0.32, 0.03, 0.36, -0.02, 0.022, 0.016), 0.95),
    ),
    0.36,
    -0.025,
    0.018,
  );
})();

const A57: F = (() => {
  const raw = shaded(
    max(
      E(0.0, 0.0, 0.25, 0.19, 2.1),
      S(0.16, -0.1, 0.3, -0.22, 0.04, 0.03),
      S(0.16, 0.1, 0.3, 0.22, 0.04, 0.03),
      E(0.38, -0.28, 0.1, 0.06, 1.8),
      E(0.38, 0.28, 0.1, 0.06, 1.8),
    ),
    -0.2,
    0.42,
    0.98,
    0.48,
  );
  const shell = spotsOn(raw, 0.0, 0.0, 0.25, 0.19, {
    cols: 6,
    rows: 5,
    size: 0.02,
    strength: 0.34,
    mode: 'light',
  });
  const legs = max(
    P([
      [0.0, -0.17, 0.03],
      [-0.06, -0.34, 0.02],
      [-0.16, -0.43, 0.009],
    ]),
    P([
      [-0.08, -0.15, 0.028],
      [-0.2, -0.3, 0.018],
      [-0.32, -0.35, 0.008],
    ]),
    P([
      [-0.16, -0.1, 0.025],
      [-0.3, -0.2, 0.016],
      [-0.42, -0.2, 0.008],
    ]),
    P([
      [0.0, 0.17, 0.03],
      [-0.06, 0.34, 0.02],
      [-0.16, 0.43, 0.009],
    ]),
    P([
      [-0.08, 0.15, 0.028],
      [-0.2, 0.3, 0.018],
      [-0.32, 0.35, 0.008],
    ]),
    P([
      [-0.16, 0.1, 0.025],
      [-0.3, 0.2, 0.016],
      [-0.42, 0.2, 0.008],
    ]),
    S(0.2, -0.12, 0.26, -0.14, 0.02, 0.014),
    S(0.2, 0.12, 0.26, 0.14, 0.02, 0.014),
  );
  let f = max(shell, sc(legs, 0.86));
  f = cutLine(f, 0.42, -0.285, 0.52, -0.29, 0.014, 0.92);
  f = cutLine(f, 0.42, 0.285, 0.52, 0.29, 0.014, 0.92);
  f = eyeCut(f, 0.3, -0.2, 0.02, 0.92);
  f = eyeCut(f, 0.3, 0.2, 0.02, 0.92);
  return f;
})();

/* ================= 58-61 · eels & lamprey ================= */

const A58: F = (() => {
  const nodes: [number, number, number][] = [];
  const N = 11;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = 0.4 - t * 0.98;
    const y = -0.04 + Math.sin(t * 7.2 + 0.4) * 0.13 * (0.45 + 0.55 * t);
    nodes.push([x, y, 0.052 - 0.032 * t]);
  }
  const body = shaded(
    max(
      P(nodes),
      P(
        nodes.map(
          ([x, y, r]) =>
            [x, y - r * 1.15, r * 0.34] as [number, number, number],
        ),
      ),
      Tri([0.42, -0.08], [0.6, -0.06], [0.48, -0.2]),
      S(0.42, -0.05, 0.62, -0.08, 0.034, 0.011),
      S(0.42, -0.01, 0.6, 0.05, 0.03, 0.01),
    ),
    -0.2,
    0.34,
    0.98,
    0.5,
  );
  return eyeCut(body, 0.46, -0.065, 0.018);
})();

const A59: F = (() => {
  const nodes: [number, number, number][] = [
    [0.42, -0.04, 0.09],
    [0.3, -0.05, 0.12],
    [0.14, 0.0, 0.125],
    [-0.04, 0.11, 0.11],
    [-0.22, 0.1, 0.09],
    [-0.38, 0.0, 0.07],
    [-0.52, 0.05, 0.05],
    [-0.62, 0.16, 0.02],
  ];
  const body = shaded(
    max(
      P(nodes),
      P(
        nodes
          .slice(0, -1)
          .map(
            ([x, y, r]) =>
              [x, y - r * 1.12, r * 0.3] as [number, number, number],
          ),
      ),
      S(0.36, -0.1, 0.62, -0.1, 0.055, 0.018),
      S(0.36, 0.02, 0.6, 0.07, 0.05, 0.016),
    ),
    -0.18,
    0.38,
    0.98,
    0.52,
  );
  const mottled = patternOn(body, -0.05, 0.02, 0.45, 0.22, {
    n: 7,
    strength: 0.28,
    width: 0.18,
    dir: 'e',
    curve: 0.4,
  });
  return eyeCut(mottled, 0.44, -0.075, 0.02);
})();

const A60: F = (() => {
  const neck: [number, number, number][] = [
    [-0.2, 0.46, 0.07],
    [-0.18, 0.34, 0.06],
    [-0.11, 0.18, 0.055],
    [-0.05, 0.02, 0.05],
    [-0.01, -0.14, 0.048],
    [0.06, -0.28, 0.052],
    [0.14, -0.36, 0.055],
  ];
  const body = shaded(
    max(
      P(neck),
      P(
        neck
          .slice(1)
          .map(
            ([x, y, r]) =>
              [x - r * 0.9, y, r * 0.28] as [number, number, number],
          ),
      ),
      E(-0.18, 0.44, 0.24, 0.06, 2),
      E(-0.3, 0.42, 0.04, 0.02),
      E(-0.05, 0.4, 0.035, 0.018),
      E(0.02, 0.45, 0.03, 0.016),
      E(-0.37, 0.46, 0.025, 0.014),
    ),
    -0.4,
    0.72,
    0.92,
    0.45,
  );
  const rings = patternOn(body, -0.06, 0.05, 0.16, 0.5, {
    n: 16,
    strength: 0.28,
    width: 0.2,
    dir: 'h',
  });
  return eyeCut(
    cutLine(rings, 0.16, -0.39, 0.22, -0.365, 0.006, 0.55),
    0.15,
    -0.35,
    0.018,
  );
})();

const A61: F = (() => {
  const nodes: [number, number, number][] = [
    [0.36, 0.03, 0.1],
    [0.22, 0.01, 0.1],
    [0.06, -0.05, 0.09],
    [-0.12, -0.04, 0.08],
    [-0.28, 0.03, 0.07],
    [-0.44, 0.05, 0.055],
    [-0.56, 0.0, 0.035],
    [-0.65, -0.04, 0.012],
  ];
  const body = shaded(
    max(
      P(nodes),
      P([
        [-0.5, 0.02, 0.02],
        [-0.6, 0.1, 0.03],
        [-0.64, 0.02, 0.006],
      ]),
      Q(0.0, -0.11, -0.3, -0.0, -0.58, -0.02, 0.025, 0.008),
      E(0.5, 0.03, 0.085, 0.095, 1.9),
    ),
    -0.1,
    0.24,
    0.98,
    0.52,
  );
  const f = max(body, sc(ring(0.5, 0.03, 0.075, 0.085, 0.012), 0.8));
  const g = max(
    E(0.22, -0.035, 0.017, 0.017),
    E(0.26, -0.015, 0.017, 0.017),
    E(0.29, 0.005, 0.017, 0.017),
    E(0.31, 0.028, 0.017, 0.017),
    E(0.32, 0.052, 0.017, 0.017),
    E(0.32, 0.077, 0.017, 0.017),
    E(0.3, 0.1, 0.017, 0.017),
  );
  const f2: F = (x, y) => f(x, y) * (1 - 0.9 * g(x, y) * clamp01(f(x, y)));
  const teeth = max(
    ring(0.5, 0.03, 0.045, 0.052, 0.008),
    E(0.5, 0.03, 0.02, 0.024),
  );
  const f3: F = (x, y) => f2(x, y) * (1 - 0.75 * clamp01(teeth(x, y)));
  return eyeCut(f3, 0.38, -0.035, 0.018);
})();

/* ================= 62-69 · jellies, echinoderms & molluscs ================= */

const A62: F = jelly({
  cy: -0.16,
  rx: 0.3,
  ry: 0.31,
  rim: 0.46,
  depth: 0.5,
  p: 2.3,
  stripes: { n: 5, dir: 'h', strength: 0.22, width: 0.12 },
  fringe: 8,
  fringeLen: 0.1,
  tentacles: 5,
  tentLen: 0.18,
  tentThick: 0.011,
  tentWave: 0.04,
  arms: 4,
  armLen: 0.24,
  armThick: 0.024,
  armWave: 0.05,
  glow: 0.28,
});

const A63: F = jelly({
  cy: -0.06,
  rx: 0.24,
  ry: 0.24,
  rim: 0.42,
  depth: 0.48,
  p: 2.1,
  spots: { cols: 5, rows: 5, size: 0.024, strength: 0.42, mode: 'light' },
  fringe: 7,
  fringeLen: 0.09,
  tentacles: 4,
  tentLen: 0.14,
  tentThick: 0.011,
  tentWave: 0.035,
  arms: 4,
  armLen: 0.17,
  armThick: 0.018,
  armWave: 0.04,
  glow: 0.3,
});

const A64: F = jelly({
  cy: -0.1,
  rx: 0.23,
  ry: 0.2,
  rim: 0.4,
  depth: 0.5,
  rings: [
    [0, -0.03, 0.11, 0.08],
    [0, -0.03, 0.055, 0.04],
  ],
  fringe: 6,
  fringeLen: 0.07,
  tentacles: 6,
  tentLen: 0.3,
  tentThick: 0.014,
  tentWave: 0.06,
  arms: 3,
  armLen: 0.2,
  armThick: 0.02,
  armWave: 0.05,
  glow: 0.55,
});

const A65: F = (() => {
  const angles = [-84, -12, 62, 130, 204];
  const arms: F[] = [E(0, 0.0, 0.14, 0.12, 1.9)];
  for (const deg of angles) {
    const a = (deg * Math.PI) / 180;
    const tx = Math.cos(a) * 0.46;
    const ty = Math.sin(a) * 0.36;
    arms.push(
      P([
        [0, 0, 0.11],
        [tx * 0.45, ty * 0.45, 0.075],
        [tx, ty, 0.024],
      ]),
      E(tx, ty, 0.035, 0.03),
    );
  }
  const star = shaded(max(...arms), -0.34, 0.68, 1.0, 0.5);
  return spotsOn(star, 0, 0, 0.45, 0.36, {
    cols: 9,
    rows: 8,
    size: 0.018,
    strength: 0.4,
    mode: 'light',
  });
})();

const A66: F = (() => {
  const nodes: [number, number, number][] = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const a = 0.7 - (1 - t) * Math.PI * 2 * 1.45;
    const r = 0.035 + 0.235 * Math.pow(t, 1.35);
    nodes.push([
      -0.1 + Math.cos(a) * r,
      -0.04 + Math.sin(a) * r,
      0.016 + 0.062 * t,
    ]);
  }
  const shell = shaded(
    max(P(nodes), sc(ring(0.07, 0.11, 0.075, 0.085, 0.02), 0.72)),
    -0.38,
    0.5,
    0.98,
    0.5,
  );
  const head = shaded(
    max(
      E(0.2, 0.16, 0.115, 0.09, 1.8),
      E(0.18, 0.09, 0.135, 0.06, 1.8),
      P([
        [0.3, 0.17, 0.022],
        [0.46, 0.2, 0.012],
        [0.6, 0.16, 0.006],
      ]),
      P([
        [0.3, 0.19, 0.022],
        [0.46, 0.27, 0.012],
        [0.58, 0.3, 0.006],
      ]),
      P([
        [0.29, 0.21, 0.022],
        [0.42, 0.34, 0.012],
        [0.5, 0.42, 0.006],
      ]),
      P([
        [0.26, 0.22, 0.02],
        [0.34, 0.38, 0.011],
        [0.36, 0.46, 0.006],
      ]),
      P([
        [0.24, 0.22, 0.02],
        [0.26, 0.36, 0.011],
        [0.24, 0.44, 0.006],
      ]),
      P([
        [0.2, 0.23, 0.02],
        [0.16, 0.36, 0.011],
        [0.1, 0.42, 0.006],
      ]),
    ),
    0.05,
    0.3,
    0.96,
    0.5,
  );
  return eyeCut(max(shell, sc(head, 0.95)), 0.24, 0.13, 0.02);
})();

const A67: F = (() => {
  const ax = -0.3;
  const ay = 0.17;
  const a0 = -1.72;
  const a1 = 0.38;
  const R = 0.62;
  const ribs = 9;
  const shellF: F = (x, y) => {
    const dx = x - ax;
    const dy = y - ay;
    const r = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    if (ang < a0 - 0.04 || ang > a1 + 0.04) return 0;
    const edge = clamp01(Math.min((ang - a0) * 8, (a1 - ang) * 8));
    const radial = clamp01((R - r) * 12 + 0.35);
    if (r > R + 0.03 || r < 0.03) return 0;
    const u = (ang - a0) / (a1 - a0);
    const rib = 0.68 + 0.32 * Math.abs(Math.sin(u * Math.PI * ribs));
    const taper = 1 - 0.22 * (r / R);
    const rim = r > R - 0.05 ? 1.08 : 1;
    const n = clamp01((y - (ay - R)) / (2 * R));
    return clamp01(radial * edge * rib * taper * rim * (1.0 - 0.5 * n));
  };
  const eyeDots = max(
    E(0.02, -0.12, 0.016, 0.016),
    E(0.1, -0.22, 0.016, 0.016),
    E(-0.06, -0.3, 0.016, 0.016),
    E(0.0, 0.06, 0.016, 0.016),
    E(0.16, -0.03, 0.016, 0.016),
  );
  const withDots: F = (x, y) => shellF(x, y) * (1 - 0.72 * eyeDots(x, y));
  const hinge = max(
    E(-0.27, 0.14, 0.05, 0.035, 1.8),
    Tri([-0.3, 0.18], [-0.4, 0.22], [-0.3, 0.08]),
    Tri([-0.28, 0.1], [-0.22, 0.02], [-0.24, 0.12]),
  );
  return max(withDots, sc(hinge, 0.8));
})();

const A68: F = (() => {
  const tail = Q(0.12, 0.0, -0.25, -0.13, -0.62, 0.06, 0.075, 0.008);
  const membrane = sc(
    max(
      Q(0.06, -0.08, -0.28, -0.22, -0.56, 0.01, 0.04, 0.008),
      Q(0.06, 0.08, -0.28, 0.04, -0.56, 0.08, 0.035, 0.007),
    ),
    0.55,
  );
  const body = shaded(
    max(
      E(0.28, 0.0, 0.17, 0.145, 2.05),
      E(0.1, 0.05, 0.05, 0.03, 1.8),
      tail,
      membrane,
    ),
    -0.14,
    0.28,
    1.0,
    0.55,
  );
  return eyeCut(
    cutLine(body, 0.37, 0.045, 0.43, 0.035, 0.008, 0.55),
    0.34,
    -0.035,
    0.024,
  );
})();

const A69: F = (() => {
  const mantle = shaded(
    max(
      E(-0.12, 0.0, 0.34, 0.16, 2.2),
      sc(
        sub(E(-0.12, 0.0, 0.39, 0.2, 2.2), E(-0.12, 0.0, 0.33, 0.14, 2.2)),
        0.72,
      ),
      E(0.2, 0.02, 0.1, 0.09, 1.9),
    ),
    -0.2,
    0.4,
    0.98,
    0.52,
  );
  const striped = patternOn(mantle, -0.14, 0.0, 0.33, 0.15, {
    n: 5,
    dir: 'h',
    strength: 0.44,
    width: 0.2,
  });
  const arms = max(
    P([
      [0.3, 0.0, 0.032],
      [0.42, -0.04, 0.02],
      [0.54, -0.02, 0.008],
    ]),
    P([
      [0.3, 0.02, 0.032],
      [0.44, 0.02, 0.02],
      [0.58, 0.03, 0.008],
    ]),
    P([
      [0.3, 0.05, 0.032],
      [0.42, 0.09, 0.02],
      [0.54, 0.12, 0.008],
    ]),
    P([
      [0.28, 0.07, 0.03],
      [0.38, 0.15, 0.018],
      [0.46, 0.23, 0.008],
    ]),
    P([
      [0.28, 0.05, 0.026],
      [0.42, 0.12, 0.015],
      [0.56, 0.17, 0.011],
      [0.62, 0.15, 0.024],
    ]),
    P([
      [0.27, 0.03, 0.024],
      [0.42, 0.06, 0.014],
      [0.6, 0.08, 0.01],
      [0.65, 0.06, 0.022],
    ]),
  );
  return eyeCut(max(striped, sc(arms, 0.88)), 0.2, 0.0, 0.024);
})();

/* ================= 70-79 · reef & river fish ================= */

const A70: F = fish({
  cx: 0.02,
  cy: 0.01,
  rx: 0.3,
  ry: 0.26,
  p: 2.15,
  spots: { cols: 7, rows: 6, size: 0.022, strength: 0.5, mode: 'dark' },
  tail: { type: 'fan', len: 0.16, spread: 0.12, rays: 4 },
  eye: [0.17, -0.09, 0.024],
  jaw: 0.65,
  parts: [
    Tri([0.14, -0.21], [-0.08, -0.22], [0.02, -0.33]),
    Tri([0.12, 0.22], [-0.08, 0.22], [0.02, 0.31]),
    Tri([0.2, 0.12], [0.08, 0.16], [0.08, 0.07]),
    S(0.26, -0.04, 0.35, -0.1, 0.02, 0.005),
    S(0.19, -0.2, 0.26, -0.3, 0.02, 0.005),
    S(0.0, -0.25, 0.02, -0.36, 0.022, 0.005),
    S(-0.16, -0.2, -0.26, -0.3, 0.022, 0.005),
    S(-0.16, 0.22, -0.25, 0.31, 0.02, 0.005),
    S(0.0, 0.27, 0.02, 0.37, 0.02, 0.005),
    S(0.2, 0.2, 0.28, 0.28, 0.018, 0.005),
  ],
});

const A71: F = fish({
  cx: 0.06,
  cy: 0.0,
  rx: 0.28,
  ry: 0.3,
  stripes: { n: 6, strength: 0.78, width: 0.26, curve: 0.2 },
  tail: { type: 'fan', len: 0.17, spread: 0.15, rays: 5 },
  eye: [0.15, -0.09, 0.022],
  parts: [
    Q(0.24, -0.22, -0.02, -0.6, -0.42, -0.36, 0.05, 0.012),
    Q(0.15, -0.26, -0.1, -0.54, -0.44, -0.24, 0.038, 0.01),
    Q(0.2, 0.22, -0.02, 0.56, -0.4, 0.33, 0.046, 0.012),
    Q(0.12, 0.25, -0.1, 0.5, -0.42, 0.22, 0.036, 0.01),
    P([
      [0.3, 0.12, 0.02],
      [0.22, 0.32, 0.012],
      [0.06, 0.46, 0.005],
    ]),
    P([
      [0.26, 0.14, 0.018],
      [0.14, 0.3, 0.011],
      [-0.02, 0.42, 0.005],
    ]),
  ],
});

const A72: F = fish({
  cx: 0.02,
  cy: 0.02,
  rx: 0.43,
  ry: 0.12,
  p: 1.95,
  snout: [0.28, -0.005, 0.18],
  stripes: { n: 12, strength: 0.4, width: 0.16, curve: 0.2 },
  tail: { type: 'crescent', len: 0.24, spread: 0.23 },
  eye: [0.27, -0.03, 0.02],
  parts: [
    Q(0.14, -0.1, 0.05, -0.34, -0.08, -0.38, 0.035, 0.01),
    Tri([0.14, -0.095], [-0.12, -0.09], [0.04, -0.38]),
    Tri([0.26, 0.08], [0.1, 0.1], [0.12, 0.2]),
    Tri([0.16, 0.11], [-0.04, 0.09], [-0.02, 0.18]),
    Tri([-0.1, 0.1], [-0.22, 0.06], [-0.2, 0.15]),
  ],
});

const A73: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.42,
  ry: 0.06,
  p: 2.4,
  snout: [0.25, 0.0, 0.45],
  stripes: { n: 10, strength: 0.26, width: 0.18, curve: 0.4 },
  tail: { type: 'fork', len: 0.15, spread: 0.09 },
  eye: [0.34, -0.018, 0.017],
  jaw: 0.5,
  parts: [
    S(0.38, 0.015, 0.6, 0.03, 0.014, 0.005),
    Tri([-0.1, -0.06], [-0.26, -0.045], [-0.2, -0.12]),
    Tri([-0.08, 0.06], [-0.24, 0.045], [-0.19, 0.115]),
    Tri([0.16, 0.05], [0.06, 0.06], [0.08, 0.1]),
  ],
});

const A74: F = fish({
  cx: 0,
  cy: 0.0,
  rx: 0.3,
  ry: 0.18,
  p: 2.05,
  stripes: { n: 4, strength: 0.7, width: 0.24, curve: 0.3, phase: 0.1 },
  tail: { type: 'fork', len: 0.18, spread: 0.14 },
  eye: [0.16, -0.05, 0.024],
  jaw: 0.6,
  parts: [
    Tri([0.08, -0.15], [-0.08, -0.14], [0.0, -0.3]),
    Tri([-0.02, 0.17], [-0.16, 0.14], [-0.1, 0.25]),
    Tri([0.2, 0.07], [0.1, 0.1], [0.08, 0.03]),
    sc(S(0.27, 0.08, 0.35, 0.16, 0.01, 0.005), 0.8),
  ],
});

const A75: F = fish({
  cx: 0,
  cy: 0,
  rx: 0.46,
  ry: 0.065,
  p: 2.3,
  stripes: { n: 2, dir: 'h', strength: 0.55, width: 0.28 },
  tail: { type: 'fork', len: 0.15, spread: 0.09 },
  eye: [0.31, -0.018, 0.017],
  parts: [
    Tri([-0.16, -0.05], [-0.28, -0.045], [-0.22, -0.11]),
    Tri([-0.14, 0.05], [-0.27, 0.04], [-0.21, 0.105]),
    Tri([0.16, 0.045], [0.08, 0.055], [0.1, 0.09]),
  ],
});

const A76: F = fish({
  cx: 0,
  cy: 0.01,
  rx: 0.39,
  ry: 0.125,
  p: 2.05,
  spots: { cols: 8, rows: 4, size: 0.02, strength: 0.45, mode: 'dark' },
  stripes: { n: 2, dir: 'h', strength: 0.2, width: 0.14 },
  tail: { type: 'fork', len: 0.19, spread: 0.13 },
  eye: [0.23, -0.03, 0.022],
  parts: [
    Tri([0.08, -0.11], [-0.08, -0.1], [-0.02, -0.22]),
    Tri([-0.02, 0.12], [-0.18, 0.09], [-0.12, 0.2]),
    Tri([0.25, 0.055], [0.14, 0.08], [0.12, 0.02]),
    sc(S(0.33, 0.08, 0.39, 0.14, 0.008, 0.004), 0.8),
  ],
});

const A77: F = fish({
  cx: 0.08,
  cy: 0,
  rx: 0.25,
  ry: 0.28,
  stripes: { n: 4, strength: 0.5, width: 0.22, curve: 0.25, dir: 'e' },
  tail: { type: 'veil', len: 0.34, spread: 0.22, web: 0.4 },
  eye: [0.14, -0.085, 0.021],
  parts: [
    Q(0.2, -0.2, -0.02, -0.62, -0.46, -0.38, 0.042, 0.01),
    Q(0.08, -0.24, -0.16, -0.52, -0.5, -0.2, 0.032, 0.008),
    Q(0.18, 0.21, -0.02, 0.6, -0.46, 0.36, 0.04, 0.01),
    Q(0.06, 0.23, -0.16, 0.5, -0.48, 0.2, 0.03, 0.008),
    P([
      [0.3, 0.12, 0.018],
      [0.2, 0.34, 0.011],
      [0.0, 0.46, 0.005],
    ]),
    P([
      [0.26, 0.14, 0.016],
      [0.1, 0.3, 0.01],
      [-0.1, 0.4, 0.005],
    ]),
  ],
});

const A78: F = fish({
  cx: 0.04,
  cy: 0.0,
  rx: 0.3,
  ry: 0.31,
  stripes: { n: 7, strength: 0.5, width: 0.2, curve: 0.15 },
  tail: { type: 'fan', len: 0.14, spread: 0.14, rays: 4 },
  eye: [0.17, -0.06, 0.026],
  jaw: 0.3,
  parts: [
    Q(0.24, -0.23, 0.02, -0.5, -0.36, -0.3, 0.045, 0.015),
    Q(0.22, 0.24, 0.02, 0.5, -0.36, 0.3, 0.045, 0.015),
    Tri([0.22, 0.06], [0.12, 0.1], [0.1, 0.02]),
  ],
});

const A79: F = fish({
  cx: 0.02,
  cy: 0.01,
  rx: 0.33,
  ry: 0.24,
  p: 2.05,
  spots: { cols: 7, rows: 5, size: 0.02, strength: 0.4, mode: 'light' },
  stripes: { n: 5, strength: 0.22, width: 0.16, curve: 0.5 },
  tail: { type: 'fan', len: 0.17, spread: 0.15, rays: 4 },
  eye: [0.19, -0.07, 0.024],
  parts: [
    Tri([0.2, -0.19], [0.05, -0.22], [0.15, -0.34]),
    Tri([0.04, -0.22], [-0.14, -0.18], [-0.08, -0.32]),
    Tri([-0.02, 0.23], [-0.2, 0.18], [-0.14, 0.32]),
    Tri([0.26, 0.08], [0.15, 0.13], [0.1, 0.04]),
    sc(E(0.13, -0.18, 0.035, 0.025, 1.8), 0.9),
  ],
  post: (x, y, v) => (Math.hypot(x - 0.13, y + 0.18) < 0.03 ? v * 0.25 : v),
});

/* ================= registry & sampling ================= */

const ARTISTS: F[] = [
  A0,
  A1,
  A2,
  A3,
  A4,
  A5,
  A6,
  A7,
  A8,
  A9,
  A10,
  A11,
  A12,
  A13,
  A14,
  A15,
  A16,
  A17,
  A18,
  A19,
  A20,
  A21,
  A22,
  A23,
  A24,
  A25,
  A26,
  A27,
  A28,
  A29,
  A30,
  A31,
  A32,
  A33F,
  A34F,
  A35F,
  A36F,
  A37F,
  A38F,
  A39,
  A40,
  A41,
  A42,
  A43,
  A44,
  A45,
  A46,
  A47,
  A48,
  A49,
  A50,
  A51,
  A52,
  A53,
  A54,
  A55,
  A56,
  A57,
  A58,
  A59,
  A60,
  A61,
  A62,
  A63,
  A64,
  A65,
  A66,
  A67,
  A68,
  A69,
  A70,
  A71,
  A72,
  A73,
  A74,
  A75,
  A76,
  A77,
  A78,
  A79,
];

export const ASCII_SPECIES_COUNT = ARTISTS.length;

const rowCache = new Map<number, string[]>();

/** Sample one species' anatomical field into plain ASCII rows. */
export function asciiRows(sp: number): string[] {
  const idx = ((sp % ARTISTS.length) + ARTISTS.length) % ARTISTS.length;
  const hit = rowCache.get(idx);
  if (hit) return hit;
  const f = ARTISTS[idx];
  const rows: string[] = [];
  for (let r = 0; r < ASCII_ROWS; r++) {
    const y = (((r + 0.5) / ASCII_ROWS) * 2 - 1) * YM;
    let line = '';
    for (let c = 0; c < ASCII_COLS; c++) {
      const x = (((c + 0.5) / ASCII_COLS) * 2 - 1) * XM;
      const v = f(x, y);
      if (v < 0.045) {
        line += ' ';
        continue;
      }
      const level = Math.min(
        ASCII_RAMP.length - 1,
        Math.max(1, Math.round(Math.pow(v, 0.92) * (ASCII_RAMP.length - 1))),
      );
      line += ASCII_RAMP[level];
    }
    rows.push(line.replace(/\s+$/, ''));
  }
  rowCache.set(idx, rows);
  return rows;
}
