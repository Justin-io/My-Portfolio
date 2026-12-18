import { useEffect, useRef } from 'react';
import { life } from '../ocean/life';
import type { Profile } from '../ocean/life';
import { quirkPose, drawAccentBehind, drawAccentFront } from '../ocean/render';
import { drawCreature, creatureBox } from '../ocean/glyphs';
import type { AccentView } from '../ocean/render';

/*
 * 80 hand-typed ASCII sea creatures, animated as live text. Nothing is fetched
 * and nothing is rasterised in advance: every frame, each creature's
 * characters are typed onto the canvas with its own body motion (tail sweeps,
 * fluke beats, travelling eel waves, jelly bells, tentacle sway, stepping
 * legs, flapping wings), plus its gait, idle habit, touch response and accent.
 */

interface Fish {
  sp: number;
  x: number;
  y: number;
  homeY: number;
  dir: 1 | -1;
  face: number;
  depth: number;
  phase: number;
  age: number;
  lifeSpan: number;
  cool: number;
  alert: number;
  freeze: number;
  dart: number;
  curious: number;
  flare: number;
  puff: number;
  ink: number;
  inkX: number;
  inkY: number;
  inkDir: number;
  bury: number;
  vx: number;
  vy: number;
}

interface Ripple {
  x: number;
  y: number;
  age: number;
  life: number;
  maxR: number;
  alpha: number;
  angle: number;
  speed: number;
  tap: boolean;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (v: number) => {
  const t = clamp(v, 0, 1);
  return t * t * (3 - 2 * t);
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) =>
  arr.splice(Math.floor(Math.random() * arr.length), 1)[0];

function shuffledDeck(): number[] {
  const arr = life.map((_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Preferred vertical lane for a species' way of life. */
function laneBand(meta: Profile, height: number): [number, number] {
  if (meta.gait === 'crawl' || meta.gait === 'scuttle' || meta.gait === 'clap')
    return [height * 0.66, height * 0.9];
  if (meta.quirk === 'burrow') return [height * 0.68, height * 0.9];
  if (meta.quirk === 'skim') return [height * 0.08, height * 0.42];
  if (meta.quirk === 'flip') return [height * 0.14, height * 0.52];
  if (meta.gait === 'hover' || meta.gait === 'pulse')
    return [height * 0.22, height * 0.78];
  if (meta.quirk === 'bob') return [height * 0.26, height * 0.76];
  return [height * 0.1, height * 0.88];
}

const isBenthic = (meta: Profile) =>
  meta.gait === 'crawl' || meta.gait === 'scuttle' || meta.gait === 'clap';

function makeRippleSprite(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.016)');
  g.addColorStop(0.58, 'rgba(255,255,255,0.04)');
  g.addColorStop(0.665, 'rgba(255,255,255,0.13)');
  g.addColorStop(0.715, 'rgba(255,255,255,0.42)');
  g.addColorStop(0.77, 'rgba(255,255,255,0.08)');
  g.addColorStop(0.845, 'rgba(255,255,255,0)');
  g.addColorStop(0.905, 'rgba(255,255,255,0.19)');
  g.addColorStop(0.962, 'rgba(255,255,255,0.025)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return c;
}

function makeBlobSprite(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 192;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(96, 96, 0, 96, 96, 96);
  g.addColorStop(0, 'rgba(255,255,255,0.6)');
  g.addColorStop(0.24, 'rgba(255,255,255,0.24)');
  g.addColorStop(0.58, 'rgba(255,255,255,0.065)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 192, 192);
  return c;
}

export function OceanBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const canvas: HTMLCanvasElement = canvasEl;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx: CanvasRenderingContext2D = context;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    let raf = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let fish: Fish[] = [];
    let pending: number[] = [];
    let deck = shuffledDeck();
    let ripples: Ripple[] = [];
    const rippleSprite = makeRippleSprite();
    const blobSprite = makeBlobSprite();

    const pointer = {
      x: -999,
      y: -999,
      vx: 0,
      vy: 0,
      active: 0,
      lastEvent: 0,
    };
    const lastMove = { x: 0, y: 0, t: 0, has: false };

    const sizeScale = () =>
      clamp(w / 1120, 0.58, 1.05) * clamp(h / 850, 0.82, 1.04);

    // Only a few animals share the water at once: one on phones, two on
    // tablets, three on wide screens. The rest of the cast cycles through.
    const targetCount = () => (w < 560 ? 1 : w < 1100 ? 2 : 3);

    // Every creature is typed in the same monospace face. Nearer animals use a
    // larger font, so whales naturally read far bigger than minnows.
    const fontFor = (depth: number) =>
      lerp(7.4, 12.6, depth) * clamp(w / 1200, 0.8, 1.06);
    const lenOf = (sp: number, depth: number) =>
      creatureBox(sp, fontFor(depth)).w;

    function nextSpeciesIndex(): number {
      if (!deck.length) deck = shuffledDeck();
      return pick(deck);
    }

    function makeFish(initial: boolean): Fish {
      const sp = nextSpeciesIndex();
      const meta = life[sp];
      const depth = rand(0.34, 1);
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const len = lenOf(sp, depth);
      const margin = len * 0.68 + 20;
      const [bandTop, bandBottom] = laneBand(meta, h);
      const homeY = rand(bandTop, bandBottom);
      const x = initial
        ? rand(margin, Math.max(margin + 1, w - margin))
        : dir > 0
          ? -margin
          : w + margin;
      const y = initial
        ? clamp(homeY + rand(-h * 0.04, h * 0.04), h * 0.06, h * 0.94)
        : clamp(homeY + rand(-h * 0.03, h * 0.03), h * 0.06, h * 0.94);
      const benthic = isBenthic(meta);
      const slow = meta.pace * sizeScale() < 15;
      const lifeSpan = benthic
        ? rand(26, 42)
        : slow
          ? rand(38, 68)
          : rand(28, 54);
      return {
        sp,
        x,
        y,
        homeY,
        dir,
        face: dir,
        depth,
        phase: Math.random() * Math.PI * 2,
        age: initial ? rand(2.2, 3.2) : 0,
        lifeSpan,
        cool: rand(0, 0.5),
        alert: 0,
        freeze: 0,
        dart: 0,
        curious: 0,
        flare: 0,
        puff: 0,
        ink: 0,
        inkX: 0,
        inkY: 0,
        inkDir: dir,
        bury: 0,
        vx: 0,
        vy: 0,
      };
    }

    function scheduleSpawn(delay = 0) {
      pending.push(elapsed + delay);
    }

    function reconcile(immediate: boolean) {
      const target = targetCount();
      if (fish.length > target) fish.splice(target);
      let missing = target - fish.length;
      if (missing <= 0) return;
      if (immediate) {
        while (missing-- > 0) fish.push(makeFish(true));
      } else {
        while (missing-- > 0) scheduleSpawn(rand(0.15, 1.3));
      }
    }

    function seed() {
      fish = [];
      pending = [];
      deck = shuffledDeck();
      ripples = [];
      const target = targetCount();
      const minDist = Math.max(84, Math.min(w, h) * 0.15);
      for (let i = 0; i < target; i++) {
        const f = makeFish(true);
        for (let attempt = 0; attempt < 18; attempt++) {
          if (
            fish.every(
              (other) => Math.hypot(other.x - f.x, other.y - f.y) > minDist,
            )
          ) {
            break;
          }
          const meta = life[f.sp];
          const len = lenOf(f.sp, f.depth);
          const margin = len * 0.68 + 22;
          const [bandTop, bandBottom] = laneBand(meta, h);
          f.x = rand(margin, Math.max(margin + 1, w - margin));
          f.y = rand(bandTop, bandBottom);
          f.homeY = f.y;
        }
        fish.push(f);
      }
    }

    function resize() {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      // This is a soft ambient layer; capping its pixel ratio keeps phones and
      // Retina displays smooth without visibly softening the ASCII glyphs.
      dpr = Math.min(1.25, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (fish.length === 0) {
        seed();
        return;
      }
      for (const f of fish) {
        const meta = life[f.sp];
        const len = lenOf(f.sp, f.depth);
        const margin = len * 0.68 + 20;
        const [bandTop, bandBottom] = laneBand(meta, h);
        f.homeY = clamp(f.homeY, bandTop, bandBottom);
        f.y = clamp(f.y, h * 0.05, h * 0.95);
        f.x = clamp(f.x, -margin, w + margin);
      }
      reconcile(reduced.matches);
    }

    function spawnRipple(
      x: number,
      y: number,
      opts: {
        vx?: number;
        vy?: number;
        speed?: number;
        maxR: number;
        life: number;
        alpha: number;
        tap?: boolean;
      },
    ) {
      if (ripples.length >= 64) ripples.shift();
      ripples.push({
        x,
        y,
        age: 0,
        life: opts.life,
        maxR: opts.maxR,
        alpha: opts.alpha,
        angle: Math.atan2(opts.vy || 0, opts.vx || 1),
        speed: opts.speed || 0,
        tap: !!opts.tap,
      });
    }

    function movePointer(x: number, y: number, isTouch: boolean) {
      pointer.x = x;
      pointer.y = y;
      pointer.active = 1;
      pointer.lastEvent = performance.now();
      if (reduced.matches) {
        lastMove.has = false;
        return;
      }
      const now = performance.now();
      if (!lastMove.has) {
        lastMove.x = x;
        lastMove.y = y;
        lastMove.t = now;
        lastMove.has = true;
        return;
      }
      const dt = Math.max(8, now - lastMove.t);
      const dx = x - lastMove.x;
      const dy = y - lastMove.y;
      const dist = Math.hypot(dx, dy);
      const speed = Math.min(2.4, dist / dt); // CSS px per millisecond
      pointer.vx = dx / dt;
      pointer.vy = dy / dt;
      const spacing = isTouch ? 18 : 15;
      if (dist >= spacing && speed > 0.03) {
        spawnRipple(x, y, {
          vx: dx / dt,
          vy: dy / dt,
          speed,
          maxR: 21 + Math.min(33, speed * 22),
          life: 1.35 + Math.min(0.85, speed * 0.38),
          alpha: 0.085 + Math.min(0.1, speed * 0.065),
        });
        lastMove.x = x;
        lastMove.y = y;
        lastMove.t = now;
      } else if (now - lastMove.t > 260) {
        lastMove.x = x;
        lastMove.y = y;
        lastMove.t = now;
      }
    }

    let lastDown = 0;
    function downPointer(x: number, y: number) {
      const now = performance.now();
      if (now - lastDown < 60) return;
      lastDown = now;
      pointer.x = x;
      pointer.y = y;
      pointer.active = 1;
      lastMove.has = false;
      if (reduced.matches) return;
      spawnRipple(x, y, {
        maxR: 92,
        life: 2.15,
        alpha: 0.2,
        tap: true,
      });
      spawnRipple(x, y, {
        maxR: 46,
        life: 1.2,
        alpha: 0.12,
        tap: true,
      });
    }

    function onPointerMove(e: PointerEvent) {
      movePointer(e.clientX, e.clientY, e.pointerType === 'touch');
    }
    function onPointerDown(e: PointerEvent) {
      downPointer(e.clientX, e.clientY);
    }
    function onTouchMove(e: TouchEvent) {
      // Keep touch ripples alive while the page is being swiped/scrolled.
      if (performance.now() - pointer.lastEvent < 45) return;
      const t = e.touches[0];
      if (t) movePointer(t.clientX, t.clientY, true);
    }
    function onTouchStart(e: TouchEvent) {
      const t = e.touches[0];
      if (t) downPointer(t.clientX, t.clientY);
    }
    function onLeave() {
      pointer.active = Math.min(pointer.active, 0.3);
      lastMove.has = false;
    }
    function onBlur() {
      pointer.active = 0;
      lastMove.has = false;
    }

    function triggerResponse(f: Fish, meta: Profile, radius: number) {
      const dx = pointer.x - f.x;
      const dy = pointer.y - f.y;
      const dist = Math.hypot(dx, dy);
      if (pointer.active < 0.08 || dist > radius || f.cool > 0) return;
      f.cool = 1.05 + Math.random() * 0.45;
      f.alert = 1;
      const away: 1 | -1 = pointer.x >= f.x ? -1 : 1;
      const response = meta.response;
      if (response === 'startle') {
        f.dir = away;
        f.dart = 0.62;
        f.curious = 0;
      } else if (response === 'freeze') {
        f.freeze = 0.72;
        f.curious = 0;
        f.dir = away;
      } else if (response === 'curious') {
        if (dist > Math.max(118, radius * 0.74)) {
          f.dir = pointer.x >= f.x ? 1 : -1;
          f.curious = 0.55;
          f.freeze = 0;
        } else {
          f.dir = away;
          f.dart = 0.42;
        }
      } else if (response === 'flare') {
        f.dir = pointer.x >= f.x ? 1 : -1;
        f.flare = 1.35;
        f.freeze = 0;
        f.curious = 0;
      } else if (response === 'puff') {
        f.dir = pointer.x >= f.x ? 1 : -1;
        f.puff = 1.6;
        f.freeze = 0;
        f.curious = 0;
        f.cool = 1.7 + Math.random() * 0.5;
      } else if (response === 'ink') {
        f.dir = away;
        f.dart = 0.75;
        f.ink = 1.3;
        f.inkX = f.x;
        f.inkY = f.y;
        f.inkDir = away;
        f.curious = 0;
        f.freeze = 0;
      } else if (response === 'bury') {
        f.dir = away;
        f.bury = 1.5;
        f.dart = 0.2;
        f.freeze = 0;
        f.curious = 0;
      } else if (response === 'veer') {
        f.dir = away;
        f.dart = 0.22;
        f.freeze = 0;
      } else if (response === 'contract') {
        f.dir = away;
        f.dart = 0.16;
        f.freeze = 0;
      } else if (response === 'sink') {
        f.dir = away;
        f.freeze = 0;
        f.curious = 0;
      }
      // A faint reply ripple on the water surface close to the animal.
      if (dist < radius * 0.82) {
        spawnRipple(lerp(pointer.x, f.x, 0.25), lerp(pointer.y, f.y, 0.25), {
          maxR:
            24 +
            Math.min(20, f.alert * 10) +
            (response === 'puff' ? 10 : response === 'ink' ? 14 : 0),
          life: 1.4,
          alpha: response === 'ink' ? 0.064 : 0.05,
        });
      }
    }

    function update(dt: number) {
      elapsed += dt;
      pointer.active = Math.max(0, pointer.active - dt * 1.25);
      for (const r of ripples) r.age += dt;
      ripples = ripples.filter((r) => r.age < r.life);

      const target = targetCount();
      for (let i = pending.length - 1; i >= 0; i--) {
        if (pending[i] <= elapsed) {
          pending.splice(i, 1);
          if (fish.length + pending.length < target) {
            fish.push(makeFish(false));
          }
        }
      }

      const scale = sizeScale();
      const top = Math.max(26, h * 0.06);
      const bottom = h - Math.max(24, h * 0.06);
      const dead: Fish[] = [];

      for (const f of fish) {
        const meta = life[f.sp];
        const len = lenOf(f.sp, f.depth);
        const t = elapsed + f.phase;
        const beat = t * meta.beatHz * Math.PI * 2;
        f.age += dt;
        f.cool = Math.max(0, f.cool - dt);
        f.alert = Math.max(0, f.alert - dt / 1.15);
        const wasFrozen = f.freeze > 0;
        if (f.freeze > 0) f.freeze = Math.max(0, f.freeze - dt);
        if (wasFrozen && f.freeze === 0) {
          f.dart = 0.52;
          f.dir = pointer.x >= f.x ? -1 : 1;
          f.alert = Math.max(f.alert, 0.55);
        }
        if (f.flare > 0) f.flare = Math.max(0, f.flare - dt);
        if (f.puff > 0) f.puff = Math.max(0, f.puff - dt);
        if (f.ink > 0) f.ink = Math.max(0, f.ink - dt);
        if (f.bury > 0) f.bury = Math.max(0, f.bury - dt);
        if (f.curious > 0) {
          f.curious = Math.max(0, f.curious - dt);
          if (f.curious === 0) {
            f.dart = 0.46;
            f.dir = pointer.x >= f.x ? -1 : 1;
            f.alert = Math.max(f.alert, 0.5);
          }
        }
        if (f.dart > 0) f.dart = Math.max(0, f.dart - dt);
        f.face += (f.dir - f.face) * Math.min(1, dt * 7.5);

        const radius = Math.max(86, len * 0.62 + 62);
        triggerResponse(f, meta, radius);

        // Species' own idle habit clock.
        const qp = quirkPose(meta, t, h);
        let speedFactor = qp.speed;
        let vy = 0;
        const sway = meta.sway;

        switch (meta.gait) {
          case 'fan':
            speedFactor *= 0.86 + 0.2 * Math.sin(beat * 0.5);
            vy = Math.sin(t * 0.9) * sway * 0.4;
            break;
          case 'cruise':
            vy = Math.sin(t * 0.8) * sway * 0.45;
            break;
          case 'dart': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.55)), 3);
            speedFactor *= 0.26 + 1.45 * p;
            vy =
              Math.sin(t * 0.9) * sway * 0.34 +
              Math.sin(beat * 0.55) * sway * 0.15;
            break;
          }
          case 'glide':
            vy = Math.sin(t * 0.46) * sway * 0.32;
            break;
          case 'ray': {
            const wing = Math.sin(beat * 0.42);
            vy = wing * sway * 0.55;
            break;
          }
          case 'paddle': {
            const stroke = Math.sin(beat * 0.57);
            speedFactor *= 0.72 + 0.45 * (0.5 + 0.5 * stroke);
            vy =
              Math.sin(t * 0.8) * sway * 0.4 +
              Math.cos(beat * 0.57) * sway * 0.2;
            break;
          }
          case 'dive':
            vy = Math.sin(t * 0.48) * sway * 0.75;
            break;
          case 'pulse': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.52)), 2);
            speedFactor *= 0.28 + 0.82 * p;
            vy = -Math.sin(beat * 0.52) * sway * 0.55;
            break;
          }
          case 'drift':
            speedFactor *= 0.4 + 0.3 * Math.sin(t * 0.55);
            vy = Math.sin(t * 0.9) * sway * 0.45;
            break;
          case 'jet': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.38)), 5);
            speedFactor *= 0.12 + 1.75 * p;
            vy = Math.sin(t * 0.6) * sway * 0.2;
            break;
          }
          case 'crawl':
            speedFactor *= 0.85;
            vy = Math.sin(t * 1.1) * sway * 0.12;
            break;
          case 'scuttle': {
            const sc = Math.sin(beat * 2);
            speedFactor *= 0.85 + 0.25 * sc;
            vy = Math.sin(t * 1.6) * sway * 0.25;
            break;
          }
          case 'ribbon': {
            const lambda = Math.max(70, len * (0.8 + meta.bend * 3.2));
            const wave = (f.x / lambda) * Math.PI * 2 + t * 1.9;
            vy = Math.sin(wave) * sway * 1.65;
            speedFactor *= 0.86 + 0.24 * Math.sin(wave + 1.1);
            break;
          }
          case 'hover':
            speedFactor *= 0.55 + 0.2 * Math.sin(t * 0.9);
            vy = Math.sin(t * 0.8) * sway * 0.2;
            break;
          case 'clap':
            speedFactor *= 0.8;
            vy = Math.sin(t * 1.2) * sway * 0.3;
            break;
        }

        if (f.curious > 0) {
          speedFactor *= 0.62;
          vy += (pointer.y - f.y) * 0.7;
          f.dir = pointer.x >= f.x ? 1 : -1;
        }
        if (f.freeze > 0) {
          speedFactor *= 0.05;
          vy *= 0.2;
        }
        if (f.dart > 0) {
          const boost = f.dart / 0.62;
          speedFactor += 0.55 + 1.2 * boost;
          vy += (f.y - pointer.y) * 0.8 * boost;
        }
        if (f.flare > 0) {
          f.dir = pointer.x >= f.x ? 1 : -1;
          speedFactor *= 0.28;
        }
        if (f.puff > 0) {
          f.dir = pointer.x >= f.x ? 1 : -1;
          speedFactor *= 0.07;
          vy *= 0.4;
        }
        if (f.bury > 0) {
          const b = clamp01(f.bury / 1.5);
          vy += (h * 0.88 - f.y) * 1.6 * b + 20 * b;
          speedFactor *= 1 - 0.55 * b;
        }
        if (f.alert > 0) {
          if (meta.response === 'veer') {
            speedFactor *= 1.12;
            vy += (f.y - pointer.y) * 0.55 * f.alert;
          } else if (meta.response === 'sink') {
            speedFactor *= 0.68;
            vy += 42 * f.alert;
          } else if (meta.response === 'contract') {
            speedFactor *= 0.86;
          } else if (meta.response === 'startle' && f.curious === 0) {
            vy += (f.y - pointer.y) * 0.48 * f.alert;
          } else if (meta.response === 'freeze' && f.freeze === 0) {
            vy += (f.y - pointer.y) * 0.25 * f.alert;
          } else if (meta.response === 'ink') {
            speedFactor *= 1.25;
            vy += (f.y - pointer.y) * 0.2 * f.alert;
          }
        }

        // Every creature drifts around a loose personal lane, not a rigid track.
        const [bandTop, bandBottom] = laneBand(meta, h);
        const lane = clamp(
          f.homeY + Math.sin(t * 0.13 + f.phase) * Math.min(34, h * 0.04),
          bandTop,
          bandBottom,
        );
        const homing = isBenthic(meta) ? 0.5 : 0.22;
        vy += (lane - f.y) * homing;
        if (f.y < top) vy += (top - f.y) * 1.35;
        if (f.y > bottom) vy -= (f.y - bottom) * 1.35;
        vy *= Math.max(0, 1 - dt * 0.32);

        const baseSpeed =
          meta.pace * (0.66 + 0.5 * f.depth) * scale * 1.08 * speedFactor;
        const vx = f.dir * Math.max(0, baseSpeed);
        f.x += vx * dt;
        f.y += vy * dt;
        if (f.y < top - 14) {
          f.y = top - 14;
          vy = Math.abs(vy) * 0.3;
        } else if (f.y > bottom + 14) {
          f.y = bottom + 14;
          vy = -Math.abs(vy) * 0.3;
        }
        f.vx = vx;
        f.vy = vy;

        const edge = len * 0.56 + 26;
        if (f.x < -edge - 36 || f.x > w + edge + 36 || f.age > f.lifeSpan) {
          dead.push(f);
        }
      }

      // Keep the ASCII legible: neighbours drift apart vertically instead of
      // typing over each other.
      for (let i = 0; i < fish.length; i++) {
        const a = fish[i];
        const ab = creatureBox(a.sp, fontFor(a.depth));
        for (let j = i + 1; j < fish.length; j++) {
          const b = fish[j];
          const bb = creatureBox(b.sp, fontFor(b.depth));
          const ox = (ab.w + bb.w) * 0.5 + 18 - Math.abs(a.x - b.x);
          const oy = (ab.h + bb.h) * 0.5 + 14 - Math.abs(a.y - b.y);
          if (ox <= 0 || oy <= 0) continue;
          const push = Math.min(oy, 60) * dt * 2.4;
          const dirY = a.y <= b.y ? -1 : 1;
          a.homeY = clamp(a.homeY + dirY * push, h * 0.08, h * 0.92);
          b.homeY = clamp(b.homeY - dirY * push, h * 0.08, h * 0.92);
          a.y += dirY * push * 0.5;
          b.y -= dirY * push * 0.5;
        }
      }

      if (dead.length) {
        const gone = new Set(dead);
        fish = fish.filter((f) => !gone.has(f));
        for (let i = 0; i < dead.length; i++) {
          scheduleSpawn(rand(1.4, 4.2));
        }
      }
    }

    function drawFish(layerTime: number) {
      const scale = sizeScale();
      const ordered = fish.slice().sort((a, b) => a.depth - b.depth);
      const narrow = w < 600;
      for (const f of ordered) {
        const meta = life[f.sp];
        const len = lenOf(f.sp, f.depth);
        const font = fontFor(f.depth);
        const spriteH = creatureBox(f.sp, font).h;
        const t = layerTime + f.phase;
        const beat = t * meta.beatHz * Math.PI * 2;
        const qp = quirkPose(meta, t, h);
        const mobility = 1 - f.alert * 0.1;

        const fadeIn = smooth(f.age / 1.25);
        const fadeOut = smooth((f.lifeSpan - f.age) / 1.8);
        const depthAlpha = 0.1 + f.depth * 0.27;
        let alpha =
          depthAlpha * fadeIn * fadeOut * (narrow ? 0.9 : 1) * mobility;
        if (meta.quirk === 'glow') alpha *= 0.88 + 0.32 * qp.glow;
        if (f.puff > 0) alpha *= 1 + 0.08 * Math.min(1, f.puff);
        alpha = Math.min(0.38, alpha);
        if (alpha <= 0.004) continue;

        let sx = 1;
        let sy = 1;
        let wobble = 0.018;
        switch (meta.gait) {
          case 'ray':
            sy *= 1 + 0.025 * Math.sin(beat * 0.42);
            break;
          case 'pulse': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.52)), 2);
            sx *= 1 - 0.03 * p;
            sy *= 1 - 0.045 * p;
            wobble = 0.012;
            break;
          }
          case 'ribbon': {
            wobble = 0.05 + meta.bend * 0.24;
            const lambda = Math.max(70, len * (0.8 + meta.bend * 3.2));
            const wave = (f.x / lambda) * Math.PI * 2 + t * 1.9;
            sx *= 1 + meta.bend * 0.45 * Math.sin(wave + 0.8);
            break;
          }
          case 'crawl':
            wobble = 0.008;
            break;
          case 'scuttle':
            wobble = 0.03;
            sx *= 1 + 0.04 * Math.sin(beat * 2);
            break;
          case 'hover':
            wobble = 0.02;
            sy *= 1 + 0.02 * Math.sin(beat * 0.5);
            break;
          case 'clap':
            wobble = 0.006;
            break;
          case 'jet': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.38)), 5);
            sx *= 1 + 0.045 * p;
            sy *= 1 - 0.025 * p;
            break;
          }
          case 'dart':
            sx *= 1 + 0.02 * Math.sin(beat * 0.55);
            break;
          case 'paddle':
            sy *= 1 + 0.012 * Math.sin(beat * 0.57);
            break;
          case 'fan':
            sy *= 1 + 0.018 * Math.sin(beat * 0.7);
            break;
          default:
            sx *= 1 + 0.024 * Math.sin(beat * 0.52);
            break;
        }

        // Species' own idle habit pose.
        sx *= qp.sx;
        sy *= qp.sy;

        if (f.curious > 0) {
          sx *= 1.04;
          sy *= 1.02;
        }
        if (f.freeze > 0) sy *= 1.015;
        if (meta.response === 'contract' && f.alert > 0) {
          const pinch = 0.1 * f.alert;
          sx *= 1 - pinch;
          sy *= 1 - pinch;
        }
        if (meta.response === 'startle' && f.alert > 0) {
          const stretch = Math.sin(Math.min(1, f.alert) * Math.PI) * 0.055;
          sx *= 1 + stretch;
          sy *= 1 - stretch * 0.5;
        }
        if (f.flare > 0) {
          const fs = smooth(Math.min(1, f.flare / 1.1));
          sx *= 1 - 0.1 * fs;
          sy *= 1 + 0.32 * fs;
          wobble += 0.02 * fs;
        }
        if (f.puff > 0) {
          const pf = smooth(Math.min(1, f.puff / 1.2));
          sx *= 1 + 0.2 * pf;
          sy *= 1 + 0.5 * pf;
        }
        if (f.bury > 0) {
          const b = Math.sin(Math.min(1, f.bury / 1.5) * Math.PI);
          sy *= 1 - 0.035 * b;
        }
        wobble *= 1 + f.alert * 0.6;

        const face =
          Math.abs(f.face) < 0.07 ? (f.face < 0 ? -0.07 : 0.07) : f.face;
        const directionSign = face >= 0 ? 1 : -1;
        let theta: number;
        if (meta.upright) {
          const lean =
            clamp(f.vy / 240, -0.16, 0.16) +
            qp.pitch +
            Math.sin(beat * 0.5) * 0.025;
          theta = lean * directionSign;
        } else {
          const pitch =
            clamp(f.vy / (Math.abs(f.vx) + 60), -0.22, 0.22) +
            clamp(qp.pitch, -0.3, 0.3);
          const wiggle = Math.sin(beat * 0.52) * wobble;
          theta = (pitch + wiggle) * directionSign;
        }

        const view: AccentView = {
          meta,
          x: f.x,
          y: f.y,
          face,
          len,
          spriteH,
          depth: f.depth,
          life: fadeIn * fadeOut,
          t,
          qp,
          ink: f.ink,
          inkX: f.inkX,
          inkY: f.inkY,
          inkDir: f.inkDir,
          bury: f.bury,
        };
        drawAccentBehind(ctx, view, blobSprite);

        ctx.save();
        ctx.translate(f.x, f.y - qp.lift);
        ctx.rotate(theta);
        // Mirroring is done with characters; keep only gentle squash/stretch.
        // While turning, the body narrows edge-on before the mirrored art
        // takes over, like a fish rolling round.
        const turn = Math.max(0.12, Math.min(1, Math.abs(f.face)));
        ctx.scale(lerp(1, sx, 0.5) * turn, lerp(1, sy, 0.5));
        ctx.fillStyle = '#f1f2f5';
        drawCreature(ctx, {
          sp: f.sp,
          font,
          face: directionSign as 1 | -1,
          alpha,
          state: {
            beat,
            t,
            flare: f.flare > 0 ? smooth(f.flare / 0.5) : 0,
            puff: f.puff > 0 ? smooth(f.puff / 0.5) : 0,
            contract: meta.response === 'contract' ? f.alert : 0,
            effort: Math.min(1, f.alert + f.dart * 1.4),
          },
        });
        ctx.restore();

        drawAccentFront(ctx, view);
      }
    }

    function drawRipples() {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (pointer.active > 0.01 && !reduced.matches) {
        const speed = Math.hypot(pointer.vx, pointer.vy);
        const r = 78 + Math.min(26, speed * 18);
        ctx.globalAlpha = pointer.active * 0.17;
        ctx.drawImage(blobSprite, pointer.x - r, pointer.y - r, r * 2, r * 2);
      }

      for (const r of ripples) {
        const p = clamp(r.age / r.life, 0, 1);
        const grow = 1 - Math.pow(1 - p, 2.7);
        const radius = r.maxR * (0.16 + 0.84 * grow);
        const fade = Math.pow(1 - p, 1.7) * smooth(p / 0.07);
        const stretch = 1 + Math.min(0.14, r.speed * 0.055);
        const alpha = r.alpha * fade;
        if (alpha <= 0.002 || radius <= 0.2) continue;

        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.angle);
        ctx.scale(stretch, 1 / Math.sqrt(stretch));
        ctx.globalAlpha = Math.min(0.55, alpha);
        ctx.drawImage(rippleSprite, -radius, -radius, radius * 2, radius * 2);
        if (r.tap) {
          const inner = radius * 0.54;
          ctx.globalAlpha = Math.min(0.4, alpha * 0.7);
          ctx.drawImage(rippleSprite, -inner, -inner, inner * 2, inner * 2);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      drawFish(elapsed);
      drawRipples();
    }

    function staticDraw() {
      ctx.clearRect(0, 0, w, h);
      drawFish(0);
      // A still frame keeps a few soft rings instead of motion.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.09;
      ctx.drawImage(rippleSprite, w * 0.72 - 80, h * 0.24 - 80, 160, 160);
      ctx.globalAlpha = 0.06;
      ctx.drawImage(rippleSprite, w * 0.2 - 55, h * 0.68 - 55, 110, 110);
      ctx.restore();
    }

    function tick(now: number) {
      if (disposed || reduced.matches) {
        raf = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (disposed || reduced.matches || raf) return;
      lastFrame = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function onReducedChange() {
      if (reduced.matches) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        ripples = [];
        pointer.active = 0;
        lastMove.has = false;
        reconcile(true);
        staticDraw();
      } else {
        lastFrame = performance.now();
        start();
      }
    }

    function onResize() {
      resize();
      if (reduced.matches) staticDraw();
    }

    resize();
    if (reduced.matches) staticDraw();
    else start();

    // Redraw the still frame once the monospace webfont is ready.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed && reduced.matches) staticDraw();
      });
    }

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onBlur);
    reduced.addEventListener('change', onReducedChange);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onBlur);
      reduced.removeEventListener('change', onReducedChange);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="ocean-backdrop" aria-hidden="true" />
  );
}
