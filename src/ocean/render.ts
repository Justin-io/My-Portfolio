/*
 * Pure-ASCII rendering helpers for OceanBackdrop.
 *
 * Sprites are typed glyphs (no raster source, no image loading). Every one of
 * the 80 species has its own idle quirk pose, on top of its gait, and a small
 * ASCII accent vocabulary (bubbles, spout, ink, sand, glow, spray).
 */
import {
  asciiRows,
  ASCII_COLS,
  ASCII_ROWS,
  ASCII_RAMP,
  ASCII_ASPECT,
} from './arts';
import type { Profile } from './life';

export const CELL_W = 4.1;
export const CELL_H = 4.9;
export const SPRITE_FONT = 6.83;
export const SPRITE_W = ASCII_COLS * CELL_W;
export const SPRITE_H = ASCII_ROWS * CELL_H;
export const SPRITE_ASPECT = ASCII_ASPECT;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const frac = (n: number) => n - Math.floor(n);
const rnd = (i: number, k = 0) =>
  frac(Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453);

/** Paint one species' ASCII grid into a cached-size canvas. Glyphs only. */
export function makeAsciiSprite(sp: number, scale: number): HTMLCanvasElement {
  const rows = asciiRows(sp);
  const c = document.createElement('canvas');
  c.width = Math.ceil(SPRITE_W * scale);
  c.height = Math.ceil(SPRITE_H * scale);
  const x = c.getContext('2d')!;
  x.scale(scale, scale);
  x.font = `600 ${SPRITE_FONT}px "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (let r = 0; r < rows.length; r++) {
    const line = rows[r];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === ' ' || ch === '.') continue;
      const lvl = ASCII_RAMP.indexOf(ch);
      if (lvl <= 0) continue;
      const shade = 0.34 + 0.66 * (lvl / (ASCII_RAMP.length - 1));
      x.fillStyle = `rgba(246,246,248,${shade.toFixed(3)})`;
      x.fillText(ch, col * CELL_W + CELL_W / 2, r * CELL_H + CELL_H / 2 + 0.2);
    }
  }
  return c;
}

export interface QuirkPose {
  /** Upward draw offset in CSS px. */
  lift: number;
  sx: number;
  sy: number;
  /** Extra screen-space pitch in radians (positive = nose down). */
  pitch: number;
  /** 0..1 accent event strengths, driven by the species' own quirk clock. */
  sand: number;
  splash: number;
  glow: number;
  /** Multiplier applied to this species' forward speed. */
  speed: number;
}

/** Each species' dedicated idle habit, sampled deterministically at time t. */
export function quirkPose(meta: Profile, t: number, h: number): QuirkPose {
  const q = t * meta.quirkHz * Math.PI * 2;
  const amp = meta.quirkAmp;
  const p: QuirkPose = {
    lift: 0,
    sx: 1,
    sy: 1,
    pitch: 0,
    sand: 0,
    splash: 0,
    glow: 0,
    speed: 1,
  };
  const s = Math.sin(q);
  switch (meta.quirk) {
    case 'graze': {
      const g = Math.pow(Math.max(0, s), 4);
      p.pitch += 0.34 * g;
      p.lift -= 5 * g;
      p.speed *= 1 - 0.58 * g;
      break;
    }
    case 'skim': {
      p.speed *= 0.85 + 0.35 * s;
      p.lift += Math.sin(q * 0.5) * 4;
      p.splash = Math.pow(0.5 + 0.5 * Math.sin(q * 0.5), 2) * 0.8;
      break;
    }
    case 'leap': {
      const arc = Math.pow(Math.max(0, s), 2.6);
      p.lift = arc * (h * 0.1 + amp * 90);
      p.pitch = -Math.cos(q) * 0.34 * Math.min(1, arc * 2.5);
      p.speed *= 0.7 + 0.45 * (0.5 + 0.5 * Math.sin(q * 2));
      p.splash = arc;
      break;
    }
    case 'strut': {
      const k = Math.pow(0.5 + 0.5 * s, 2);
      p.sy += amp * 2.2 * k;
      p.sx -= amp * 0.62 * k;
      p.pitch += Math.sin(q * 0.5) * 0.03;
      p.speed *= 1 - 0.3 * k;
      p.splash = Math.pow(0.5 + 0.5 * s, 3) * 0.7;
      break;
    }
    case 'hunt': {
      const lunge = Math.pow(Math.max(0, s), 6);
      p.speed *= 0.62 + 1.4 * lunge;
      p.splash = lunge;
      break;
    }
    case 'spout': {
      const blow = Math.pow(0.5 + 0.5 * s, 2);
      p.splash = blow;
      p.glow = blow;
      p.speed *= 1 + 0.1 * s;
      break;
    }
    case 'gulp': {
      const g = Math.pow(Math.max(0, s), 4);
      p.sx += 0.05 * g;
      p.sy += 0.02 * g;
      p.pitch += 0.08 * g;
      p.speed *= 1 - 0.35 * g;
      break;
    }
    case 'perch': {
      const rest = s > 0 ? smoothstep((s - 0.05) / 0.4) : 0;
      const burst = Math.pow(Math.max(0, -s), 2);
      p.speed *= 0.06 + 0.94 * (1 - rest) * (0.55 + 0.45 * burst);
      p.pitch += 0.05 * rest;
      p.sand = rest * 0.35;
      break;
    }
    case 'synchro': {
      p.lift += s * amp * 22;
      p.sy += 0.02 * s;
      p.speed *= 0.88 + 0.2 * Math.sin(q + 1.2);
      break;
    }
    case 'stride': {
      const st = 0.5 + 0.5 * s;
      p.lift += -Math.cos(q) * amp * 30;
      p.pitch += -Math.cos(q) * 0.16;
      p.speed *= 0.6 + 0.8 * st;
      p.sy += 0.03 * s;
      p.sand = 0.3 * (0.5 + 0.5 * Math.sin(q * 0.5));
      break;
    }
    case 'bob': {
      p.lift += s * amp * 48;
      p.pitch += Math.sin(q + 0.9) * 0.08;
      p.speed *= 0.82 + 0.24 * Math.sin(q * 0.5 + 1);
      break;
    }
    case 'wave': {
      p.speed *= 0.82 + 0.32 * s;
      p.lift += Math.sin(q * 1.5) * amp * 10;
      p.sand = 0.16 + 0.14 * Math.max(0, s);
      break;
    }
    case 'emerge': {
      const em = 0.5 + 0.5 * s;
      p.lift += -(1 - em) * amp * 55;
      p.speed *= 0.3 + 0.7 * em;
      p.sand = (1 - em) * 0.6;
      break;
    }
    case 'pulsate': {
      const dp = Math.pow(0.5 + 0.5 * Math.sin(q * 2 + 0.5), 3);
      p.sy += 0.035 * dp;
      p.sx -= 0.02 * dp;
      p.glow = 0.5 + 0.5 * Math.sin(q);
      break;
    }
    case 'glow': {
      p.glow = Math.pow(0.5 + 0.5 * s, 2);
      p.lift += Math.sin(q * 0.5) * 6;
      break;
    }
    case 'flip': {
      const fl = Math.pow(Math.max(0, s), 3);
      p.pitch += fl * 1.0;
      p.lift += fl * 12;
      p.speed *= 1 - 0.55 * fl;
      p.splash = fl;
      break;
    }
    case 'dash': {
      const d = Math.pow(Math.max(0, Math.sin(q * 2)), 3);
      p.speed *= 0.18 + 1.5 * d;
      p.pitch += Math.sin(q * 2) * 0.06;
      p.sy += 0.02 * Math.sin(q * 2);
      p.sand = d * 0.25;
      p.glow = 0.25 + 0.75 * d;
      break;
    }
    case 'clap': {
      const c = 0.5 + 0.5 * s;
      p.lift += Math.sin(q - 0.6) * amp * 42 * Math.max(0, c);
      p.sx -= 0.08 * c;
      p.sy += 0.07 * c;
      p.speed *= 0.45 + 1.0 * c;
      p.splash = Math.pow(c, 4);
      p.sand = p.splash * 0.4;
      break;
    }
    case 'reach': {
      const r = 0.5 + 0.5 * s;
      p.sx += 0.07 * r;
      p.sy -= 0.035 * r;
      p.pitch += Math.sin(q + 0.6) * 0.1;
      p.speed *= 0.8 + 0.4 * Math.sin(q);
      break;
    }
    case 'shimmer': {
      p.sy += 0.035 * s;
      p.sx -= 0.02 * s;
      p.pitch += Math.sin(q * 0.5) * 0.05;
      p.speed *= 0.85 + 0.28 * Math.sin(q * 0.5);
      break;
    }
    case 'backJet': {
      const jet = Math.pow(Math.max(0, s), 5);
      p.speed *= 0.3 + 1.6 * jet;
      p.sx += 0.035 * jet;
      p.sy -= 0.02 * jet;
      p.lift += Math.sin(q * 0.5) * 4;
      break;
    }
    case 'burrow': {
      const b = Math.pow(Math.max(0, s), 2.2);
      p.lift += -b * amp * 70;
      p.speed *= 1 - 0.8 * b;
      p.sand = b;
      p.pitch += 0.04 * b;
      break;
    }
    default:
      break;
  }
  return p;
}

/* ---------- ASCII accents (bubbles, spout, ink, sand, glow, spray) ---------- */

const MONO =
  '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

function mark(
  ctx: CanvasRenderingContext2D,
  ch: string,
  x: number,
  y: number,
  size: number,
  alpha: number,
) {
  if (alpha <= 0.006 || size <= 0.5) return;
  ctx.font = `600 ${size.toFixed(1)}px ${MONO}`;
  ctx.fillStyle = `rgba(244,246,250,${clamp(alpha, 0, 0.55).toFixed(3)})`;
  ctx.fillText(ch, x, y);
}

export interface AccentView {
  meta: Profile;
  x: number;
  y: number;
  face: number;
  len: number;
  spriteH: number;
  depth: number;
  /** Fade in/out across the creature's lifetime. */
  life: number;
  t: number;
  qp: QuirkPose;
  ink: number;
  inkX: number;
  inkY: number;
  inkDir: number;
  bury: number;
}

function drawGlowHalo(
  ctx: CanvasRenderingContext2D,
  a: AccentView,
  glowSprite: HTMLCanvasElement,
) {
  const isQuirk = a.meta.quirk === 'glow';
  if (a.meta.accent !== 'glow' && !isQuirk) return;
  const g = isQuirk ? 0.35 + 0.65 * a.qp.glow : 0.55 + 0.35 * a.qp.glow;
  const r = a.len * (isQuirk ? 0.95 : 0.62);
  const cx = a.x;
  const cy = a.y - a.qp.lift;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.2 * g * a.life * (0.45 + 0.55 * a.depth);
  ctx.drawImage(glowSprite, cx - r, cy - r * 0.85, r * 2, r * 1.7);
  ctx.restore();
}

function drawInk(ctx: CanvasRenderingContext2D, a: AccentView) {
  if (a.meta.accent !== 'ink' || a.ink <= 0.005) return;
  const prog = 1 - clamp01(a.ink / 1.3);
  const strength = clamp01(a.ink / 1.1);
  const fade = prog > 0.55 ? clamp01((1 - prog) / 0.45) : 1;
  const fs = clamp(a.len * 0.06, 8, 15);
  const vis = a.life * (0.45 + 0.55 * a.depth);
  const cx = a.inkX - a.inkDir * a.len * (0.12 + 0.34 * prog);
  const cy = a.inkY + Math.sin(a.t * 0.8) * a.len * 0.02;
  const chars = '@%#*o:~.';
  const n = 14;
  for (let i = 0; i < n; i++) {
    const ang = rnd(i, 1) * Math.PI * 2 + prog * 0.7;
    const rad = a.len * (0.08 + 0.28 * rnd(i, 2)) * (0.45 + 0.65 * prog);
    const px = cx + Math.cos(ang) * rad * 1.35;
    const py = cy + Math.sin(ang) * rad * 0.9;
    const ch = chars[i % chars.length];
    mark(
      ctx,
      ch,
      px,
      py,
      fs * (0.7 + 0.55 * rnd(i, 3)),
      vis * 0.36 * strength * fade * (0.5 + 0.5 * rnd(i, 4)),
    );
  }
}

export function drawAccentBehind(
  ctx: CanvasRenderingContext2D,
  a: AccentView,
  glowSprite: HTMLCanvasElement,
) {
  if (a.life <= 0.01) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawGlowHalo(ctx, a, glowSprite);
  drawInk(ctx, a);
  ctx.restore();
}

function drawBubbles(
  ctx: CanvasRenderingContext2D,
  a: AccentView,
  count: number,
  riseScale: number,
  alphaMul: number,
) {
  const dir = a.face >= 0 ? 1 : -1;
  const fs = clamp(a.len * 0.055, 7, 13);
  const vis = a.life * (0.4 + 0.6 * a.depth) * alphaMul;
  const headX = a.x + dir * a.len * 0.28;
  const topY = a.y - a.spriteH * 0.2;
  for (let i = 0; i < count; i++) {
    const period = 2.2 + rnd(i, 1) * 1.9;
    const u = frac((a.t + rnd(i, 2) * period) / period);
    const px =
      headX +
      dir * a.len * 0.06 +
      Math.sin(u * 5.5 + i * 1.9) * a.len * 0.045 +
      (rnd(i, 6) - 0.5) * a.len * 0.05;
    const py = topY + a.spriteH * 0.16 - u * a.len * 0.32 * riseScale;
    const ch = i % 3 === 0 ? 'O' : i % 3 === 1 ? 'o' : '.';
    const size = fs * (0.55 + 0.35 * rnd(i, 4)) * (0.7 + 0.45 * u);
    const alpha =
      vis *
      0.36 *
      Math.sin(Math.PI * clamp01(u * 1.08)) *
      (0.55 + 0.45 * rnd(i, 5));
    mark(ctx, ch, px, py, size, alpha);
  }
}

function drawSpout(ctx: CanvasRenderingContext2D, a: AccentView) {
  const blow = a.qp.splash;
  if (blow <= 0.02) return;
  const dir = a.face >= 0 ? 1 : -1;
  const fs = clamp(a.len * 0.052, 8, 14);
  const vis = a.life * (0.4 + 0.6 * a.depth);
  const hx = a.x + dir * a.len * 0.22;
  const ty = a.y - a.spriteH * 0.2;
  const n = 11;
  for (let i = 0; i < n; i++) {
    const side = (i - (n - 1) / 2) / ((n - 1) / 2);
    const jitter = rnd(i, 3) - 0.5;
    const height =
      blow * a.len * (0.42 + 0.22 * rnd(i, 1)) * (1 - 0.45 * side * side);
    const widen =
      side * a.len * 0.15 * (0.25 + 0.75 * blow) * (0.7 + 0.6 * rnd(i, 2));
    const px = hx + widen + jitter * a.len * 0.03;
    const py =
      ty - height + Math.abs(side) * a.len * 0.05 * (1 - blow) + jitter * 6;
    const ch = i % 3 === 0 ? '*' : i % 3 === 1 ? ':' : '.';
    const alpha = vis * 0.5 * blow * (0.5 + 0.5 * rnd(i, 4));
    mark(ctx, ch, px, py, fs * (0.7 + 0.45 * rnd(i, 4)), alpha);
  }
}

function drawSpray(ctx: CanvasRenderingContext2D, a: AccentView) {
  const sp = a.qp.splash;
  if (sp <= 0.02) return;
  const dir = a.face >= 0 ? 1 : -1;
  const fs = clamp(a.len * 0.05, 7, 12);
  const vis = a.life * (0.4 + 0.6 * a.depth);
  const surface = a.y + a.spriteH * 0.12;
  const cx = a.x + dir * a.len * 0.1;
  for (let i = 0; i < 8; i++) {
    const side = (i - 3.5) / 3.5;
    const rise = sp * a.len * (0.16 + 0.2 * rnd(i, 1));
    const px =
      cx + side * a.len * (0.14 + 0.16 * sp) + Math.sin(a.t * 3 + i) * 3;
    const py =
      surface - rise * (0.55 + 0.45 * (1 - Math.abs(side))) - rnd(i, 2) * 4;
    const ch = i % 3 === 0 ? "'" : i % 3 === 1 ? '.' : ':';
    mark(
      ctx,
      ch,
      px,
      py,
      fs * (0.65 + 0.4 * rnd(i, 3)),
      vis * 0.42 * sp * (0.5 + 0.5 * rnd(i, 4)),
    );
  }
}

function drawSand(ctx: CanvasRenderingContext2D, a: AccentView) {
  const s = Math.max(a.qp.sand, clamp01(a.bury / 1.5));
  if (s <= 0.03) return;
  const dir = a.face >= 0 ? 1 : -1;
  const fs = clamp(a.len * 0.045, 6, 11);
  const vis = a.life * (0.45 + 0.55 * a.depth);
  const bottom = a.y + a.spriteH * 0.34;
  for (let i = 0; i < 10; i++) {
    const phase = frac(a.t * 0.7 + rnd(i, 1));
    const spread =
      (rnd(i, 2) - 0.5) * a.len * (0.42 + 0.25 * s) - dir * a.len * 0.06;
    const lift = phase * a.len * 0.09 * s;
    const px = a.x + spread + Math.sin(a.t * 1.1 + i * 1.7) * a.len * 0.025;
    const py = bottom + (rnd(i, 3) - 0.1) * a.len * 0.07 * (0.5 + s) - lift;
    const ch = i % 3 === 0 ? ':' : i % 2 === 0 ? '.' : '-';
    const alpha = vis * 0.42 * s * (1 - 0.6 * phase) * (0.5 + 0.5 * rnd(i, 4));
    mark(ctx, ch, px, py, fs * (0.6 + 0.4 * rnd(i, 5)), alpha);
  }
}

function drawGlowSparks(ctx: CanvasRenderingContext2D, a: AccentView) {
  const isQuirk = a.meta.quirk === 'glow';
  if (a.meta.accent !== 'glow' && !isQuirk) return;
  const g = isQuirk ? 0.35 + 0.65 * a.qp.glow : 0.55 + 0.35 * a.qp.glow;
  const vis = a.life * (0.45 + 0.55 * a.depth);
  const fs = clamp(a.len * 0.042, 6, 11);
  const cx = a.x;
  const cy = a.y - a.qp.lift;
  for (let i = 0; i < 6; i++) {
    const ang = a.t * (0.35 + rnd(i, 1) * 0.35) + rnd(i, 2) * Math.PI * 2;
    const rad = a.len * (0.28 + 0.2 * rnd(i, 3));
    const px = cx + Math.cos(ang) * rad * 1.15;
    const py = cy + Math.sin(ang) * rad * 0.85;
    const tw = 0.5 + 0.5 * Math.sin(a.t * 2.2 + i * 1.8);
    const ch = i % 3 === 0 ? '*' : i % 3 === 1 ? '+' : '.';
    mark(ctx, ch, px, py, fs * (0.6 + 0.5 * tw), vis * 0.36 * g * tw);
  }
}

export function drawAccentFront(ctx: CanvasRenderingContext2D, a: AccentView) {
  if (a.life <= 0.01) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  switch (a.meta.accent) {
    case 'bubbles':
      drawBubbles(ctx, a, 4, 1, 1);
      break;
    case 'spout':
      drawSpout(ctx, a);
      drawBubbles(ctx, a, 2, 0.7, 0.6);
      break;
    case 'spray':
      drawBubbles(ctx, a, 3, 0.8, 0.7);
      drawSpray(ctx, a);
      break;
    case 'sand':
      drawSand(ctx, a);
      break;
    case 'glow':
      drawGlowSparks(ctx, a);
      break;
    case 'ink':
      drawGlowSparks(ctx, a);
      break;
    default:
      drawGlowSparks(ctx, a);
      break;
  }
  ctx.restore();
}
