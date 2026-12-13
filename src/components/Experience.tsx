import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { experience } from '../content';
import type { Role } from '../content';
import { useInView } from '../hooks/useInView';
import { useMediaQuery, useReducedMotion } from '../hooks/useMediaQuery';
import { Corners } from './Corners';
import { RevealText } from './RevealText';

function RoleDetails({ role }: { role: Role }) {
  return (
    <>
      <div className="role-meta mono"><span>{role.dates}</span><span>{role.place}</span></div>
      <h3>{role.org}</h3>
      <p className="role-title">{role.title}</p>
      <ul className="dash-list">
        {role.points.map((point) => <li key={point}>{point}</li>)}
      </ul>
    </>
  );
}

function monogram(name: string) {
  return name.split(' ').filter((word) => /^[A-Z]/.test(word)).slice(0, 3).map((word) => word[0]).join('');
}

export function Experience() {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const mobile = useMediaQuery('(max-width: 759px)');
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  const reveal = useInView<HTMLElement>();
  const rail = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = rail.current;
    if (!element) return;
    const update = () => {
      const markers = element.querySelectorAll<HTMLElement>('.rail-marker');
      const markerTop = (marker: HTMLElement) => marker.offsetTop + marker.parentElement!.offsetTop;
      const first = markerTop(markers[0]);
      const last = markerTop(markers[markers.length - 1]);
      const activeIndex = mobile ? expanded : selected;
      const current = activeIndex === null ? first : markerTop(markers[activeIndex]);
      element.style.setProperty('--rail-top', `${first + 4}px`);
      element.style.setProperty('--rail-height', `${last - first}px`);
      element.style.setProperty('--rail-fill', `${current - first}px`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, [selected, expanded, mobile]);

  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => setPrevious(null), 430);
    return () => window.clearTimeout(timer);
  }, [selected, previous]);

  function select(index: number) {
    if (index === selected) return;
    setPrevious(reduced ? null : selected);
    setSelected(index);
  }

  function movePreview(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse' || !finePointer || reduced || mobile) return;
    const element = previewRef.current;
    if (!element) return;
    const x = Math.min(event.clientX + 19, window.innerWidth - 225);
    const y = Math.min(event.clientY + 19, window.innerHeight - 66);
    element.style.transform = `translate3d(${x}px,${y}px,0)`;
  }

  return (
    <section id="experience" className="gallery-section experience" ref={reveal} aria-labelledby="experience-heading">
      <div className="container">
        <header className="section-heading">
          <RevealText as="h2" id="experience-heading" className="section-index mono" text="02 — Experience" accentFirst />
        </header>
        <div className="experience-layout">
          <div className="experience-rail" ref={rail} data-reveal>
            <div className="rail-line" aria-hidden="true"><span /></div>
            {experience.map((role, index) => {
              const active = mobile ? expanded === index : selected === index;
              const detailId = mobile ? `role-${role.id}` : 'role-plaque';
              return (
                <div className="experience-entry" key={role.id}>
                  <button
                    type="button"
                    className="experience-row"
                    aria-pressed={active}
                    aria-expanded={mobile ? active : undefined}
                    aria-controls={detailId}
                    onClick={() => mobile ? setExpanded(active ? null : index) : select(index)}
                    onFocus={() => { if (!mobile) select(index); }}
                    onPointerEnter={(event) => {
                      if (mobile || !finePointer || event.pointerType !== 'mouse') return;
                      select(index);
                      if (!reduced) {
                        movePreview(event);
                        setPreview(index);
                      }
                    }}
                    onPointerMove={movePreview}
                    onPointerLeave={() => setPreview(null)}
                  >
                    <span className="rail-marker" style={{ '--marker-delay': `${index * 80}ms` } as CSSProperties} aria-hidden="true" />
                    <span className="experience-row-copy">
                      <span className="mono rail-date">{role.dates}</span>
                      <span className="rail-org">{role.org}</span>
                      <span className="rail-role">{role.title}</span>
                    </span>
                    <span className="rail-indicator" aria-hidden="true">{active ? '−' : '+'}</span>
                  </button>
                  {mobile && (
                    <div className="experience-inline" id={detailId} hidden={!active}>
                      {active && <RoleDetails role={role} />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {!mobile && (
            <div className="experience-plaque wall-label" id="role-plaque">
              <Corners />
              {previous !== null && (
                <div className="role-panel role-out" aria-hidden="true" key={experience[previous].id + '-out'}>
                  <RoleDetails role={experience[previous]} />
                </div>
              )}
              <div className="role-panel role-in" key={experience[selected].id}>
                <RoleDetails role={experience[selected]} />
              </div>
            </div>
          )}
        </div>
      </div>
      {finePointer && !reduced && !mobile && (
        <div className={`experience-preview${preview !== null ? ' is-visible' : ''}`} ref={previewRef} aria-hidden="true">
          {preview !== null && <><span>{monogram(experience[preview].org)}</span><small className="mono">{experience[preview].dates}</small></>}
        </div>
      )}
    </section>
  );
}
