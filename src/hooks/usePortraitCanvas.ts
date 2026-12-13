import { useEffect, useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useReducedMotion } from './useMediaQuery';

type Point = { x: number; y: number };
type Particles = {
  count: number;
  homeX: Float32Array;
  homeY: Float32Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  scatterX: Float32Array;
  scatterY: Float32Array;
  colors: Uint32Array;
  step: number;
};

const radius = 120;
const assemblyDuration = 1600;
const maxGlints = 280;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

function sample(source: Uint32Array, width: number, height: number, scale: number): Particles {
  const step = Math.round(clamp(width / scale / 140, 2.5, 3.75) * scale);
  const capacity = Math.ceil(width / step) * Math.ceil(height / step);
  const particles = {
    count: 0,
    homeX: new Float32Array(capacity),
    homeY: new Float32Array(capacity),
    x: new Float32Array(capacity),
    y: new Float32Array(capacity),
    vx: new Float32Array(capacity),
    vy: new Float32Array(capacity),
    scatterX: new Float32Array(capacity),
    scatterY: new Float32Array(capacity),
    colors: new Uint32Array(capacity),
    step,
  };
  const channels = new Uint8ClampedArray(source.buffer);
  for (let y = Math.floor(step / 2); y < height; y += step) {
    for (let x = Math.floor(step / 2); x < width; x += step) {
      const pixel = y * width + x;
      const channel = pixel * 4;
      const luminance = channels[channel] * 0.2126 + channels[channel + 1] * 0.7152 + channels[channel + 2] * 0.0722;
      if (luminance < 14) continue;
      const i = particles.count++;
      particles.colors[i] = source[pixel];
      particles.x[i] = particles.homeX[i] = x / scale;
      particles.y[i] = particles.homeY[i] = y / scale;
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 160;
      particles.scatterX[i] = Math.cos(angle) * distance;
      particles.scatterY[i] = Math.sin(angle) * distance;
    }
  }
  return particles;
}

