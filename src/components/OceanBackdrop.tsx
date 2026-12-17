import { useEffect, useRef } from 'react';
import { life } from '../ocean/life';

/*
 * 80 ASCII-shaded aquatic forms from one monochrome reference atlas.
 * The atlas is sampled into character sprites at runtime, then only a small,
 * drifting population is rendered behind the page. Everything is procedural:
 * no video, no black-box particles, no DOM per creature.
 */
const ATLAS = '/images/tide.webp';
const ATLAS_COLS = 10;
const TILE_W = 144;
const TILE_H = 108;
const CROP = 140;
const CROP_H = 104;
const GRID_W = 64;
const GRID_H = 44;
const CELL_W = 3.84;
const CELL_H = 4.3;
const FONT = 6.4;
const SPRITE_ASPECT = (GRID_W * CELL_W) / (GRID_H * CELL_H);
const RAMP = ' .,:;+*#%@';

type Species = (typeof life)[number];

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
    const image = new Image();
    image.decoding = 'async';
    let ready = false;
    let disposed = false;
    let raf = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let spriteScale = 1;
    let fish: Fish[] = [];
    let pending: number[] = [];
    let deck = shuffledDeck();
    let ripples: Ripple[] = [];
    const sprites = new Map<number, HTMLCanvasElement>();
    const rippleSprite = makeRippleSprite();
    const blobSprite = makeBlobSprite();
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = CROP;
    sampleCanvas.height = CROP_H;
    const sampleCtx = sampleCanvas.getContext('2d', {
      willReadFrequently: true,
    })!;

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

    const targetCount = () => Math.round(clamp(w / 112, 5, 12));

    function buildSprite(sp: number): HTMLCanvasElement {
      const cached = sprites.get(sp);
      if (cached) return cached;

      const col = sp % ATLAS_COLS;
      const row = Math.floor(sp / ATLAS_COLS);
      const sx = col * TILE_W + 2;
      const sy = row * TILE_H + 2;
      sampleCtx.clearRect(0, 0, CROP, CROP_H);
      sampleCtx.drawImage(image, sx, sy, CROP, CROP_H, 0, 0, CROP, CROP_H);
      const pixels = sampleCtx.getImageData(0, 0, CROP, CROP_H).data;

      const c = document.createElement('canvas');
      const logicalW = GRID_W * CELL_W;
      const logicalH = GRID_H * CELL_H;
      c.width = Math.ceil(logicalW * spriteScale);
      c.height = Math.ceil(logicalH * spriteScale);
      const x = c.getContext('2d')!;
      x.scale(spriteScale, spriteScale);

      // A faint photographic underlayer keeps highlights and silhouettes legible
      // between the character cells, while the glyphs carry the main texture.
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = 0.15;
      x.drawImage(image, sx, sy, CROP, CROP_H, 0, 0, logicalW, logicalH);
      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
      x.font = `600 ${FONT}px "JetBrains Mono", ui-monospace, monospace`;
      x.textBaseline = 'top';

      for (let gy = 0; gy < GRID_H; gy++) {
        const y0 = Math.floor((gy * CROP_H) / GRID_H);
        const y1 = Math.max(y0 + 1, Math.ceil(((gy + 1) * CROP_H) / GRID_H));
        for (let gx = 0; gx < GRID_W; gx++) {
          const x0 = Math.floor((gx * CROP) / GRID_W);
          const x1 = Math.max(x0 + 1, Math.ceil(((gx + 1) * CROP) / GRID_W));
          let sum = 0;
          let n = 0;
          for (let py = y0; py < y1; py++) {
            for (let px = x0; px < x1; px++) {
              const i = (py * CROP + px) * 4;
              sum +=
                (0.2126 * pixels[i] +
                  0.7152 * pixels[i + 1] +
                  0.0722 * pixels[i + 2]) /
                255;
              n++;
            }
          }
          const lum = n ? sum / n : 0;
          const density = clamp((lum - 0.075) / 0.8, 0, 1);
          if (density < 0.075) continue;
          const shaped = Math.pow(density, 0.78);
          const idx = clamp(
            Math.round(shaped * (RAMP.length - 1)),
            1,
            RAMP.length - 1,
          );
          const ch = RAMP[idx];
          if (ch === ' ') continue;
          x.fillStyle = `rgba(246,246,248,${(0.36 + shaped * 0.64).toFixed(3)})`;
          x.fillText(ch, gx * CELL_W, gy * CELL_H);
        }
      }
      sprites.set(sp, c);
      return c;
    }

    function nextSpeciesIndex(): number {
      if (!deck.length) deck = shuffledDeck();
      return pick(deck);
    }

    function makeFish(initial: boolean): Fish {
      const sp = nextSpeciesIndex();
      const meta = life[sp];
      const depth = rand(0.34, 1);
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const len = meta.length * depth * sizeScale();
      const margin = len * 0.68 + 20;
      const crawl = meta.gait === 'crawl';
      const pulse = meta.gait === 'pulse';
      const top = h * (crawl ? 0.66 : 0.085);
      const bottom = h * (crawl ? 0.92 : 0.915);
      const homeY = rand(top, bottom);
      let x = initial
        ? rand(margin, Math.max(margin + 1, w - margin))
        : dir > 0
          ? -margin
          : w + margin;
      let y = initial
        ? clamp(homeY + rand(-h * 0.06, h * 0.06), h * 0.06, h * 0.95)
        : clamp(homeY, h * 0.06, h * 0.95);
      if (initial && !pulse) x = clamp(x, 18, Math.max(18, w - 18));
      const speedScale = meta.pace * sizeScale();
      const slow = speedScale < 15;
      const lifeSpan = crawl
        ? rand(24, 40)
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
      const minDist = Math.max(90, Math.min(w, h) * 0.16);
      for (let i = 0; i < target; i++) {
        const f = makeFish(true);
        let placed = false;
        for (let attempt = 0; attempt < 18; attempt++) {
          if (
            fish.every(
              (other) => Math.hypot(other.x - f.x, other.y - f.y) > minDist,
            )
          ) {
            placed = true;
            break;
          }
          const meta = life[f.sp];
          const len = meta.length * f.depth * sizeScale();
          const margin = len * 0.68 + 22;
          f.x = rand(margin, Math.max(margin + 1, w - margin));
          f.y = rand(h * 0.09, h * 0.9);
          f.homeY = clamp(f.y, h * 0.08, h * 0.92);
        }
        if (!placed) {
          // Sparse fallback: drop a duplicate-looking spawn deeper in the background.
          f.depth = rand(0.3, 0.5);
        }
        fish.push(f);
      }
    }

    function resize() {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      // This is a soft ambient layer; capping its pixel ratio keeps phones and
      // Retina displays smooth without visibly softening the ASCII texture.
      dpr = Math.min(1.25, window.devicePixelRatio || 1);
      const nextSpriteScale = Math.max(1, Math.min(1.25, dpr));
      if (nextSpriteScale !== spriteScale) {
        spriteScale = nextSpriteScale;
        sprites.clear();
      }
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (!ready) return;
      for (const f of fish) {
        const meta = life[f.sp];
        const len = meta.length * f.depth * sizeScale();
        const margin = len * 0.68 + 20;
        f.homeY = clamp(
          f.homeY,
          h * (meta.gait === 'crawl' ? 0.64 : 0.085),
          h * (meta.gait === 'crawl' ? 0.93 : 0.915),
        );
        f.y = clamp(f.y, h * 0.05, h * 0.95);
        f.x = clamp(f.x, -margin, w + margin);
      }
      if (fish.length === 0) seed();
      else reconcile(reduced.matches);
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

    function triggerResponse(f: Fish, meta: Species, radius: number) {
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
          maxR: 24 + Math.min(20, f.alert * 10),
          life: 1.4,
          alpha: 0.05,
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
      const top = Math.max(30, h * 0.08);
      const bottom = h - Math.max(30, h * 0.08);
      const dead: Fish[] = [];

      for (const f of fish) {
        const meta = life[f.sp];
        const len = meta.length * f.depth * scale;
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

        let speedFactor = 1;
        let vy = 0;
        let sx = 1;
        let sy = 1;
        const sway = meta.sway;
        switch (meta.gait) {
          case 'cruise':
            vy = Math.sin(t * 0.8) * sway * 0.45;
            sx = 1 + 0.018 * Math.sin(beat * 0.5);
            break;
          case 'dart': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.55)), 3);
            speedFactor = 0.26 + 1.45 * p;
            vy = Math.sin(t * 0.9) * sway * 0.34;
            sx = 1 + 0.024 * Math.sin(beat * 0.55);
            break;
          }
          case 'glide':
            vy = Math.sin(t * 0.46) * sway * 0.32;
            sx = 1 + 0.01 * Math.sin(beat * 0.35);
            break;
          case 'ray': {
            const wing = Math.sin(beat * 0.42);
            vy = wing * sway * 0.55;
            sy = 1 + 0.05 * wing;
            sx = 1 - 0.018 * wing;
            break;
          }
          case 'paddle': {
            const paddle = Math.sin(beat * 0.57);
            speedFactor = 0.72 + 0.45 * (0.5 + 0.5 * paddle);
            vy = Math.sin(t * 0.8) * sway * 0.4;
            sy = 1 + 0.024 * paddle;
            break;
          }
          case 'dive':
            vy = Math.sin(t * 0.48) * sway * 0.75;
            sy = 1 + 0.01 * Math.sin(beat * 0.3);
            break;
          case 'pulse': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.52)), 2);
            speedFactor = 0.35 + 0.65 * p;
            vy = -Math.sin(beat * 0.52) * sway * 0.55;
            sx = 1 - 0.045 * p;
            sy = 1 - 0.065 * p;
            break;
          }
          case 'drift':
            speedFactor = 0.35 + 0.35 * Math.sin(t * 0.55);
            vy = Math.sin(t * 0.9) * sway * 0.45;
            sy = 1 + 0.018 * Math.sin(t * 1.4);
            break;
          case 'jet': {
            const p = Math.pow(Math.max(0, Math.sin(beat * 0.38)), 5);
            speedFactor = 0.12 + 1.75 * p;
            vy = Math.sin(t * 0.6) * sway * 0.2;
            sx = 1 + 0.045 * p;
            break;
          }
          case 'crawl':
            speedFactor = 0.85;
            vy = Math.sin(t * 1.1) * sway * 0.12;
            break;
          case 'ribbon': {
            const wavelength = Math.max(90, len * 1.05);
            const wave = (f.x / wavelength) * Math.PI * 2 + t * 1.2;
            vy = Math.sin(wave) * sway * 1.65;
            break;
          }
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
        if (f.alert > 0) {
          if (meta.response === 'veer') {
            speedFactor *= 1.12;
            vy += (f.y - pointer.y) * 0.55 * f.alert;
          } else if (meta.response === 'sink') {
            speedFactor *= 0.68;
            vy += 42 * f.alert;
          } else if (meta.response === 'contract') {
            const pinch = 0.12 * f.alert;
            sx *= 1 - pinch;
            sy *= 1 - pinch * 1.12;
            speedFactor *= 0.86;
          } else if (meta.response === 'startle' && f.curious === 0) {
            vy += (f.y - pointer.y) * 0.48 * f.alert;
          } else if (meta.response === 'freeze' && f.freeze === 0) {
            vy += (f.y - pointer.y) * 0.25 * f.alert;
          }
        }

        // Every creature drifts around a loose personal lane, not a rigid track.
        const lane =
          f.homeY + Math.sin(t * 0.13 + f.phase) * Math.min(34, h * 0.04);
        const homing = meta.gait === 'crawl' ? 0.5 : 0.22;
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

      if (dead.length) {
        const gone = new Set(dead);
        fish = fish.filter((f) => !gone.has(f));
        for (let i = 0; i < dead.length; i++) {
          scheduleSpawn(rand(0.5, 1.9));
        }
      }
    }

    function drawFish(layerTime: number) {
      const scale = sizeScale();
      const ordered = fish.slice().sort((a, b) => a.depth - b.depth);
      const narrow = w < 600;
      for (const f of ordered) {
        const meta = life[f.sp];
        const len = meta.length * f.depth * scale;
        const spriteH = len / SPRITE_ASPECT;
        const t = layerTime + f.phase;
        const beat = t * meta.beatHz * Math.PI * 2;
        const mobility = 1 - f.alert * 0.18;

        const fadeIn = smooth(f.age / 1.25);
        const fadeOut = smooth((f.lifeSpan - f.age) / 1.8);
        const depthAlpha = 0.072 + f.depth * 0.265;
        let alpha =
          depthAlpha * fadeIn * fadeOut * (narrow ? 0.9 : 1) * mobility;
        if (alpha <= 0.004) continue;

        let sx = 1;
        let sy = 1;
        let wobble = 0.018;
        if (meta.gait === 'ray') {
          sy *= 1 + 0.02 * Math.sin(beat * 0.42);
        } else if (meta.gait === 'pulse') {
          const p = Math.pow(Math.max(0, Math.sin(beat * 0.52)), 2);
          sx *= 1 - 0.03 * p;
          sy *= 1 - 0.045 * p;
          wobble = 0.012;
        } else if (meta.gait === 'ribbon') {
          wobble = 0.055;
          sx = 1 + 0.025 * Math.sin(beat * 0.5);
        } else if (meta.gait === 'crawl') {
          wobble = 0.008;
        } else if (meta.gait === 'jet') {
          const p = Math.pow(Math.max(0, Math.sin(beat * 0.38)), 5);
          sx *= 1 + 0.04 * p;
          sy *= 1 - 0.025 * p;
        } else {
          sx *= 1 + 0.024 * Math.sin(beat * 0.52);
        }
        if (f.curious > 0) {
          sx *= 1.04;
          sy *= 1.02;
        }
        if (f.freeze > 0) {
          sy *= 1.015;
        }
        if (meta.response === 'contract' && f.alert > 0) {
          const pinch = 0.1 * f.alert;
          sx *= 1 - pinch;
          sy *= 1 - pinch;
        }
        if (f.alert > 0 && meta.response === 'startle') {
          // Startled fish briefly compress then stretch as they accelerate.
          const stretch = Math.sin(Math.min(1, f.alert) * Math.PI) * 0.055;
          sx *= 1 + stretch;
          sy *= 1 - stretch * 0.5;
        }

        const face =
          Math.abs(f.face) < 0.07 ? (f.face < 0 ? -0.07 : 0.07) : f.face;
        const directionSign = face >= 0 ? 1 : -1;
        const pitch = clamp(f.vy / (Math.abs(f.vx) + 48), -0.42, 0.42);
        const wiggle = Math.sin(beat * 0.52) * wobble;
        const theta = (pitch + wiggle) * directionSign;

        const sprite = buildSprite(f.sp);
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(theta);
        ctx.scale(face * sx, sy);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, -len / 2, -spriteH / 2, len, spriteH);
        ctx.restore();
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
      drawFish(elapsed);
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
      if (disposed || !ready || reduced.matches || raf) return;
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
        if (ready) staticDraw();
      } else {
        lastFrame = performance.now();
        start();
      }
    }

    function onResize() {
      resize();
      if (!ready) return;
      if (reduced.matches) staticDraw();
    }

    const load = () => {
      ready = true;
      resize();
      if (reduced.matches) staticDraw();
      else start();
    };

    image.onload = () => {
      if (disposed) return;
      load();
    };
    image.onerror = () => {
      // The page remains fully usable when the optional atlas is unavailable.
    };
    image.src = ATLAS;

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
      image.onload = null;
      image.onerror = null;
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
