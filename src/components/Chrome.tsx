import { useEffect, useRef, useState } from 'react';
import { profile } from '../content';
import { Corners } from './Corners';

const sections = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

export function Chrome() {
  const [active, setActive] = useState('');
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)!);
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      if (progress.current) progress.current.style.transform = `scaleX(${fraction})`;
      const visible = [...targets].reverse().find((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.36);
      setActive(fraction > 0.995 ? 'contact' : (visible?.id ?? ''));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(queue, { rootMargin: '-35% 0px -64% 0px' })
      : null;
    targets.forEach((target) => observer?.observe(target));

    const resize = new ResizeObserver(queue);
    resize.observe(document.body);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();

    return () => {
      observer?.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" ref={progress} aria-hidden="true" />
      <div className="viewport-mat" aria-hidden="true"><Corners /></div>
      <header className="chrome">
        <div className="chrome-inner">
          <a className="brand mono" href="#top">{profile.name}</a>
          <nav className="chrome-nav" aria-label="Exhibition sections">
            {sections.map(({ id, label }, index) => (
              <a key={id} href={`#${id}`} className="mono" aria-current={active === id ? 'location' : undefined} aria-label={label}>
                <span className="nav-number">{`0${index + 1}`}</span>
                <span className="nav-label">{label}</span>
              </a>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
