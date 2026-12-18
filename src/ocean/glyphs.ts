/*
 * Live ASCII animation. Creatures are drawn as text every frame, one glyph at
 * a time, so tails, flukes, tentacles and fronds really move instead of a
 * picture being slid around the screen.
 */
import { ARTS, artSize, mirrorRows } from './arts';

export const ADVANCE = 0.6; // monospace advance as a fraction of font size
export const LINE = 1.12; // line height as a fraction of font size
export const MONO =
  '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

export interface GlyphState {
  /** Body beat phase in radians. */
  beat: number;
  /** Seconds, for slow secondary motion. */
  t: number;
  /** 0..1 strength for each alternate pose. */
  flare: number;
  puff: number;
  contract: number;
  /** Extra motion strength (startled animals beat harder). */
  effort: number;
}

const mirrored = new Map<string[], string[]>();
function mirrorOf(rows: string[]): string[] {
  let m = mirrored.get(rows);
  if (!m) {
    m = mirrorRows(rows);
    mirrored.set(rows, m);
  }
  return m;
}

const TAU = Math.PI * 2;
const wrap = (p: number) => ((p % TAU) + TAU) % TAU;

/** Choose the hand-drawn frame for this moment. */
export function pickFrame(sp: number, s: GlyphState): string[] {
  const art = ARTS[sp];
  const alt = art.alt;
  if (alt?.puff && s.puff > 0.35) return alt.puff;
  if (alt?.flare && s.flare > 0.35) return alt.flare;
  if (alt?.contract && s.contract > 0.45) return alt.contract;
  const n = art.frames.length;
  if (n === 1) return art.frames[0];
  // Two-frame pulses/strokes hold the relaxed pose longer than the stroke.
  const p = wrap(s.beat) / TAU;
  if (n === 2) return art.frames[p < 0.58 ? 0 : 1];
  return art.frames[Math.floor(p * n) % n];
}

/**
 * Per-glyph displacement in cell units for a right-facing creature.
 * u: 0 = tail end .. 1 = head; v: 0 = top .. 1 = bottom.
 */
function displace(
  sp: number,
  c: number,
  r: number,
  cols: number,
  rows: number,
  s: GlyphState,
): [number, number] {
  const art = ARTS[sp];
  const amp = (art.amp ?? 1) * (1 + s.effort * 0.6);
  const u = cols > 1 ? c / (cols - 1) : 0;
  const v = rows > 1 ? r / (rows - 1) : 0;
  switch (art.anim) {
    case 'tail': {
      // Lateral body wave seen from the side: the tail fin sweeps (closing in
      // and out) with a small travelling flex through the rear body.
      const k = Math.pow(Math.max(0, 1 - u * 1.6), 2);
      const dx = Math.sin(s.beat) * 0.55 * amp * k;
      const dy = Math.sin(s.beat - u * 3.2) * 0.22 * amp * k;
      return [dx, dy];
    }
    case 'fluke': {
      // Up-and-down beat of the tail stock, strongest at the flukes.
      const k = Math.pow(Math.max(0, 1 - u * 2.1), 1.6);
      const body = Math.sin(s.beat - u * 2.6) * 0.12 * amp;
      return [0, Math.sin(s.beat) * 0.95 * amp * k + body];
    }
    case 'wave': {
      // Travelling wave from head to tail, growing toward the tail.
      const k = 0.25 + 0.75 * (1 - u);
      return [0, Math.sin(s.beat - u * TAU * 1.35) * 0.75 * amp * k];
    }
    case 'sway': {
      const from = art.from ?? 0;
      if (r < from) return [0, 0];
      const depth = (r - from + 1) / Math.max(1, rows - from);
      const dx =
        Math.sin(s.beat * 0.5 + s.t * 0.7 - (r - from) * 0.75) *
        0.9 *
        amp *
        depth;
      return [dx, 0];
    }
    case 'reed': {
      const k = Math.pow(1 - v, 1.4);
      return [Math.sin(s.t * 1.1 + v * 2.2) * 1.4 * amp * k, 0];
    }
    case 'legs':
      return [0, r >= rows - 1 ? 0 : Math.sin(s.beat * 2) * 0.06];
    default:
      return [0, 0];
  }
}

export interface DrawOpts {
  sp: number;
  font: number;
  /** Facing: +1 right, -1 left. */
  face: 1 | -1;
  alpha: number;
  state: GlyphState;
}

/** Draw the creature centred on the current transform origin. */
export function drawCreature(ctx: CanvasRenderingContext2D, o: DrawOpts) {
  const frame = pickFrame(o.sp, o.state);
  const rows = o.face < 0 ? mirrorOf(frame) : frame;
  const { cols, rows: rowCount } = artSize(o.sp);
  const cw = o.font * ADVANCE;
  const lh = o.font * LINE;
  const ox = -(cols * cw) / 2;
  const oy = -(rowCount * lh) / 2 + (rowCount - frame.length) * lh * 0.5;
  const fw = frame[0]?.length ?? cols;
  const padX = (cols - fw) / 2;
  ctx.font = `600 ${o.font.toFixed(2)}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = o.alpha;
  for (let r = 0; r < rows.length; r++) {
    const line = rows[r];
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (ch === ' ') continue;
      // Displacement is computed in right-facing coordinates.
      const srcC = o.face < 0 ? line.length - 1 - c : c;
      const [dx, dy] = displace(o.sp, srcC, r, fw, rows.length, o.state);
      const x = ox + (padX + c + 0.5 + dx * o.face) * cw;
      const y = oy + (r + 0.5 + dy) * lh;
      ctx.fillText(ch, x, y);
    }
  }
}

export function creatureBox(sp: number, font: number) {
  const { cols, rows } = artSize(sp);
  return { w: cols * font * ADVANCE, h: rows * font * LINE, cols, rows };
}

export { ARTS };
