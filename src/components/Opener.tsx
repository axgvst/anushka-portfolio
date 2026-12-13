import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { profile } from '../content';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { useScrollLock } from '../hooks/useScrollLock';
import { Corners } from './Corners';

type Pose = { x: number; y: number; angle: number };
type Drag = { id: number; x: number; y: number; movement: number };

export function Opener({ onEnter }: { onEnter: () => void }) {
  const reduced = useReducedMotion();
  const [leaving, setLeaving] = useState(false);
  const curtain = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLButtonElement>(null);
  const string = useRef<SVGPathElement>(null);
  const pose = useRef<Pose>({ x: 0, y: 0, angle: 0 });
  const drag = useRef<Drag | null>(null);
  const snapAt = useRef<number | null>(null);
  const snappedPose = useRef<Pose>(pose.current);
  const spring = useRef<Pose | null>(null);
  const didEnter = useRef(false);

  useScrollLock(true);
  useLayoutEffect(() => {
    curtain.current?.focus({ preventScroll: true });
  }, []);

  function enter() {
    if (snapAt.current !== null) return;
    drag.current = null;
    snappedPose.current = { ...pose.current };
    snapAt.current = performance.now();
    setLeaving(true);
  }

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' && event.key !== 'Enter') return;
      event.preventDefault();
      enter();
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, []);

  useEffect(() => {
    const button = tag.current;
    const cord = string.current;
    if (!button || !cord) return;
    let frame = 0;
    let previousTime = performance.now();
    let center = 0;
    let hole = 0;

    const measure = () => {
      center = (curtain.current?.clientWidth ?? window.innerWidth) / 2;
      hole = button.offsetTop + 16;
      if (reduced) cord.setAttribute('d', `M ${center} 0 L ${center} ${hole}`);
    };
    measure();
    window.addEventListener('resize', measure);
    const render = (time: number) => {
      const dt = Math.min((time - previousTime) / 16.67, 2);
      previousTime = time;
      const current = pose.current;
      const snapTime = snapAt.current === null ? null : Math.max(0, time - snapAt.current);
      let cordX = current.x;
      let cordY = hole + current.y;
      if (snapTime !== null && !reduced) {
        const seconds = snapTime / 1000;
        const origin = snappedPose.current;
        current.x = origin.x + seconds * 105;
        current.y = origin.y + seconds * 48 + 2100 * seconds ** 2;
        current.angle = origin.angle + seconds * 210;
        const recoil = Math.exp(-snapTime / 75);
        cordX = origin.x * recoil;
        cordY = (hole + origin.y) * 0.76 * recoil;
        cord.style.opacity = String(Math.min(1, recoil * 2));
      } else if (!reduced && !drag.current) {
        const velocity = spring.current;
        if (velocity) {
          const damping = 0.78 ** dt;
          for (const key of ['x', 'y', 'angle'] as const) {
            velocity[key] = (velocity[key] - current[key] * 0.095 * dt) * damping;
            current[key] += velocity[key] * dt;
          }
          if (Math.abs(current.y) + Math.abs(current.x) + Math.abs(current.angle) + Math.abs(velocity.y) < 0.4) {
            spring.current = null;
          }
        } else {
          const sway = Math.sin(time / 930);
          current.x += (sway * 4 - current.x) * 0.07;
          current.y *= 0.9;
          current.angle += (sway * 2.5 - current.angle) * 0.07;
        }
        cordX = current.x;
        cordY = hole + current.y;
      }
      button.style.transform = reduced ? '' : `translate3d(${current.x}px, ${current.y}px, 0) rotate(${current.angle}deg)`;
      cord.setAttribute('d', `M ${center} 0 Q ${center + cordX * 0.18} ${cordY * 0.58} ${center + cordX} ${cordY}`);
      if (snapTime !== null && snapTime >= (reduced ? 230 : 1450)) {
        if (!didEnter.current) {
          didEnter.current = true;
          onEnter();
        }
      } else if (!reduced || snapTime !== null) {
        frame = requestAnimationFrame(render);
      }
    };
    render(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, [onEnter, reduced, leaving]);

  function begin(event: ReactPointerEvent<HTMLButtonElement>) {
    if (reduced || snapAt.current !== null || drag.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, movement: 0 };
    spring.current = null;
  }

  function pull(event: ReactPointerEvent<HTMLButtonElement>) {
    const pointer = drag.current;
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x;
    const rawY = event.clientY - pointer.y;
    pointer.movement = Math.max(pointer.movement, Math.hypot(dx, rawY));
    const dy = Math.max(0, rawY);
    const x = Math.max(-38, Math.min(38, dx * 0.22));
    pose.current = { x, y: dy / (1 + dy / 300), angle: x * 0.18 };
  }

  function release(event: ReactPointerEvent<HTMLButtonElement>, cancelled = false) {
    const pointer = drag.current;
    if (!pointer || event.pointerId !== pointer.id) return;
    if (!cancelled) pull(event);
    drag.current = null;
    if (!cancelled && (pointer.movement < 6 || pose.current.y >= 120)) {
      enter();
    } else {
      spring.current = { x: 0, y: 0, angle: 0 };
    }
  }

  const initials = profile.name.split(' ').map((name) => `${name[0]}.`).join('');

  return (
    <div className={`opener${leaving ? ' is-leaving' : ''}`} ref={curtain} role="dialog" aria-modal="true" aria-labelledby="opener-name" tabIndex={-1}>
      <div className="opener-mat" aria-hidden="true"><Corners /></div>
      <svg className="opener-cord" aria-hidden="true"><path ref={string} /></svg>
      <button
        className="museum-tag"
        type="button"
        ref={tag}
        onPointerDown={begin}
        onPointerMove={pull}
        onPointerUp={release}
        onPointerCancel={(event) => release(event, true)}
        onLostPointerCapture={(event) => release(event, true)}
        onClick={(event) => { if (reduced || event.detail === 0) enter(); }}
        aria-label="Pull to enter"
      >
        <span className="tag-hole" />
        <span className="tag-monogram" aria-hidden="true">{initials}</span>
        <span className="tag-rule" />
        <span className="tag-label mono">Pull to enter</span>
        <span className="tag-arrow" aria-hidden="true">↓</span>
      </button>
      <div className="opener-title">
        <p className="mono"><span className="inscription-diamond" aria-hidden="true" />A Portfolio Exhibition</p>
        <p id="opener-name">{profile.name}</p>
        <p className="mono">{profile.positioning}</p>
      </div>
      <button className="enter-button mono" type="button" onClick={enter}>
        Enter Exhibition <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
