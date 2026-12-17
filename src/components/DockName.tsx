import { useEffect, useRef } from 'react';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const nameParts = ['Hari', 'Nandan', 'K.'];
export function HeroLetters({part}: {part:number}) {
  return nameParts[part].split('').map((letter,i)=><span key={i} data-letter>{letter}</span>);
}

/** The dock owns the moving copy so it can travel above the frosted header. */
export function DockName() {
  const dock = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const target = dock.current!;
    const hero = document.getElementById('hero');
    const source = document.getElementById('hero-name');
    if (!source || !hero) return;
    const letters = Array.from(
      source.querySelectorAll<HTMLElement>('[data-letter]'),
    );
    const slots = Array.from(
      target.querySelectorAll<HTMLElement>('[data-name-slot]'),
    );
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let progress = 0;
    let destination = 0;
    let previous = 0;
    let distance = 1;
    let geometry: { x: number; y: number; scale: number }[] = [];

    const paint = () => {
      const moving = progress > 0;
      source.style.opacity = moving ? '0' : '';
      hero.style.setProperty(
        '--greeting-opacity',
        String(1 - clamp(progress / 0.32)),
      );
      target.style.visibility = moving ? 'visible' : 'hidden';
      target.style.pointerEvents = progress === 1 ? 'auto' : 'none';
      target.style.setProperty(
        '--separator',
        String(clamp((progress - 0.46) * 5)),
      );
      slots.forEach((slot, i) => {
        const letter = slot.firstElementChild as HTMLElement;
        if (!moving || progress === 1) {
          letter.style.transform = '';
          letter.style.filter = '';
          return;
        }
        // Let the first glyph settle before the final period finishes its arc.
        const delay = (i / (slots.length - 1)) * 0.37;
        const t = clamp((progress - delay) / 0.63);
        const ease = t * t * (3 - 2 * t);
        const arc = Math.sin(Math.PI * t);
        const { x, y, scale } = geometry[i];
        const dx = x * (1 - ease);
        // Let the next line rise with the page without touching the trailing word.
        const dy = Math.min(y * (1 - ease) - arc * 14, y - progress * distance);
        letter.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${1 + (scale - 1) * (1 - ease)})`;
        letter.style.filter = `blur(${arc * 0.28}px)`;
      });
    };

    function tick(now: number) {
      frame = 0;
      const dt = Math.min(64, now - previous);
      previous = now;
      progress += (destination - progress) * (1 - Math.exp(-dt / 70));
      if (Math.abs(destination - progress) < 0.001) progress = destination;
      paint();
      if (progress !== destination) frame = requestAnimationFrame(tick);
    }

    const update = () => {
      const amount = clamp((window.scrollY - 8) / distance);
      destination = reduced.matches ? Number(amount >= 0.9) : amount;
      if (amount > 0 || reduced.matches) hero.classList.add('intro-complete');
      if (reduced.matches) {
        progress = destination;
        paint();
      } else if (!frame && progress !== destination) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    function measure() {
      // Measure the stationary wrappers, never the animated children.
      geometry = letters.map((letter, i) => {
        const from = letter.closest('[data-name-word]')!.getBoundingClientRect();
        const to = slots[i].getBoundingClientRect();
        return {
          x: from.left + letter.offsetLeft - to.left,
          y:
            from.top +
            window.scrollY -
            8 +
            from.height / 2 -
            to.top -
            to.height / 2,
          scale: parseFloat(getComputedStyle(letter).fontSize) / parseFloat(getComputedStyle(slots[i]).fontSize),
        };
      });
      distance = Math.max(100, geometry[0].y - 30);
      update();
      progress = destination;
      paint();
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(source);
    observer.observe(target);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', update, { passive: true });
    reduced.addEventListener('change', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', update);
      reduced.removeEventListener('change', measure);
      source.style.opacity = '';
      hero.style.removeProperty('--greeting-opacity');
      hero.classList.remove('intro-complete');
    };
  }, []);

  return (
    <span ref={dock} aria-hidden="true" className="dock-name">
      <span className="dock-separator">·</span>
      {nameParts.map((word) => (
        <span key={word}>
          {word.split('').map((letter,i)=><span key={i} data-name-slot><span>{letter}</span></span>)}
        </span>
      ))}
    </span>
  );
}
