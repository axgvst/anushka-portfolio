import { useRef } from 'react';
import { profile } from '../content';
import { usePortraitCanvas } from '../hooks/usePortraitCanvas';

const portrait = import.meta.env.BASE_URL + 'images/anushka-portrait.jpg';

export function ParticlePortrait({ start }: { start: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  usePortraitCanvas(wrapper, canvas, image, start);

  return (
    <div className="particle-portrait" ref={wrapper} role="img" aria-label={`Stylized portrait of ${profile.name}`} data-active="false">
      <img className="portrait-image" ref={image} src={portrait} width={864} height={1152} alt="" />
      <canvas ref={canvas} aria-hidden="true" />
      <div className="portrait-light" aria-hidden="true" />
    </div>
  );
}
