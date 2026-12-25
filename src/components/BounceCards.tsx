'use client';
// BounceCards (React Bits), adapted for this site: plain CSS instead of Tailwind, any card content
// instead of images, and portrait cards (separate width and height).
// On touch screens the first tap brings a card forward; a second tap opens it.
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

const PATTERN = [1, 0.5, -0.3, -1, 0.2, 0.75, -0.6, 0.35, -0.85, 0.1];
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

type Body = { x: number; y: number; rotate: number; scale: number; vx: number; vy: number; vr: number; vs: number; born: number };
type Slot = { x: number; y: number; rotate: number };

export type BounceCardsProps = {
  items: ReactNode[];
  className?: string;
  containerWidth: number;
  containerHeight: number;
  cardWidth: number;
  cardHeight: number;
  spread?: number;
  rotation?: number;
  arc?: number;
  animationDelay?: number;
  animationStagger?: number;
  bounciness?: number;
  enableHover?: boolean;
  pushDistance?: number;
  hoverScale?: number;
};

export function BounceCards({
  items, className = '', containerWidth, containerHeight, cardWidth, cardHeight,
  spread = 85, rotation = 10, arc = 0, animationDelay = 0.5, animationStagger = 0.06,
  bounciness = 0.6, enableHover = true, pushDistance = 160, hoverScale = 1.06,
}: BounceCardsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wakeRef = useRef<(() => void) | null>(null);
  const count = items.length;
  const middle = (count - 1) / 2;
  const reach = Math.max(1, middle);
  const slots: Slot[] = items.map((_, i) => {
    const offset = i - middle;
    return { x: offset * spread, y: arc * (offset / reach) ** 2, rotate: rotation * PATTERN[i % PATTERN.length] };
  });
  const settings = {
    slots, cardWidth: Math.max(10, cardWidth), cardHeight: Math.max(10, cardHeight),
    delay: Math.max(0, animationDelay), stagger: Math.max(0, animationStagger),
    bounciness: clamp(bounciness, 0, 1), enableHover, pushDistance, hoverScale: clamp(hoverScale, 0.5, 2),
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const bodies: Body[] = [];
    const state = { hovered: -1, time: 0, layer: -2, before: -1, touch: false };
    let raf = 0;
    let last = performance.now();
    let alive = true;

    const body = (i: number) => {
      if (!bodies[i]) {
        const slot = settingsRef.current.slots[i] ?? { x: 0, y: 0, rotate: 0 };
        bodies[i] = { x: slot.x, y: slot.y, rotate: slot.rotate, scale: reduce ? 1 : 0, vx: 0, vy: 0, vr: 0, vs: 0, born: state.time };
      }
      return bodies[i];
    };
    const step = (value: number, velocity: number, target: number, stiffness: number, damping: number, dt: number): [number, number] => {
      const next = velocity + ((target - value) * stiffness - velocity * damping) * dt;
      return [value + next * dt, next];
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const s = settingsRef.current;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      state.time += dt;
      const hovered = s.enableHover ? state.hovered : -1;
      const popStiffness = 170;
      const popDamping = 2 * (1 - 0.85 * s.bounciness) * Math.sqrt(popStiffness);
      const moveStiffness = 210;
      const moveDamping = 2 * (reduce ? 1 : 0.72) * Math.sqrt(moveStiffness);
      const substeps = Math.ceil(dt / (1 / 240));
      const h = dt / substeps;
      let moving = 0;

      for (let i = 0; i < s.slots.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const card = body(i);
        const slot = s.slots[i];
        const appeared = reduce || state.time - card.born >= s.delay + i * s.stagger;
        let tx = slot.x, ty = slot.y, tr = slot.rotate, ts = appeared ? 1 : 0;
        if (hovered >= 0 && appeared) {
          if (i === hovered) { ty = slot.y - s.cardHeight * 0.04; tr = 0; ts = s.hoverScale; }
          else tx = slot.x + Math.sign(i - hovered) * s.pushDistance;
        }
        for (let k = 0; k < substeps; k++) {
          [card.x, card.vx] = step(card.x, card.vx, tx, moveStiffness, moveDamping, h);
          [card.y, card.vy] = step(card.y, card.vy, ty, moveStiffness, moveDamping, h);
          [card.rotate, card.vr] = step(card.rotate, card.vr, tr, moveStiffness, moveDamping, h);
          if (reduce) { card.scale = ts; card.vs = 0; }
          else [card.scale, card.vs] = step(card.scale, card.vs, ts, popStiffness, popDamping, h);
        }
        moving += Math.abs(card.vx) + Math.abs(card.vy) + Math.abs(card.vr) + Math.abs(card.vs) * 100
          + Math.abs(tx - card.x) + Math.abs(ty - card.y) + Math.abs(tr - card.rotate) + Math.abs(ts - card.scale) * 100 + (appeared ? 0 : 1);
        el.style.transform = `translate(-50%, -50%) translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, 0) rotate(${card.rotate.toFixed(3)}deg) scale(${Math.max(0, card.scale).toFixed(4)})`;
      }
      if (state.layer !== hovered) {
        state.layer = hovered;
        cardRefs.current.forEach((el, i) => {
          if (!el) return;
          el.style.zIndex = i === hovered ? String(s.slots.length + 1) : String(i + 1);
          el.toggleAttribute('data-active', i === hovered);
        });
      }
      if (moving > 0.02) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    // Which card the pointer is over: the nearest slot horizontally, within the card's box.
    const pick = (event: PointerEvent | MouseEvent) => {
      const s = settingsRef.current;
      const rect = root.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      let best = -1, distance = Infinity;
      s.slots.forEach((slot, i) => { const gap = Math.abs(px - slot.x); if (gap < distance) { distance = gap; best = i; } });
      if (best < 0) return -1;
      const slot = s.slots[best];
      if (Math.abs(py - slot.y) > s.cardHeight / 2 + 12 || distance > s.cardWidth / 2 + 12) return -1;
      if (state.hovered >= 0 && state.hovered !== best) {
        const current = s.slots[state.hovered];
        if (current && Math.abs(px - current.x) - distance < 6) return state.hovered;
      }
      return best;
    };
    const setHovered = (next: number) => { if (next !== state.hovered) { state.hovered = next; wake(); } };
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') setHovered(pick(e)); };
    const onDown = (e: PointerEvent) => {
      state.touch = e.pointerType !== 'mouse';
      state.before = state.hovered;
      setHovered(pick(e));
    };
    const onLeave = (e: PointerEvent) => { if (e.pointerType === 'mouse') setHovered(-1); };
    // Touch: the first tap only brings the card forward; links inside open on the second tap.
    const onClick = (e: MouseEvent) => {
      const index = pick(e);
      if (state.touch && index >= 0 && index !== state.before) { e.preventDefault(); e.stopPropagation(); }
      if (index >= 0 && bodies[index] && !reduce) bodies[index].vs -= 2.2;
      wake();
    };
    const onFocus = (e: FocusEvent) => { const i = cardRefs.current.findIndex(el => el?.contains(e.target as Node)); if (i >= 0) setHovered(i); };
    const onBlur = (e: FocusEvent) => { if (!root.contains(e.relatedTarget as Node)) setHovered(-1); };
    const onOutside = (e: PointerEvent) => { if (!root.contains(e.target as Node)) setHovered(-1); };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('click', onClick, true);
    root.addEventListener('focusin', onFocus);
    root.addEventListener('focusout', onBlur);
    document.addEventListener('pointerdown', onOutside);
    wake();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('click', onClick, true);
      root.removeEventListener('focusin', onFocus);
      root.removeEventListener('focusout', onBlur);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, []);

  // Re-run the animation when sizes change (e.g. the screen is resized).
  useEffect(() => { wakeRef.current?.(); });

  return (
    <div ref={rootRef} className={`bounce-cards ${className}`.trim()}
      style={{ width: containerWidth, height: containerHeight, '--bc-w': `${settings.cardWidth}px`, '--bc-h': `${settings.cardHeight}px` } as CSSProperties}>
      {items.map((item, i) => (
        <div key={i} ref={el => { cardRefs.current[i] = el; }} className="bounce-card" style={{ zIndex: i + 1 }}>{item}</div>
      ))}
    </div>
  );
}
