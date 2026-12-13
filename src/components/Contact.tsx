import { capabilities, education, profile } from '../content';
import { useInView } from '../hooks/useInView';
import { Corners } from './Corners';
import { RevealText } from './RevealText';

const groups = [
  { label: 'Practice', values: capabilities.practice },
  { label: 'Tools', values: capabilities.tools },
  { label: 'Credentials', values: capabilities.credentials },
];

export function Contact() {
  const reveal = useInView<HTMLElement>();

  return (
    <section id="contact" className="gallery-section contact" ref={reveal} aria-labelledby="contact-heading">
      <div className="container">
        <header className="section-heading">
          <RevealText as="h2" id="contact-heading" className="section-index mono" text="04 — Education, Capabilities & Contact" accentFirst />
        </header>
        <div className="education-grid" data-reveal>
          {education.map(({ school, degree, detail, note }) => (
            <article className="education-card wall-label" key={school}>
              <Corners />
              <p className="education-school mono">{school}</p>
              <h3>{degree}</h3>
              <p className="education-detail mono">{detail}</p>
              <p>{note}</p>
            </article>
          ))}
        </div>
        <div className="capabilities-grid" data-reveal>
          {groups.map(({ label, values }) => (
            <div className="capability-group" key={label}>
              <h3 className="mono">{label}</h3>
              <ul>{values.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="contact-card" data-reveal>
          <span className="inscription-diamond" aria-hidden="true" />
          <RevealText as="h3" text="Let's talk." />
          <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="contact-links mono">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
            <span>{profile.location}</span>
          </div>
        </div>
        <footer className="footer mono" role="contentinfo">
          <span>© 2026 {profile.name}</span>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </footer>
      </div>
    </section>
  );
}
