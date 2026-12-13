import { profile } from '../content';
import { Corners } from './Corners';
import { ParticlePortrait } from './ParticlePortrait';

export function Hero({ start }: { start: boolean }) {
  const [firstName, ...lastName] = profile.name.split(' ');

  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="hero-inner container">
        <div className="hero-copy">
          <p className="mono hero-index"><span className="inscription-diamond" aria-hidden="true" />Nº 001 <span aria-hidden="true">—</span> Portrait of the Candidate</p>
          <h1 id="hero-name">{firstName} <em>{lastName.join(' ')}</em></h1>
          <div className="hero-rule" aria-hidden="true" />
          <p className="hero-position">{profile.positioning} <span>— {profile.program}</span></p>
          <p className="mono hero-location">{profile.location}</p>
          <a href="#about" className="scroll-cue mono"><span aria-hidden="true" />Scroll</a>
        </div>
        <figure className="hero-figure">
          <div className="portrait-spotlight" aria-hidden="true" />
          <div className="portrait-frame"><Corners /><ParticlePortrait start={start} /></div>
          <figcaption className="portrait-plaque mono">
            <span>{profile.name} <span className="plaque-dash">—</span> Interactive portrait, canvas, 2026</span>
            <span className="portrait-hint"><span aria-hidden="true">↗</span> Move across the portrait</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
