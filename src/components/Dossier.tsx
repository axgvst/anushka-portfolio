import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { work } from '../content';
import { useReducedMotion } from '../hooks/useMediaQuery';

type DossierProps = { index: number; onChange: (index: number) => void; onClosing: () => void; onClose: () => void };

export function Dossier({ index, onChange, onClosing, onClose }: DossierProps) {
  const item = work[index];
  const [closing, setClosing] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const close = useCallback(() => {
    setClosing(true);
    onClosing();
  }, [onClosing]);

  useLayoutEffect(() => {
    if (!dialog.current) return;
    dialog.current.scrollTop = 0;
    const focused = document.activeElement;
    if (!dialog.current.contains(focused) || focused?.matches(':disabled')) {
      closeButton.current?.focus({ preventScroll: true });
    }
  }, [index]);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onClose, reduced ? 90 : 380);
    return () => window.clearTimeout(timer);
  }, [closing, reduced, onClose]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key !== 'Tab' || !dialog.current) return;
      const buttons = Array.from(dialog.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const focused = document.activeElement;
      if (event.shiftKey && (focused === first || !dialog.current.contains(focused))) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && (focused === last || !dialog.current.contains(focused))) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [close]);

  return (
    <div className={`dossier-layer${closing ? ' is-closing' : ''}`}>
      <div className="dossier-scrim" aria-hidden="true" onClick={close} />
      <div className="dossier" ref={dialog} role="dialog" aria-modal="true" aria-labelledby="dossier-title">
        <div className="dossier-top">
          <span className="mono dossier-index">{item.index} / {work[work.length - 1].index}</span>
          <button className="dossier-close" ref={closeButton} type="button" aria-label="Close dossier" onClick={close}>×</button>
        </div>
        <div className="dossier-copy" key={item.id}>
          <header className="dossier-heading">
            <h2 id="dossier-title">{item.title}</h2>
            <p>{item.subtitle}</p>
            <div className="dossier-meta mono"><span>{item.medium}</span><span>{item.dates}</span></div>
          </header>
          <section><h3 className="mono">Context</h3><p>{item.context}</p></section>
          <section><h3 className="mono">Challenge</h3><p>{item.challenge}</p></section>
          <section><h3 className="mono">Approach</h3><ul className="dash-list">{item.approach.map((point) => <li key={point}>{point}</li>)}</ul></section>
          <section><h3 className="mono">Outcomes</h3><ul className="dash-list">{item.outcomes.map((point) => <li key={point}>{point}</li>)}</ul></section>
        </div>
        <nav className="dossier-navigation" aria-label="Case studies">
          <button type="button" className="index-button mono" disabled={index === 0} onClick={() => onChange(index - 1)}><span aria-hidden="true">←</span> Prev case</button>
          <button type="button" className="index-button mono" disabled={index === work.length - 1} onClick={() => onChange(index + 1)}>Next case <span aria-hidden="true">→</span></button>
        </nav>
      </div>
    </div>
  );
}
