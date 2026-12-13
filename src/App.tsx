import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { About } from './components/About';
import { Chrome } from './components/Chrome';
import { Contact } from './components/Contact';
import { Cursor } from './components/Cursor';
import { Dossier } from './components/Dossier';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { Opener } from './components/Opener';
import { Work } from './components/Work';

export function App() {
  const [entered, setEntered] = useState(() => new URLSearchParams(location.search).get('skipIntro') === '1');
  const [dossier, setDossier] = useState<number | null>(null);
  const siteRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const focusOnEntry = useRef(false);
  const enter = useCallback(() => {
    focusOnEntry.current = true;
    setEntered(true);
  }, []);
  const closeDossier = useCallback(() => setDossier(null), []);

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
      <div ref={siteRef}>
        <Chrome />
        <main id="top" tabIndex={-1}>
          <Hero start={entered} />
          <About />
          <Experience />
          <Work onOpen={(index, trigger) => {
            triggerRef.current = trigger;
            setDossier(index);
          }} />
          <Contact />
        </main>
      </div>
      <div className="grain" aria-hidden="true" />
      {dossier !== null && <Dossier index={dossier} onChange={setDossier} onClose={closeDossier} />}
      {!entered && <Opener onEnter={enter} />}
      <Cursor />
    </>
  );
}
