import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { profile } from '../content';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { useScrollLock } from '../hooks/useScrollLock';
import { Corners } from './Corners';

type Pose = { x: number; y: number; angle: number };
type Drag = { id: number; x: number; y: number; movement: number };
type Ripple = { x: number; y: number; radius: number };

const tagTransform = ({ x, y, angle }: Pose) => `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;

export function Opener({ onEnter }: { onEnter: () => void }) {
  const reduced = useReducedMotion();
  const [origin, setOrigin] = useState<Ripple | null>(null);
  const leaving = origin !== null;
  const ripple = !reduced && origin;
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

  const enter = useCallback((pulled = false) => {
    const button = tag.current;
    const element = curtain.current;
    if (snapAt.current !== null || !button || !element) return;
    drag.current = null;
    snappedPose.current = { ...pose.current };
    const width = element.clientWidth;
    const height = element.clientHeight;
    let x = width / 2;
    let y = button.offsetTop + button.offsetHeight / 2;
    if (pulled) {
      button.style.transform = tagTransform(pose.current);
      const bounds = button.getBoundingClientRect();
      x = bounds.left + bounds.width / 2;
      y = bounds.top + bounds.height / 2;
    }
    snapAt.current = performance.now();
    setOrigin({ x, y, radius: Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 12 });
  }, []);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' && event.key !== 'Enter') return;
      event.preventDefault();
      enter();
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [enter]);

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
      button.style.transform = reduced ? '' : tagTransform(current);
      cord.setAttribute('d', `M ${center} 0 Q ${center + cordX * 0.18} ${cordY * 0.58} ${center + cordX} ${cordY}`);
      if (snapTime !== null && snapTime >= (reduced ? 230 : 1320)) {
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
      enter(pointer.movement >= 6);
    } else {
      spring.current = { x: 0, y: 0, angle: 0 };
    }
  }

  const initials = profile.name.split(' ').map((name) => `${name[0]}.`).join('');

  return (
    <div
      className={`opener${leaving ? ' is-leaving' : ''}`}
      ref={curtain}
      role="dialog"
      aria-modal="true"
      aria-labelledby="opener-name"
      tabIndex={-1}
      data-ripple={ripple ? 'true' : undefined}
    >
      <div className="opener-curtain" style={ripple ? {
        '--ripple-x': `${ripple.x}px`,
        '--ripple-y': `${ripple.y}px`,
        '--ripple-end': `${ripple.radius}px`,
      } as CSSProperties : undefined}>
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
        <button className="enter-button mono" type="button" onClick={() => enter()}>
          Enter Exhibition <span aria-hidden="true">→</span>
        </button>
      </div>
      {ripple && (
        <svg className="opener-rings" aria-hidden="true">
          {[0, 1, 2, 3].map((ring) => (
            <ellipse key={ring} cx={ripple.x} cy={ripple.y} rx={ripple.radius} ry={ripple.radius * 0.96} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      )}
    </div>
  );
}
