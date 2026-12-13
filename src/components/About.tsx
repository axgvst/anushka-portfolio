import { curatorialNote, profile } from '../content';
import { useInView } from '../hooks/useInView';
import { Corners } from './Corners';
import { RevealText } from './RevealText';

export function About() {
  const reveal = useInView<HTMLElement>();

  return (
    <section id="about" className="gallery-section about" aria-labelledby="about-heading" ref={reveal}>
      <div className="container editorial-grid">
        <div><RevealText as="h2" id="about-heading" className="section-index mono" text="01 — Curatorial Note" accentFirst /></div>
        <div className="about-content">
          <RevealText as="p" className="about-lede" text={curatorialNote.lede} />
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
            <RevealText as="h3" className="mono" text="In her words" />
            <p>{profile.summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
