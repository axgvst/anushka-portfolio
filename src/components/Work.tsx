import { useLayoutEffect, useRef, useState } from 'react';
import { work } from '../content';
import { useMediaQuery, useReducedMotion } from '../hooks/useMediaQuery';
import { Artwork } from './Artwork';
import { Corners } from './Corners';
import { RevealText } from './RevealText';

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));
const speed = 0.86;

type WorkProps = {
  pushedCard: number | null;
  onOpen: (index: number, trigger: HTMLButtonElement) => void;
};

export function Work({ pushedCard, onOpen }: WorkProps) {
  const wide = useMediaQuery('(min-width: 900px)');
  const reduced = useReducedMotion();
  const desktop = wide && !reduced;
  const wrapper = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const navigate = useRef<(index: number, immediate?: boolean) => void>(() => {});
  const [{ index, previous }, setSelection] = useState<{ index: number; previous: number | null }>({ index: 0, previous: null });
  const last = work[work.length - 1].index;

  useLayoutEffect(() => {
    const section = wrapper.current;
    const view = viewport.current;
    const strip = track.current;
    const meter = progress.current;
    if (!section || !view || !strip || !meter) return;
    const cards = Array.from(strip.querySelectorAll<HTMLButtonElement>('.work-card'));
    let anchors: number[] = [];
    let distance = 0;
    let current = 0;
    let active = 0;
    let frame = 0;

    const paint = (value: number) => {
      if (desktop) strip.style.transform = `translate3d(${-value}px,0,0)`;
      meter.style.transform = `scaleX(${distance ? value / distance : 0})`;
      const nearest = anchors.reduce((closest, offset, i) => (
        Math.abs(offset - value) < Math.abs(anchors[closest] - value) ? i : closest
      ), 0);
      if (nearest !== active) {
        setSelection({ index: nearest, previous: active });
        active = nearest;
      }
    };
    const target = () => desktop
      ? clamp(-section.getBoundingClientRect().top * speed, distance)
      : clamp(view.scrollLeft, distance);
    const tick = () => {
      frame = 0;
      const goal = target();
      const diff = goal - current;
      current = desktop && Math.abs(diff) > 0.25 ? current + diff * 0.17 : goal;
      paint(current);
      if (current !== goal) frame = requestAnimationFrame(tick);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      const first = cards[0].offsetLeft;
      const last = cards[cards.length - 1];
      const cardWidth = last.offsetWidth;
      const lead = Math.max(0, view.clientWidth - cardWidth);
      if (desktop) {
        distance = Math.max(0, last.offsetLeft - first - lead * 0.34);
        section.style.setProperty('--work-travel', `${distance / speed}px`);
      } else {
        view.style.setProperty('--last-card-space', `${lead}px`);
        distance = Math.max(0, view.scrollWidth - view.clientWidth);
      }
      anchors = cards.map((card) => clamp(card.offsetLeft - first, distance));
      current = target();
      paint(current);
    };

    navigate.current = (next, immediate = false) => {
      const destination = anchors[next];
      if (destination === undefined) return;
      const behavior = immediate || reduced ? 'instant' : 'smooth';
      if (desktop) {
        window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + destination / speed, behavior });
      } else {
        view.scrollTo({ left: destination, behavior });
      }
      if (immediate) {
        current = destination;
        paint(current);
      }
    };

    const observer = new ResizeObserver(measure);
    observer.observe(view);
    observer.observe(cards[0]);
    view.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', measure);
    measure();

    return () => {
      navigate.current = () => {};
      observer.disconnect();
      view.removeEventListener('scroll', queue);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
      strip.style.removeProperty('transform');
      section.style.removeProperty('--work-travel');
      view.style.removeProperty('--last-card-space');
      setSelection({ index: 0, previous: null });
    };
  }, [desktop, reduced]);

  return (
    <section id="work" ref={wrapper} className={`gallery-section work${desktop ? ' work-scroll' : ''}`} aria-labelledby="work-heading" data-pushin={pushedCard === null ? undefined : 'true'}>
      <div className="work-sticky">
        <div className="container work-inner">
          <header className="work-header">
            <RevealText as="h2" id="work-heading" className="section-index mono" text="03 — Selected Work" accentFirst />
            <div className="work-controls">
              <span className="work-counter visually-hidden" aria-live="polite">{work[index].index} / {last}</span>
              <span className="work-progress" aria-hidden="true"><span ref={progress} /></span>
              <button className="index-button mono" type="button" onClick={() => navigate.current(index - 1)} disabled={index === 0} aria-controls="work-track">
                <span aria-hidden="true">←</span> Prev
              </button>
              <button className="index-button mono" type="button" onClick={() => navigate.current(index + 1)} disabled={index === work.length - 1} aria-controls="work-track">
                Next <span aria-hidden="true">→</span>
              </button>
            </div>
          </header>
          <div className="work-viewport" ref={viewport}>
            <div className="work-track" id="work-track" ref={track}>
              {work.map((item, itemIndex) => (
                <button
                  type="button"
                  key={item.id}
                  className="work-card"
                  data-pushed={pushedCard === itemIndex ? 'true' : undefined}
                  aria-haspopup="dialog"
                  aria-label={`Read dossier: ${item.title}`}
                  onFocus={(event) => {
                    if (!event.currentTarget.matches(':focus-visible')) return;
                    const bounds = event.currentTarget.getBoundingClientRect();
                    const visible = viewport.current?.getBoundingClientRect();
                    if (visible && (bounds.left < visible.left - 2 || bounds.right > visible.right + 2)) {
                      navigate.current(itemIndex, true);
                    }
                  }}
                  onClick={(event) => onOpen(itemIndex, event.currentTarget)}
                >
                  <Corners />
                  <span className="work-art-mat"><Artwork variant={itemIndex} /></span>
                  <span className="work-caption">
                    <span className="work-numeral" aria-hidden="true">{item.index}</span>
                    <span className="work-dates mono">{item.dates}</span>
                    <span className="work-title">{item.title}</span>
                    <span className="work-subtitle">{item.subtitle}</span>
                    <span className="work-medium mono">{item.medium}</span>
                    <span className="work-read mono">Read dossier <span aria-hidden="true">→</span></span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="work-anchor" aria-hidden="true">
            <span className="work-anchor-index mono">{work[index].index} / {last}</span>
            <div className="work-anchor-titles">
              {!reduced && previous !== null && <span key={`out-${previous}-${index}`} className="work-anchor-out">{work[previous].title}</span>}
              <span key={index} className={!reduced && previous !== null ? 'work-anchor-in' : undefined}>{work[index].title}</span>
            </div>
            <span key={index} className={`work-anchor-rule${!reduced && previous !== null ? ' is-growing' : ''}`} />
          </div>
        </div>
      </div>
    </section>
  );
}
