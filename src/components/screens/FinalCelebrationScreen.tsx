import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Crosshair, Sparkles } from 'lucide-react';
import { GoldDivider } from '../LuxuryButton';

interface FinalCelebrationScreenProps {
  onReplay: () => void;
  onCelebrationChange?: (active: boolean) => void;
}

type Phase = 'aiming' | 'flying' | 'impact' | 'celebration';

interface TrailDot {
  x: number;
  y: number;
  alpha: number;
  size: number;
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  gravity: number;
}

const SAKSHI_CHARS = 'Sakshi'.split('');

const ORBIT_MOTES = [
  { id: 1, radius: '72px', duration: '11s', size: 3.5, delay: '0s' },
  { id: 2, radius: '90px', duration: '14s', size: 3, delay: '-4s' },
  { id: 3, radius: '62px', duration: '8.5s', size: 3, delay: '-2s' },
  { id: 4, radius: '104px', duration: '16.5s', size: 4, delay: '-7s' },
];

// Normalized stage coordinates (0–100%)
const HEART_POS = { x: 50, y: 31 };
const BOW_POS = { x: 50, y: 74 };

export default function FinalCelebrationScreen({
  onReplay,
  onCelebrationChange,
}: FinalCelebrationScreenProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  const [phase, setPhase] = useState<Phase>('aiming');
  // Start slightly off-center so the user intentionally aims onto the heart
  const [aimNorm, setAimNorm] = useState<{ x: number; y: number }>({ x: 37, y: 37 });
  const [missNotice, setMissNotice] = useState<boolean>(false);
  const [hasAimed, setHasAimed] = useState<boolean>(false);
  const [stringReleased, setStringReleased] = useState<boolean>(false);
  const [heartHitBounce, setHeartHitBounce] = useState<boolean>(false);
  const [flyingArrow, setFlyingArrow] = useState<{
    x: number;
    y: number;
    angleDeg: number;
    visible: boolean;
  }>({ x: 0, y: 0, angleDeg: 0, visible: false });

  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  // Notify parent when celebration fireworks should activate
  useEffect(() => {
    onCelebrationChange?.(phase === 'celebration');
    return () => {
      onCelebrationChange?.(false);
    };
  }, [phase, onCelebrationChange]);

  // Track arena dimensions for pixel-accurate bow angle, sightline, & hit detection
  useEffect(() => {
    const updateSize = () => {
      const rect = arenaRef.current?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
      const canvas = fxCanvasRef.current;
      if (canvas && rect) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [phase]);

  // Cleanup animation loops and timers
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Derived pixel coordinates
  const bowPx = {
    x: (BOW_POS.x / 100) * stageSize.w,
    y: (BOW_POS.y / 100) * stageSize.h,
  };
  const heartPx = {
    x: (HEART_POS.x / 100) * stageSize.w,
    y: (HEART_POS.y / 100) * stageSize.h,
  };
  const aimPx = {
    x: (aimNorm.x / 100) * stageSize.w,
    y: (aimNorm.y / 100) * stageSize.h,
  };

  // Clamp aim strictly above the bow so the bow aims cleanly forward/upward
  const dxAim = aimPx.x - bowPx.x;
  const dyAim = Math.min(-36, aimPx.y - bowPx.y);
  const aimAngleRad = Math.atan2(dyAim, dxAim);
  const aimAngleDeg = (aimAngleRad * 180) / Math.PI;
  // SVG bow artwork points straight UP (-90deg), so rotation delta is angle + 90
  const bowRotateDeg = aimAngleDeg + 90;

  // Check ray-to-heart intersection for responsive, accurate target lock indicator
  const heartRadiusX = Math.max(58, Math.min(92, stageSize.w * 0.088));
  const heartRadiusY = Math.max(56, Math.min(86, stageSize.h * 0.11));

  const checkRayHitsHeart = useCallback(
    (startX: number, startY: number, dirX: number, dirY: number) => {
      const len = Math.hypot(dirX, dirY) || 1;
      const ux = dirX / len;
      const uy = dirY / len;
      // Project heart center onto the aiming ray
      const t = (heartPx.x - startX) * ux + (heartPx.y - startY) * uy;
      if (t <= 0) return { hit: false, hitT: 0 };
      const closestX = startX + ux * t;
      const closestY = startY + uy * t;
      const normDist = Math.hypot(
        (closestX - heartPx.x) / heartRadiusX,
        (closestY - heartPx.y) / heartRadiusY
      );
      return { hit: normDist <= 1.08, hitT: t };
    },
    [heartPx.x, heartPx.y, heartRadiusX, heartRadiusY]
  );

  const lockResult = checkRayHitsHeart(bowPx.x, bowPx.y, dxAim, dyAim);
  const isLockedOn = lockResult.hit;

  // Update aim coordinates from pointer (mouse movement or touch drag)
  const updateAimFromClient = useCallback((clientX: number, clientY: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = ((clientX - rect.left) / rect.width) * 100;
    const relY = ((clientY - rect.top) / rect.height) * 100;
    setAimNorm({
      x: Math.max(6, Math.min(94, relX)),
      y: Math.max(10, Math.min(62, relY)),
    });
    setHasAimed(true);
    setMissNotice(false);
  }, []);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== 'aiming') return;
    // Mouse aims freely on hover; touch aims while actively dragging
    if (e.pointerType === 'mouse' || isDraggingRef.current) {
      updateAimFromClient(e.clientX, e.clientY);
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== 'aiming') return;
    isDraggingRef.current = true;
    updateAimFromClient(e.clientX, e.clientY);
  };

  const handlePointerEnd = () => {
    isDraggingRef.current = false;
  };

  // Keyboard arrow control for accessibility
  useEffect(() => {
    if (phase !== 'aiming') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 3.2;
      if (e.key === 'ArrowLeft') {
        setAimNorm((p) => ({ ...p, x: Math.max(6, p.x - step) }));
        setHasAimed(true);
      } else if (e.key === 'ArrowRight') {
        setAimNorm((p) => ({ ...p, x: Math.min(94, p.x + step) }));
        setHasAimed(true);
      } else if (e.key === 'ArrowUp') {
        setAimNorm((p) => ({ ...p, y: Math.max(10, p.y - step) }));
        setHasAimed(true);
      } else if (e.key === 'ArrowDown') {
        setAimNorm((p) => ({ ...p, y: Math.min(62, p.y + step) }));
        setHasAimed(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  // Spawn canvas-based cinematic trail & heart-impact burst
  const triggerImpactExplosion = useCallback((cx: number, cy: number) => {
    const canvas = fxCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const colors = ['#fff2d4', '#D7B779', '#ff8fb1', '#f03b6f', '#A7193D', '#ffd9e4'];
    const particles: BurstParticle[] = Array.from({ length: 76 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 76 + (Math.random() - 0.5) * 0.25;
      const speed = 2.0 + Math.random() * 5.8;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        size: 1.8 + Math.random() * 3.8,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.012,
        color: colors[i % colors.length],
        gravity: 0.055 + Math.random() * 0.03,
      };
    });

    let ringRadius = 18;
    let ringAlpha = 0.9;
    let ring2Radius = 8;
    let ring2Alpha = 0.72;

    const animateBurst = () => {
      ctx.clearRect(0, 0, stageSize.w, stageSize.h);

      // Primary golden shockwave ring
      if (ringAlpha > 0.01) {
        ringRadius += 6.5;
        ringAlpha *= 0.92;
        ctx.save();
        ctx.strokeStyle = `rgba(215, 183, 121, ${ringAlpha})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Secondary pink-crimson aura ring
      if (ring2Alpha > 0.01) {
        ring2Radius += 4.6;
        ring2Alpha *= 0.935;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 120, 158, ${ring2Alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, ring2Radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      let alive = false;
      for (const p of particles) {
        if (p.alpha <= 0) continue;
        alive = true;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (alive || ringAlpha > 0.01 || ring2Alpha > 0.01) {
        rafRef.current = requestAnimationFrame(animateBurst);
      } else {
        ctx.clearRect(0, 0, stageSize.w, stageSize.h);
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animateBurst);
  }, [stageSize.w, stageSize.h]);

  // Intentional user-triggered shot
  const handleShoot = () => {
    if (phase !== 'aiming') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { hit, hitT } = checkRayHitsHeart(bowPx.x, bowPx.y, dxAim, dyAim);
    const len = Math.hypot(dxAim, dyAim) || 1;
    const ux = dxAim / len;
    const uy = dyAim / len;

    // Determine flight endpoint
    const endDist = hit
      ? hitT
      : Math.hypot(stageSize.w, stageSize.h) * 0.95;

    const startX = bowPx.x + ux * 26;
    const startY = bowPx.y + uy * 26;
    const endX = bowPx.x + ux * endDist;
    const endY = bowPx.y + uy * endDist;

    setMissNotice(false);
    setStringReleased(true);
    setPhase('flying');

    if (prefersReducedMotion) {
      if (hit) {
        setHeartHitBounce(true);
        setPhase('impact');
        timerRef.current = window.setTimeout(() => setPhase('celebration'), 650);
      } else {
        setStringReleased(false);
        setMissNotice(true);
        setPhase('aiming');
      }
      return;
    }

    const canvas = fxCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    const trail: TrailDot[] = [];
    const duration = hit ? 540 : 620;
    const startTime = performance.now();

    const stepFlight = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);
      // Crisp launch, silky deceleration right into the heart
      const easedT = hit ? 1 - Math.pow(1 - rawT, 2.2) : rawT;

      const curX = startX + (endX - startX) * easedT;
      const curY = startY + (endY - startY) * easedT;

      setFlyingArrow({
        x: curX,
        y: curY,
        angleDeg: aimAngleDeg + 90,
        visible: true,
      });

      // Emit glowing trail ribbon dots onto fx canvas
      if (ctx) {
        for (let i = 0; i < 2; i++) {
          trail.push({
            x: curX + (Math.random() - 0.5) * 4,
            y: curY + (Math.random() - 0.5) * 4,
            alpha: 0.92,
            size: 1.6 + Math.random() * 2.4,
            color: i % 2 === 0 ? '#D7B779' : '#ff8fb1',
          });
        }
        ctx.clearRect(0, 0, stageSize.w, stageSize.h);
        for (let i = trail.length - 1; i >= 0; i--) {
          const d = trail[i];
          d.alpha -= 0.036;
          if (d.alpha <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = d.alpha;
          ctx.shadowBlur = 10;
          ctx.shadowColor = d.color;
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(stepFlight);
      } else {
        setFlyingArrow((prev) => ({ ...prev, visible: false }));
        if (hit) {
          setPhase('impact');
          setHeartHitBounce(true);
          triggerImpactExplosion(heartPx.x, heartPx.y);
          timerRef.current = window.setTimeout(() => {
            setPhase('celebration');
          }, 1250);
        } else {
          if (ctx) ctx.clearRect(0, 0, stageSize.w, stageSize.h);
          setStringReleased(false);
          setMissNotice(true);
          setPhase('aiming');
        }
      }
    };

    rafRef.current = requestAnimationFrame(stepFlight);
  };

  const handleReplayShot = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const ctx = fxCanvasRef.current?.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, stageSize.w, stageSize.h);
    setHeartHitBounce(false);
    setStringReleased(false);
    setMissNotice(false);
    setHasAimed(false);
    setAimNorm({ x: 37, y: 37 });
    setFlyingArrow({ x: 0, y: 0, angleDeg: 0, visible: false });
    setPhase('aiming');
  };

  // Compute sightline endpoint extending slightly past aim pointer
  const sightLen = Math.hypot(dxAim, dyAim) || 1;
  const sightEndX = bowPx.x + (dxAim / sightLen) * Math.min(sightLen, stageSize.h * 0.62);
  const sightEndY = bowPx.y + (dyAim / sightLen) * Math.min(sightLen, stageSize.h * 0.62);

  return (
    <section className="relative min-h-screen w-full overflow-hidden">
      {/* Subtle cinema opening veil lift */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.78 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed inset-0 z-20 bg-[#080609]"
      />

      <AnimatePresence mode="wait">
        {phase !== 'celebration' ? (
          /* ═══════════════════════════════════════════════
             PHASES 1–3: INTERACTIVE HEART SHOT EXPERIENCE
             ═══════════════════════════════════════════════ */
          <motion.div
            key="heart-shot-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex min-h-screen w-full flex-col items-center justify-between"
          >
            {/* Interactive Pointer Arena (Mouse Move / Touch Drag) */}
            <div
              ref={arenaRef}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              className="relative h-screen w-full cursor-crosshair touch-none select-none overflow-hidden"
            >
              {/* High-FPS Canvas for Glowing Arrow Trail & Impact Burst */}
              <canvas
                ref={fxCanvasRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30"
              />

              {/* Top Editorial Introduction */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center px-6 pt-8 text-center sm:pt-11">
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.15 }}
                  className="text-[10px] font-medium uppercase tracking-[0.36em] text-[#D7B779]/85 sm:text-[11px]"
                >
                  The Final Heart Shot
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.95, delay: 0.35 }}
                  className="mt-2 font-serif text-[clamp(1.75rem,4.2vw,2.65rem)] font-light italic text-[#F8F0E8]"
                >
                  One Last Little Surprise...
                </motion.h2>
              </div>

              {/* Dotted Champagne Sightline SVG Overlay */}
              {phase === 'aiming' && (
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                >
                  <line
                    x1={bowPx.x}
                    y1={bowPx.y - 8}
                    x2={sightEndX}
                    y2={sightEndY}
                    stroke={
                      isLockedOn
                        ? 'rgba(248, 224, 168, 0.56)'
                        : 'rgba(215, 183, 121, 0.28)'
                    }
                    strokeWidth={isLockedOn ? '1.6' : '1.15'}
                    strokeDasharray="4 9"
                    strokeLinecap="round"
                  />
                </svg>
              )}

              {/* Subtle Interactive Aiming Reticle */}
              {phase === 'aiming' && (
                <div
                  aria-hidden="true"
                  style={{
                    left: `${aimPx.x}px`,
                    top: `${aimPx.y}px`,
                  }}
                  className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
                >
                  <div
                    className={`relative flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-200 ${
                      isLockedOn
                        ? 'scale-110 border-[#D7B779] shadow-[0_0_24px_rgba(215,183,121,0.58),0_0_40px_rgba(240,59,111,0.32)]'
                        : 'border-[#D7B779]/50 shadow-[0_0_12px_rgba(215,183,121,0.2)]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ff8fb1] shadow-[0_0_8px_#ff8fb1]" />
                    <span className="absolute -top-1.5 h-2 w-px bg-[#D7B779]/85" />
                    <span className="absolute -bottom-1.5 h-2 w-px bg-[#D7B779]/85" />
                    <span className="absolute -left-1.5 h-px w-2 bg-[#D7B779]/85" />
                    <span className="absolute -right-1.5 h-px w-2 bg-[#D7B779]/85" />
                  </div>
                </div>
              )}

              {/* Glossy 3D Pink-Red Floating Heart Target */}
              <div
                style={{
                  left: `${HEART_POS.x}%`,
                  top: `${HEART_POS.y}%`,
                }}
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              >
                {/* Warm Ambient Heart Halo */}
                <div
                  aria-hidden="true"
                  className={`absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-500 ${
                    phase === 'impact'
                      ? 'h-[360px] w-[360px] bg-[radial-gradient(circle,rgba(255,216,158,0.65)_0%,rgba(240,59,111,0.55)_42%,transparent_72%)]'
                      : isLockedOn
                        ? 'h-[260px] w-[260px] bg-[radial-gradient(circle,rgba(215,183,121,0.34)_0%,rgba(240,59,111,0.42)_44%,transparent_74%)]'
                        : 'h-[220px] w-[220px] bg-[radial-gradient(circle,rgba(240,59,111,0.32)_0%,rgba(167,25,61,0.2)_45%,transparent_74%)]'
                  }`}
                />

                {/* Soft Concentric Target Halo Rings */}
                <div
                  aria-hidden="true"
                  className={`absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-300 sm:h-48 sm:w-48 ${
                    isLockedOn
                      ? 'scale-105 border-[#D7B779]/70 shadow-[0_0_28px_rgba(215,183,121,0.35)]'
                      : 'border-[#D7B779]/22'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D7B779]/10 sm:h-60 sm:w-60"
                />

                <motion.div
                  animate={
                    heartHitBounce
                      ? {
                          scale: [1, 1.38, 0.92, 1.18, 1.12],
                          rotate: [0, -5, 4, -2, 0],
                        }
                      : {
                          y: [0, -9, 0],
                          scale: isLockedOn ? 1.06 : 1,
                        }
                  }
                  transition={
                    heartHitBounce
                      ? { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
                      : {
                          y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                          scale: { duration: 0.3 },
                        }
                  }
                >
                  <svg
                    viewBox="0 0 140 128"
                    className={`h-28 w-32 drop-shadow-[0_18px_42px_rgba(214,34,82,0.58)] sm:h-36 sm:w-40 ${
                      phase === 'impact' ? 'brightness-125' : ''
                    }`}
                    aria-label="Glowing heart target"
                  >
                    <defs>
                      <radialGradient id="targetHeartGloss" cx="36%" cy="28%" r="72%">
                        <stop offset="0%" stopColor="#ffd1e0" />
                        <stop offset="22%" stopColor="#ff6f9c" />
                        <stop offset="56%" stopColor="#c91848" />
                        <stop offset="86%" stopColor="#6a0924" />
                        <stop offset="100%" stopColor="#360614" />
                      </radialGradient>
                      <radialGradient id="targetHeartInner" cx="50%" cy="68%" r="55%">
                        <stop offset="0%" stopColor="rgba(255,152,186,0.45)" />
                        <stop offset="100%" stopColor="rgba(255,152,186,0)" />
                      </radialGradient>
                      <linearGradient id="targetHeartRim" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#fff4de" stopOpacity="0.95" />
                        <stop offset="48%" stopColor="#D7B779" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#ff88ad" stopOpacity="0.55" />
                      </linearGradient>
                    </defs>

                    <path
                      d="M70 116 C70 116 14 80 14 41 C14 21 30 8 47 8 C58 8 66 14 70 24 C74 14 82 8 93 8 C110 8 126 21 126 41 C126 80 70 116 70 116 Z"
                      fill="url(#targetHeartGloss)"
                      stroke="url(#targetHeartRim)"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M70 116 C70 116 14 80 14 41 C14 21 30 8 47 8 C58 8 66 14 70 24 C74 14 82 8 93 8 C110 8 126 21 126 41 C126 80 70 116 70 116 Z"
                      fill="url(#targetHeartInner)"
                    />
                    {/* Glossy 3D studio reflection arcs */}
                    <path
                      d="M32 39 C32 25 40 18 50 18"
                      fill="none"
                      stroke="rgba(255, 246, 250, 0.72)"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                    />
                    <ellipse
                      cx="34"
                      cy="54"
                      rx="3.2"
                      ry="5"
                      transform="rotate(-18 34 54)"
                      fill="rgba(255, 246, 250, 0.48)"
                    />
                    {/* Subtle champagne gold center target gleam */}
                    <circle
                      cx="70"
                      cy="58"
                      r="5"
                      fill="none"
                      stroke="rgba(255, 232, 186, 0.45)"
                      strokeWidth="1.2"
                    />
                    <circle cx="70" cy="58" r="1.8" fill="rgba(255, 240, 210, 0.75)" />
                  </svg>
                </motion.div>
              </div>

              {/* Impact Flash Flare */}
              <AnimatePresence>
                {phase === 'impact' && (
                  <motion.div
                    initial={{ scale: 0.2, opacity: 0.95 }}
                    animate={{ scale: 4.2, opacity: 0 }}
                    transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                    style={{ left: `${HEART_POS.x}%`, top: `${HEART_POS.y}%` }}
                    className="pointer-events-none absolute z-30 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,244,218,0.95)_0%,rgba(255,140,176,0.5)_38%,transparent_72%)] blur-xl"
                  />
                )}
              </AnimatePresence>

              {/* Flying Decorative Golden Arrow */}
              {flyingArrow.visible && (
                <div
                  aria-hidden="true"
                  style={{
                    left: `${flyingArrow.x}px`,
                    top: `${flyingArrow.y}px`,
                    transform: `translate(-50%, -50%) rotate(${flyingArrow.angleDeg}deg)`,
                  }}
                  className="pointer-events-none absolute z-30"
                >
                  <svg viewBox="0 0 28 96" className="h-24 w-7 overflow-visible drop-shadow-[0_0_12px_rgba(215,183,121,0.8)]">
                    <defs>
                      <linearGradient id="arrowFlyGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fff4d6" />
                        <stop offset="55%" stopColor="#D7B779" />
                        <stop offset="100%" stopColor="#946e2b" />
                      </linearGradient>
                    </defs>
                    {/* Glowing shaft */}
                    <line
                      x1="14"
                      y1="14"
                      x2="14"
                      y2="88"
                      stroke="url(#arrowFlyGold)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    {/* Heart-styled glowing pink-gold tip */}
                    <path
                      d="M14 2 C10 10 5 14 14 20 C23 14 18 10 14 2 Z"
                      fill="#ff8fb1"
                      stroke="#fff0d0"
                      strokeWidth="1"
                    />
                    {/* Crimson & gold decorative fletching */}
                    <path d="M14 72 L5 86 L14 82 Z" fill="#A7193D" opacity="0.95" />
                    <path d="M14 72 L23 86 L14 82 Z" fill="#D7B779" opacity="0.95" />
                  </svg>
                </div>
              )}

              {/* Sculpted Golden & Burgundy Bow Pivot */}
              <div
                style={{
                  left: `${BOW_POS.x}%`,
                  top: `${BOW_POS.y}%`,
                  transform: `translate(-50%, -50%) rotate(${bowRotateDeg}deg)`,
                }}
                className="pointer-events-none absolute z-20 will-change-transform"
              >
                <svg
                  viewBox="0 0 180 140"
                  className="h-28 w-40 overflow-visible drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)] sm:h-32 sm:w-44"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="bowGoldLimb" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#9c7530" />
                      <stop offset="28%" stopColor="#f5dfb0" />
                      <stop offset="52%" stopColor="#D7B779" />
                      <stop offset="76%" stopColor="#fff0ca" />
                      <stop offset="100%" stopColor="#8a6322" />
                    </linearGradient>
                    <linearGradient id="bowGripVelvet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A7193D" />
                      <stop offset="55%" stopColor="#5a0c21" />
                      <stop offset="100%" stopColor="#360A19" />
                    </linearGradient>
                  </defs>

                  {/* Taut Bowstring — pulls back softly while aiming, snaps straight on release */}
                  <polyline
                    points={
                      stringReleased
                        ? '16,68 90,68 164,68'
                        : '16,68 90,94 164,68'
                    }
                    fill="none"
                    stroke="rgba(248, 240, 232, 0.65)"
                    strokeWidth="1.25"
                    className="transition-all duration-150"
                  />

                  {/* Curved Recurve Gold Limbs */}
                  <path
                    d="M16 68 C22 44 48 28 74 32 C82 33 86 35 90 35 C94 35 98 33 106 32 C132 28 158 44 164 68"
                    fill="none"
                    stroke="url(#bowGoldLimb)"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  {/* Delicate specular edge along bow */}
                  <path
                    d="M21 63 C28 43 52 30 75 33 C82 34 86 35 90 35 C94 35 98 34 105 33 C128 30 152 43 159 63"
                    fill="none"
                    stroke="rgba(255, 248, 234, 0.55)"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />

                  {/* Gold limb nock tips */}
                  <circle cx="16" cy="68" r="3.4" fill="#f5dfb0" />
                  <circle cx="164" cy="68" r="3.4" fill="#f5dfb0" />

                  {/* Burgundy Velvet Wrapped Center Riser Grip */}
                  <rect
                    x="77"
                    y="28"
                    width="26"
                    height="14"
                    rx="5"
                    fill="url(#bowGripVelvet)"
                    stroke="#D7B779"
                    strokeWidth="1.2"
                  />
                  {/* Fine center gold wrap rings */}
                  <line x1="84" y1="28.5" x2="84" y2="41.5" stroke="#D7B779" strokeWidth="1" opacity="0.8" />
                  <line x1="96" y1="28.5" x2="96" y2="41.5" stroke="#D7B779" strokeWidth="1" opacity="0.8" />

                  {/* Nocked Decorative Arrow (shown while aiming) */}
                  {phase === 'aiming' && (
                    <g>
                      <line
                        x1="90"
                        y1="-14"
                        x2="90"
                        y2="94"
                        stroke="#f3dfb0"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      {/* Heart-tipped glowing arrowhead */}
                      <path
                        d="M90 -24 C86 -16 81 -12 90 -6 C99 -12 94 -16 90 -24 Z"
                        fill={isLockedOn ? '#ff94b6' : '#ff6f9c'}
                        stroke="#fff4de"
                        strokeWidth="1"
                      />
                      {/* Decorative crimson & champagne fletching */}
                      <path d="M90 78 L82 93 L90 88 Z" fill="#A7193D" />
                      <path d="M90 78 L98 93 L90 88 Z" fill="#D7B779" />
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Bottom Glass Control Bar — Separate from Drag Arena so SHOOT Never Misfires */}
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-3 px-5 pb-7 sm:pb-9">
              <AnimatePresence mode="wait">
                {missNotice ? (
                  <motion.p
                    key="miss-msg"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-xs font-light tracking-[0.14em] text-[#ff9bb8]"
                  >
                    So close — adjust your aim onto the heart and try again.
                  </motion.p>
                ) : (
                  <motion.p
                    key="hint-msg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[10.5px] uppercase tracking-[0.22em] text-[#B9AAB0]/85"
                  >
                    {isLockedOn
                      ? 'Aligned · Ready to shoot'
                      : hasAimed
                        ? 'Guide the reticle onto the heart'
                        : 'Move or drag to aim · Press Shoot'}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={handleShoot}
                disabled={phase !== 'aiming'}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Shoot the arrow at the heart"
                className={`pointer-events-auto group relative inline-flex min-h-[52px] min-w-[208px] items-center justify-center gap-3 overflow-hidden rounded-full border px-11 py-3.5 text-xs font-medium uppercase tracking-[0.28em] backdrop-blur-xl transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/85 disabled:cursor-not-allowed disabled:opacity-45 ${
                  isLockedOn
                    ? 'border-[#F8F0E8]/90 bg-gradient-to-b from-[#d12456] via-[#A7193D] to-[#4a081d] text-[#F8F0E8] shadow-[0_0_46px_rgba(240,59,111,0.68),0_0_24px_rgba(215,183,121,0.45),0_14px_34px_rgba(0,0,0,0.65)]'
                    : 'border-[#D7B779]/60 bg-gradient-to-b from-[#8f1435]/90 via-[#5a0d23]/92 to-[#2a0612]/94 text-[#F8F0E8] shadow-[0_0_28px_rgba(167,25,61,0.4),0_14px_34px_rgba(0,0,0,0.62)] hover:border-[#D7B779]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F8F0E8]/28 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-[#F8F0E8]/55 to-transparent"
                />
                <Crosshair className="relative z-10 h-4 w-4 text-[#D7B779]" />
                <span className="relative z-10">Shoot</span>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          /* ═══════════════════════════════════════════════
             PHASE 4: GRAND HAPPY NEW YEAR 2027 REVEAL
             ═══════════════════════════════════════════════ */
          <motion.div
            key="grand-reveal"
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex min-h-screen w-full flex-col items-center justify-center px-6 py-16 text-center"
          >
            {/* Expanding golden burst flare */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.25, opacity: 0.85 }}
              animate={{ scale: 3.1, opacity: 0 }}
              transition={{ duration: 2.3, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(248,240,232,0.6)_0%,rgba(215,183,121,0.32)_40%,transparent_72%)] blur-2xl"
            />

            {/* Soft deep crimson-gold halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(167,25,61,0.34)_0%,rgba(215,183,121,0.16)_40%,rgba(8,6,9,0)_74%)] blur-3xl animate-soft-glow sm:h-[680px] sm:w-[680px]"
            />

            <div className="relative z-10 flex max-w-4xl flex-col items-center">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, delay: 0.2 }}
                className="mb-7 text-[10px] font-medium uppercase tracking-[0.38em] text-[#D7B779]/85 sm:text-[11px]"
              >
                A Little Forever
              </motion.p>

              {/* Main Reveal Text with Character-by-Character Sakshi Reveal */}
              <h1 className="font-serif text-[clamp(2.5rem,7vw,5.2rem)] font-light leading-[1.12] tracking-[0.02em] drop-shadow-[0_12px_42px_rgba(167,25,61,0.48)] [text-wrap:balance]">
                <motion.span
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.95, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="gold-shimmer-text inline"
                >
                  Happy New Year 2027,{' '}
                </motion.span>
                <span className="inline-flex whitespace-nowrap">
                  {SAKSHI_CHARS.map((char, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{
                        duration: 0.85,
                        delay: 0.72 + idx * 0.09,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="inline-block font-normal text-[#fff3df] drop-shadow-[0_0_24px_rgba(255,140,176,0.55)]"
                      style={{
                        background:
                          'linear-gradient(120deg, #fff6e6 12%, #ffd4e3 48%, #D7B779 88%)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                      }}
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 1.32, ease: [0.16, 1, 0.3, 1] }}
                  className="ml-2 inline-block align-baseline"
                >
                  ❤️
                </motion.span>
              </h1>

              <motion.div
                initial={{ opacity: 0, scaleX: 0.25 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.95, delay: 1.48, ease: [0.16, 1, 0.3, 1] }}
                className="my-7 sm:my-8"
              >
                <GoldDivider />
              </motion.div>

              {/* Exact Subtext */}
              <motion.p
                initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.05, delay: 1.72, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-xl font-serif text-xl font-light italic leading-relaxed text-[#F8F0E8]/94 sm:text-2xl [text-wrap:balance]"
              >
                Here's to more laughter, more little moments, and beautiful memories together.
              </motion.p>

              {/* Elegant Animated Heart BENEATH the Message */}
              <motion.div
                initial={{ opacity: 0, scale: 0.45, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1.25, delay: 2.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative mt-11 flex items-center justify-center sm:mt-14"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.78, opacity: 0.55 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  transition={{ duration: 3.1, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute h-24 w-24 rounded-full border border-[#D7B779]/42 sm:h-28 sm:w-28"
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.78, opacity: 0.48 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 3.1, delay: 1.55, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute h-24 w-24 rounded-full border border-[#ff6f9c]/42 sm:h-28 sm:w-28"
                />

                <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {ORBIT_MOTES.map((mote) => (
                    <span
                      key={mote.id}
                      style={
                        {
                          '--orbit-radius': mote.radius,
                          '--orbit-duration': mote.duration,
                          animationDelay: mote.delay,
                          width: mote.size,
                          height: mote.size,
                        } as CSSProperties
                      }
                      className="animate-orbit-glow absolute rounded-full bg-[#F8F0E8] shadow-[0_0_12px_rgba(215,183,121,0.92)]"
                    />
                  ))}
                </div>

                <svg
                  viewBox="0 0 120 110"
                  className="relative z-10 h-20 w-24 animate-heart-beat sm:h-24 sm:w-28"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="revealHeartGloss" cx="38%" cy="28%" r="74%">
                      <stop offset="0%" stopColor="#ffd1e0" />
                      <stop offset="28%" stopColor="#ff5f8f" />
                      <stop offset="68%" stopColor="#A7193D" />
                      <stop offset="100%" stopColor="#360A19" />
                    </radialGradient>
                    <linearGradient id="revealHeartRim" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#F8F0E8" stopOpacity="0.95" />
                      <stop offset="50%" stopColor="#D7B779" stopOpacity="0.68" />
                      <stop offset="100%" stopColor="#ff8fb1" stopOpacity="0.62" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M60 100 C60 100 12 69 12 36 C12 19 25 8 40 8 C49 8 56 13 60 21 C64 13 71 8 80 8 C95 8 108 19 108 36 C108 69 60 100 60 100 Z"
                    fill="url(#revealHeartGloss)"
                    stroke="url(#revealHeartRim)"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M27 35 C27 24 33 17 42 17"
                    fill="none"
                    stroke="rgba(255, 246, 250, 0.56)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </motion.div>

              {/* Subtle Replay Controls */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9, delay: 2.75 }}
                className="mt-14 flex flex-wrap items-center justify-center gap-3.5"
              >
                <button
                  type="button"
                  onClick={handleReplayShot}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#D7B779]/34 bg-[#12080E]/62 px-5 py-2 text-[11px] uppercase tracking-[0.2em] text-[#D7B779] backdrop-blur-md transition-all duration-250 hover:border-[#D7B779]/75 hover:bg-[#360A19]/75 hover:text-[#F8F0E8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D7B779]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Replay Shot</span>
                </button>
                <button
                  type="button"
                  onClick={onReplay}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#D7B779]/22 bg-[#12080E]/48 px-5 py-2 text-[11px] uppercase tracking-[0.2em] text-[#B9AAB0] backdrop-blur-md transition-all duration-250 hover:border-[#D7B779]/60 hover:bg-[#360A19]/68 hover:text-[#F8F0E8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D7B779]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Replay From Start</span>
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
