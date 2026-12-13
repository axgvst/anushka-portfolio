import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { About } from './components/About';
import { Atmosphere } from './components/Atmosphere';
import { Chrome } from './components/Chrome';
import { Contact } from './components/Contact';
import { Cursor } from './components/Cursor';
import { Dossier } from './components/Dossier';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { Opener } from './components/Opener';
import { Work } from './components/Work';
import { useReducedMotion } from './hooks/useMediaQuery';
import { useScrollLock } from './hooks/useScrollLock';

export function App() {
  const [entered, setEntered] = useState(() => new URLSearchParams(location.search).get('skipIntro') === '1');
  const [dossier, setDossier] = useState<number | null>(null);
  const [pushedCard, setPushedCard] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const siteRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const focusOnEntry = useRef(false);
  const enter = useCallback(() => {
    focusOnEntry.current = true;
    setEntered(true);
  }, []);
  const closeDossier = useCallback(() => setDossier(null), []);
  const startClosingDossier = useCallback(() => setPushedCard(null), []);

  useScrollLock(pushedCard !== null || dossier !== null);

  function openDossier(index: number, trigger: HTMLButtonElement) {
    if (triggerRef.current) return;
    triggerRef.current = trigger;
    if (reduced) setDossier(index);
    else setPushedCard(index);
  }

  useEffect(() => {
    if (pushedCard === null || dossier !== null) return;
    if (reduced) {
      setDossier(pushedCard);
      return;
    }
    const timer = window.setTimeout(() => setDossier(pushedCard), 260);
    return () => window.clearTimeout(timer);
  }, [pushedCard, dossier, reduced]);

  useLayoutEffect(() => {
    const site = siteRef.current;
    if (site) site.inert = !entered || dossier !== null;
    if (entered && dossier === null) {
      if (focusOnEntry.current) {
        focusOnEntry.current = false;
        document.getElementById('top')?.focus({ preventScroll: true });
      }
      if (triggerRef.current) {
        triggerRef.current.focus({ preventScroll: true });
        triggerRef.current = null;
      }
    }
  }, [entered, dossier]);

  return (
    <>
      <Atmosphere />
      <div ref={siteRef}>
        <Chrome />
        <main id="top" tabIndex={-1}>
          <Hero start={entered} />
          <About />
          <Experience />
          <Work pushedCard={reduced ? null : pushedCard} onOpen={openDossier} />
          <Contact />
        </main>
      </div>
      <div className="grain" aria-hidden="true" />
      {dossier !== null && <Dossier index={dossier} onChange={setDossier} onClosing={startClosingDossier} onClose={closeDossier} />}
      {!entered && <Opener onEnter={enter} />}
      <Cursor />
    </>
  );
}
