import { useEffect, useRef } from 'react';

interface AmbientCanvasProps {
  intensity?: 'soft' | 'normal' | 'celebration';
  fireworks?: boolean;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
  phase: number;
  depth: number; // Parallax depth factor (0.3 - 1.0)
  color: string;
  glow: string;
  isBokeh: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  trail: { x: number; y: number }[];
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  gravity: number;
  twinkle: number;
  trail: { x: number; y: number }[];
}

interface SkyFlash {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

const EMBER_COLORS = [
  { color: '198, 22, 62', glow: 'rgba(163, 13, 50, 0.65)' },
  { color: '163, 13, 50', glow: 'rgba(140, 12, 42, 0.58)' },
  { color: '214, 180, 106', glow: 'rgba(214, 180, 106, 0.58)' },
  { color: '248, 224, 168', glow: 'rgba(248, 224, 168, 0.52)' },
];

const FIREWORK_PALETTES = [
  ['#fff4d6', '#f2d492', '#d6b46a', '#b88936'],
  ['#ffe9be', '#e8ba62', '#d42c54', '#f7d5dc'],
  ['#fff6dd', '#e3c072', '#a87d32', '#f3c6cf'],
  ['#fbe7b8', '#d6b46a', '#e89c54', '#fff8e8'],
];

export default function AmbientCanvas({
  intensity = 'normal',
  fireworks = false,
}: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Subtle smoothed pointer parallax offset
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetMx = (e.clientX / width - 0.5) * 2;
      targetMy = (e.clientY / height - 0.5) * 2;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const count =
      intensity === 'celebration'
        ? width < 640
          ? 48
          : 92
        : intensity === 'soft'
          ? width < 640
            ? 24
            : 44
          : width < 640
            ? 34
            : 66;

    const particles: FloatingParticle[] = Array.from({ length: count }, (_, idx) => {
      const palette =
        idx % 3 === 0 ? EMBER_COLORS[2 + (idx % 2)] : EMBER_COLORS[idx % 2];
      const isBokeh = idx % 6 === 0;
      const depth = 0.28 + Math.random() * 0.72;
      const baseAlpha = isBokeh
        ? 0.07 + Math.random() * 0.1
        : 0.24 + Math.random() * 0.62;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24 * depth,
        vy: -(0.12 + Math.random() * 0.42) * depth,
        size: isBokeh ? 12 + Math.random() * 24 : 1.0 + Math.random() * 2.5 * depth,
        alpha: baseAlpha,
        baseAlpha,
        phase: Math.random() * Math.PI * 2,
        depth,
        color: palette.color,
        glow: palette.glow,
        isBokeh,
      };
    });

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: SkyFlash[] = [];
    let fireworkTimer = 0;

    const launchRocket = (customX?: number) => {
      const startX = customX ?? width * (0.12 + Math.random() * 0.76);
      const targetY = height * (0.12 + Math.random() * 0.34);
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      rockets.push({
        x: startX,
        y: height + 12,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -(7.2 + Math.random() * 2.6),
        targetY,
        trail: [],
        color: palette[0],
      });
    };

