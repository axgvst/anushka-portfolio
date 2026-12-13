import { curatorialNote, profile } from '../content';
import { useInView } from '../hooks/useInView';
import { Corners } from './Corners';

export function About() {
  const reveal = useInView<HTMLElement>();

  return (
    <section id="about" className="gallery-section about" aria-labelledby="about-heading" ref={reveal}>
      <div className="container editorial-grid">
        <div data-reveal>
          <h2 id="about-heading" className="section-index mono"><span>01</span> — Curatorial Note</h2>
        </div>
        <div className="about-content">
          <p className="about-lede" data-reveal>{curatorialNote.lede}</p>
          <div className="about-prose" data-reveal>
            {curatorialNote.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="wall-label" data-reveal>
            <Corners />
            <dl className="facts">
              {curatorialNote.facts.map(({ label, value }) => (
                <div key={label}><dt className="mono">{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </div>
          <div className="about-summary" data-reveal>
            <h3 className="mono">In her words</h3>
            <p>{profile.summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