export function usePortraitCanvas(
  wrapperRef: RefObject<HTMLDivElement>,
  canvasRef: RefObject<HTMLCanvasElement>,
  imageRef: RefObject<HTMLImageElement>,
  start: boolean,
) {
  const reduced = useReducedMotion();
  const started = useRef(start);
  const assembled = useRef(false);
  const wake = useRef(() => {});

  useLayoutEffect(() => {
    started.current = start;
    wake.current();
  }, [start]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const context = canvas?.getContext('2d');
    if (!wrapper || !canvas || !image || !context) return;

    const layer = document.createElement('canvas');
    const layerContext = layer.getContext('2d', { willReadFrequently: true });
    if (!layerContext) return;
    let splats: ImageData;
    let pixels: Uint32Array;
    let sourcePixels: Uint32Array = new Uint32Array(0);
    // #090b0f in little-endian RGBA (matches the portrait's near-black backdrop)
    const backdrop = 0xff0f0b09;
    let particles: Particles | null = null;
    const glintX = new Float32Array(maxGlints);
    const glintY = new Float32Array(maxGlints);
    let width = 0;
    let height = 0;
    let scale = 1;
    let frame = 0;
    let inView = true;
    let ready = false;
    let active = false;
    let activity = 0;
    let settledFrames = 0;
    let assembly = -1;
    let lastTime = 0;
    let drawPending = false;
    let previousPointer: (Point & { time: number }) | null = null;
    const parallax = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    function setActive(value: boolean) {
      if (value === active) return;
      active = value;
      wrapper!.dataset.active = String(value);
    }

    function queue() {
      if (!frame && ready && inView && !document.hidden) frame = requestAnimationFrame(render);
    }

    function resize() {
      if (!image!.complete || !image!.naturalWidth) return;
      const { width: cssWidth, height: cssHeight } = canvas!.getBoundingClientRect();
      if (cssWidth < 1 || cssHeight < 1) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.round(cssWidth * dpr);
      const nextHeight = Math.round(cssHeight * dpr);
      if (ready && nextWidth === width && nextHeight === height && dpr === scale) return;
      scale = dpr;
      width = canvas!.width = nextWidth;
      height = canvas!.height = nextHeight;
      if (!reduced) {
        layer.width = width;
        layer.height = height;
        layerContext!.drawImage(image!, 0, 0, width, height);
        const source = layerContext!.getImageData(0, 0, width, height);
        sourcePixels = new Uint32Array(source.data.buffer);
        particles = sample(sourcePixels, width, height, scale);
        splats = layerContext!.createImageData(width, height);
        pixels = new Uint32Array(splats.data.buffer);
      }
      ready = true;
      drawPending = true;
      queue();
    }

    function base(alpha: number) {
      context!.clearRect(0, 0, width, height);
      if (alpha <= 0) return;
      const bleed = reduced ? 0 : 4 * scale;
      context!.globalAlpha = alpha;
      context!.drawImage(image!, parallax.x * scale - bleed, parallax.y * scale - bleed, width + bleed * 2, height + bleed * 2);
      context!.globalAlpha = 1;
    }

    function drawParticles(data: Particles, opacity: number) {
      pixels.fill(0);
      let glints = 0;
      for (let i = 0; i < data.count; i += 1) {
        const x = Math.round((data.x[i] + parallax.x) * scale);
        const y = Math.round((data.y[i] + parallax.y) * scale);
        if (x < 0 || y < 0 || x >= width - 1 || y >= height - 1) continue;
        const pixel = y * width + x;
        const color = data.colors[i];
        pixels[pixel] = color;
        pixels[pixel + 1] = color;
        pixels[pixel + width] = color;
        pixels[pixel + width + 1] = color;

        if (glints < maxGlints && i % 7 === 0 && data.vx[i] ** 2 + data.vy[i] ** 2 > 8) {
          glintX[glints] = x;
          glintY[glints++] = y;
        }
      }
      layerContext!.putImageData(splats, 0, 0);
      context!.globalAlpha = opacity;
      context!.drawImage(layer, 0, 0);
      context!.globalCompositeOperation = 'lighter';
      context!.globalAlpha = opacity * 0.32;
      context!.fillStyle = '#d4b896';
      context!.beginPath();
      for (let i = 0; i < glints; i += 1) {
        const size = (i % 5 === 0 ? 1.45 : 0.8) * scale;
        context!.rect(glintX[i], glintY[i], size, size);
      }
      context!.fill();
      context!.globalCompositeOperation = 'source-over';
      context!.globalAlpha = 1;
    }

    // Local dispersion: keep the crisp likeness everywhere, carve out only the cells whose
    // particles have left home, and splat those particles where they currently are.
    function drawLocal(data: Particles) {
      pixels.set(sourcePixels);
      const step = data.step;
      const half = step >> 1;
      let glints = 0;
      for (let i = 0; i < data.count; i += 1) {
        const ox = data.x[i] - data.homeX[i];
        const oy = data.y[i] - data.homeY[i];
        if (ox * ox + oy * oy < 0.5) continue;
        const hx = Math.round(data.homeX[i] * scale) - half;
        const hy = Math.round(data.homeY[i] * scale) - half;
        for (let yy = Math.max(0, hy); yy < Math.min(height, hy + step); yy += 1) {
          const row = yy * width;
          for (let xx = Math.max(0, hx); xx < Math.min(width, hx + step); xx += 1) pixels[row + xx] = backdrop;
        }
      }
      for (let i = 0; i < data.count; i += 1) {
        const ox = data.x[i] - data.homeX[i];
        const oy = data.y[i] - data.homeY[i];
        if (ox * ox + oy * oy < 0.5) continue;
        const x = Math.round(data.x[i] * scale);
        const y = Math.round(data.y[i] * scale);
        if (x < 0 || y < 0 || x >= width - 2 || y >= height - 2) continue;
        const pixel = y * width + x;
        const color = data.colors[i];
        pixels[pixel] = color;
        pixels[pixel + 1] = color;
        pixels[pixel + width] = color;
        pixels[pixel + width + 1] = color;
        if (scale < 1.5) continue;
        pixels[pixel + 2] = color;
        pixels[pixel + width * 2] = color;
        pixels[pixel + width + 2] = color;
        pixels[pixel + width * 2 + 1] = color;
        pixels[pixel + width * 2 + 2] = color;
        if (glints < maxGlints && i % 5 === 0 && data.vx[i] ** 2 + data.vy[i] ** 2 > 4) {
          glintX[glints] = x;
          glintY[glints++] = y;
        }
      }
      layerContext!.putImageData(splats, 0, 0);
      context!.clearRect(0, 0, width, height);
      const bleed = 4 * scale;
      context!.drawImage(layer, parallax.x * scale - bleed, parallax.y * scale - bleed, width + bleed * 2, height + bleed * 2);
      if (glints) {
        context!.globalCompositeOperation = 'lighter';
        context!.globalAlpha = 0.55;
        context!.fillStyle = '#e8cfa6';
        context!.beginPath();
        for (let i = 0; i < glints; i += 1) {
          const size = (i % 4 === 0 ? 2.2 : 1.2) * scale;
          context!.rect(glintX[i] + parallax.x * scale, glintY[i] + parallax.y * scale, size, size);
        }
        context!.fill();
        context!.globalCompositeOperation = 'source-over';
        context!.globalAlpha = 1;
      }
    }

    function assemble(data: Particles, progress: number) {
      const drift = (1 - progress) ** 2.65;
      const twist = (1 - progress) * Math.sin(progress * Math.PI) * 0.42;
      for (let i = 0; i < data.count; i += 1) {
        const x = data.homeX[i] + data.scatterX[i] * drift - data.scatterY[i] * twist;
        const y = data.homeY[i] + data.scatterY[i] * drift + data.scatterX[i] * twist;
        data.vx[i] = progress > 0.05 ? x - data.x[i] : 0;
        data.vy[i] = progress > 0.05 ? y - data.y[i] : 0;
        data.x[i] = x;
        data.y[i] = y;
      }
      const clarity = clamp((progress - 0.64) / 0.36, 0, 1);
      base(clarity ** 1.4);
      drawParticles(data, Math.min(1, (1 - clarity) * 1.55));
    }

    function drawDisturbance(data: Particles, dt: number) {
      let maxDisplacement = 0;
      const damping = 0.87 ** dt;
      for (let i = 0; i < data.count; i += 1) {
        const dx = data.homeX[i] - data.x[i];
        const dy = data.homeY[i] - data.y[i];
        data.vx[i] = (data.vx[i] + dx * 0.04 * dt) * damping;
        data.vy[i] = (data.vy[i] + dy * 0.04 * dt) * damping;
        data.x[i] += data.vx[i] * dt;
        data.y[i] += data.vy[i] * dt;
        maxDisplacement = Math.max(maxDisplacement, dx * dx + dy * dy, data.vx[i] ** 2 + data.vy[i] ** 2);
      }
      const displacement = Math.sqrt(maxDisplacement);
      settledFrames = displacement < 0.35 ? settledFrames + dt : 0;
      activity += (clamp(displacement / 55, 0, 0.92) - activity) * (1 - 0.74 ** dt);
      if (settledFrames >= 20) {
        activity = 0;
        setActive(false);
        base(1);
        return;
      }
      drawLocal(data);
    }

    function render(time: number) {
      frame = 0;
      if (!ready || !inView || document.hidden) return;
      const dt = lastTime ? clamp((time - lastTime) / 16.67, 0.2, 2) : 1;
      lastTime = time;
      const dx = target.x - parallax.x;
      const dy = target.y - parallax.y;
      const moving = Math.abs(dx) + Math.abs(dy) > 0.04;
      parallax.x += dx * 0.12;
      parallax.y += dy * 0.12;

      if (!reduced && started.current && !assembled.current && particles) {
        assembly = Math.max(0, assembly) + dt * 16.67;
        setActive(true);
        if (assembly < assemblyDuration) {
          assemble(particles, assembly / assemblyDuration);
        } else {
          assembled.current = true;
          setActive(false);
          for (let i = 0; i < particles.count; i += 1) {
            particles.x[i] = particles.homeX[i];
            particles.y[i] = particles.homeY[i];
            particles.vx[i] = 0;
            particles.vy[i] = 0;
          }
          base(1);
        }
      } else if (active && particles) {
        drawDisturbance(particles, dt);
      } else if (drawPending || moving) {
        base(1);
      }
      drawPending = false;
      wrapper!.dataset.ready = 'true';
      if (active || moving) queue();
      else lastTime = 0;
    }

    function move(event: PointerEvent) {
      if (reduced || !ready || !started.current || !particles || (event.pointerType === 'touch' && !event.isPrimary)) return;
      const bounds = canvas!.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const time = event.timeStamp;
      const previous = previousPointer;
      target.x = (x / bounds.width - 0.5) * 6;
      target.y = (y / bounds.height - 0.5) * 6;
      previousPointer = { x, y, time };
      queue();
      if (!previous || !assembled.current) return;

      const speed = Math.hypot(x - previous.x, y - previous.y) / Math.max(8, time - previous.time);
      const force = clamp(2.5 + speed * 16, 0, 42);
      let disturbed = false;
      for (let i = 0; i < particles.count; i += 1) {
        const dx = particles.x[i] - x;
        const dy = particles.y[i] - y;
        const squared = dx * dx + dy * dy;
        if (squared >= radius * radius) continue;
        const distance = Math.sqrt(squared);
        const falloff = (1 - distance / radius) ** 2;
        const push = falloff * force / Math.max(1, distance);
        particles.vx[i] = clamp(particles.vx[i] + (dx - dy * 0.55) * push + (Math.random() - 0.5) * falloff, -48, 48);
        particles.vy[i] = clamp(particles.vy[i] + (dy + dx * 0.55) * push + (Math.random() - 0.5) * falloff, -48, 48);
        disturbed = true;
      }
      if (disturbed) {
        settledFrames = 0;
        setActive(true);
      }
    }

    function leave() {
      previousPointer = null;
      target.x = 0;
      target.y = 0;
      queue();
    }

    function updateVisibility() {
      wrapper!.dataset.paused = String(!inView || document.hidden);
      if (!inView || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
        previousPointer = null;
        target.x = 0;
        target.y = 0;
      } else {
        queue();
      }
    }

    inView = typeof IntersectionObserver === 'undefined'
      || (wrapper.getBoundingClientRect().bottom > 0 && wrapper.getBoundingClientRect().top < window.innerHeight);
    wake.current = queue;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);
    const visibilityObserver = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          updateVisibility();
        })
      : null;
    visibilityObserver?.observe(wrapper);

    let resolution = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    function watchDpr() {
      resolution.removeEventListener('change', watchDpr);
      resolution = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      resolution.addEventListener('change', watchDpr);
      resize();
    }
    resolution.addEventListener('change', watchDpr);

    image.addEventListener('load', resize);
    canvas.addEventListener('pointermove', move, { passive: true });
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointercancel', leave);
    canvas.addEventListener('pointerup', leave);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', updateVisibility);
    resize();
    updateVisibility();

    return () => {
      wake.current = () => {};
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver?.disconnect();
      resolution.removeEventListener('change', watchDpr);
      image.removeEventListener('load', resize);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointercancel', leave);
      canvas.removeEventListener('pointerup', leave);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', updateVisibility);
      delete wrapper.dataset.ready;
      setActive(false);
    };
  }, [wrapperRef, canvasRef, imageRef, reduced]);
}