    const explodeRocket = (x: number, y: number) => {
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const sparkCount = width < 640 ? 52 : 92;

      // Subtle atmospheric burst flash
      flashes.push({
        x,
        y,
        radius: width < 640 ? 110 : 180,
        alpha: 0.22,
        color: palette[0],
      });

      // Outer golden willow/chrysanthemum ring with trails
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.08;
        const speed = (1.8 + Math.random() * 3.4) * (width < 640 ? 0.76 : 1);
        const color = palette[Math.floor(Math.random() * palette.length)];
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.007 + Math.random() * 0.007,
          size: 1.4 + Math.random() * 1.7,
          color,
          gravity: 0.03 + Math.random() * 0.015,
          twinkle: Math.random() * Math.PI * 2,
          trail: [],
        });
      }

      // Secondary inner rosette shimmer
      const innerCount = width < 640 ? 18 : 28;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount + (Math.random() - 0.5) * 0.2;
        const speed = 0.65 + Math.random() * 1.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.96,
          decay: 0.011 + Math.random() * 0.008,
          size: 1.2 + Math.random() * 1.3,
          color: '#fff6de',
          gravity: 0.022,
          twinkle: Math.random() * Math.PI * 2,
          trail: [],
        });
      }
    };

    const launchTimers: number[] = [];
    if (fireworks && !prefersReducedMotion) {
      launchTimers.push(
        window.setTimeout(() => launchRocket(width * 0.22), 200),
        window.setTimeout(() => launchRocket(width * 0.78), 520),
        window.setTimeout(() => launchRocket(width * 0.5), 980),
        window.setTimeout(() => launchRocket(width * 0.36), 1620),
        window.setTimeout(() => launchRocket(width * 0.64), 1920)
      );
    }

    let time = 0;

    const render = () => {
      time += 0.016;
      mx += (targetMx - mx) * 0.04;
      my += (targetMy - my) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // Draw firework sky flashes behind particles
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.alpha *= 0.9;
        if (f.alpha < 0.008) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, `rgba(255, 232, 178, ${f.alpha})`);
        grad.addColorStop(0.5, `rgba(196, 132, 62, ${f.alpha * 0.35})`);
        grad.addColorStop(1, 'rgba(8, 6, 9, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw parallax floating embers & bokeh
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx + Math.sin(time * 0.65 + p.phase) * 0.18 * p.depth;
          p.y += p.vy;
          p.alpha = p.baseAlpha * (0.62 + 0.38 * Math.sin(time * 1.45 + p.phase));

          if (p.y < -36) {
            p.y = height + 30;
            p.x = Math.random() * width;
          }
          if (p.x < -36) p.x = width + 30;
          if (p.x > width + 36) p.x = -30;
        }

        const drawX = p.x - mx * 18 * p.depth;
        const drawY = p.y - my * 14 * p.depth;

        if (p.isBokeh) {
          const gradient = ctx.createRadialGradient(
            drawX,
            drawY,
            0,
            drawX,
            drawY,
            p.size
          );
          gradient.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
          gradient.addColorStop(0.6, `rgba(${p.color}, ${p.alpha * 0.32})`);
          gradient.addColorStop(1, `rgba(${p.color}, 0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.glow;
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Golden Fireworks Engine for Final Celebration
      if (fireworks && !prefersReducedMotion) {
        fireworkTimer += 1;
        if (fireworkTimer > 60 + Math.random() * 44) {
          launchRocket();
          if (Math.random() > 0.52) {
            window.setTimeout(() => launchRocket(), 220);
          }
          fireworkTimer = 0;
        }

        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 14) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.99;

          for (let t = 0; t < r.trail.length; t++) {
            const pt = r.trail[t];
            const ratio = (t + 1) / r.trail.length;
            ctx.fillStyle = `rgba(248, 224, 162, ${ratio * 0.72})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, ratio * 2.1, 0, Math.PI * 2);
            ctx.fill();
          }

          if (r.y <= r.targetY || r.vy >= -1.1) {
            explodeRocket(r.x, r.y);
            rockets.splice(i, 1);
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 5) s.trail.shift();

          s.vx *= 0.976;
          s.vy = s.vy * 0.976 + s.gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay;

          if (s.alpha <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          // Fading spark trail
          for (let t = 0; t < s.trail.length; t++) {
            const pt = s.trail[t];
            const tr = ((t + 1) / s.trail.length) * s.alpha * 0.36;
            ctx.fillStyle = s.color;
            ctx.globalAlpha = Math.max(0, tr);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, s.size * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }

          const twinkle = 0.7 + 0.3 * Math.sin(time * 20 + s.twinkle);
          ctx.save();
          ctx.globalAlpha = Math.max(0, s.alpha * twinkle);
          ctx.shadowBlur = 14;
          ctx.shadowColor = s.color;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      launchTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [intensity, fireworks]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
