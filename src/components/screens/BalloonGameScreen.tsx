import { useState, useCallback, useMemo, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, LockKeyholeOpen } from 'lucide-react';
import { BALLOON_THEMES, type BalloonTheme } from '../../data/content';
import LuxuryButton, { GoldDivider } from '../LuxuryButton';

interface BalloonGameScreenProps {
  onNext: () => void;
}

interface BurstParticle {
  id: string;
  angle: number;
  distance: number;
  size: number;
  color: string;
  rotation: number;
  isShard: boolean;
}

export default function BalloonGameScreen({ onNext }: BalloonGameScreenProps) {
  const [poppedIds, setPoppedIds] = useState<number[]>([]);
  const [burstMap, setBurstMap] = useState<Record<number, BurstParticle[]>>({});

  const poppedCount = poppedIds.length;
  const allPopped = poppedCount === BALLOON_THEMES.length;
  const progressPct = (poppedCount / BALLOON_THEMES.length) * 100;

  const unlockConfetti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        angle: (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.25,
        distance: 68 + Math.random() * 96,
        size: 5 + Math.random() * 5,
        color:
          i % 4 === 0
            ? '#F8F0E8'
            : i % 3 === 0
              ? '#D7B779'
              : i % 2 === 0
                ? '#e63c65'
                : '#A30D32',
        rotate: (Math.random() - 0.5) * 320,
      })),
    []
  );

  const handlePop = useCallback(
    (balloon: BalloonTheme) => {
      if (poppedIds.includes(balloon.id)) return;

      const particles: BurstParticle[] = Array.from({ length: 22 }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / 22 + (Math.random() - 0.5) * 0.28;
        const isShard = idx % 3 !== 0;
        return {
          id: `${balloon.id}-${idx}`,
          angle,
          distance: isShard ? 46 + Math.random() * 64 : 28 + Math.random() * 44,
          size: isShard ? 5 + Math.random() * 6 : 2.8 + Math.random() * 3.2,
          color:
            idx % 4 === 0
              ? '#F8F0E8'
              : idx % 3 === 0
                ? '#D7B779'
                : idx % 2 === 0
                  ? balloon.highlight
                  : balloon.body,
          rotation: Math.random() * 360,
          isShard,
        };
      });

      setBurstMap((prev) => ({ ...prev, [balloon.id]: particles }));
      setPoppedIds((prev) => [...prev, balloon.id]);
    },
    [poppedIds]
  );

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center px-5 py-24 sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        {/* Editorial Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D7B779]/85 tabular-nums sm:text-[11px]">
            Act I
          </p>
          <h2 className="font-serif text-[clamp(2.5rem,5.8vw,4.1rem)] font-light leading-tight text-[#F8F0E8] [text-wrap:balance]">
            Pop Every Balloon
          </h2>
          <GoldDivider className="my-4" />
          <p className="text-sm font-light text-[#B9AAB0] sm:text-[15px]">
            Tap each balloon to release it and unlock the next chapter.
          </p>
        </motion.div>

        {/* Sleek Restrained Progress Hairline Strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="mt-8 flex w-full max-w-xs flex-col items-center gap-3"
        >
          <div className="flex w-full items-baseline justify-between text-xs tracking-[0.14em] tabular-nums">
            <span className="font-light uppercase text-[#B9AAB0]">Progress</span>
            <div className="flex items-baseline gap-1 text-[#D7B779]">
              <motion.span
                key={poppedCount}
                initial={{ scale: 1.3, opacity: 0.55 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="font-serif text-2xl font-medium text-[#F8F0E8]"
              >
                {poppedCount}/10
              </motion.span>
              <span className="ml-1 text-xs text-[#D7B779]/85">balloons popped</span>
            </div>
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#240B14]">
            <motion.div
              className="h-full bg-gradient-to-r from-[#A7193D] via-[#D7B779] to-[#F8F0E8] shadow-[0_0_12px_rgba(215,183,121,0.65)]"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </motion.div>

        {/* Open-Air Cinematic Stage — 10 Balloons Floating Freely in Darkness */}
        <div className="relative mt-14 grid w-full max-w-4xl grid-cols-2 place-items-center gap-x-5 gap-y-10 sm:grid-cols-5 sm:gap-x-8 sm:gap-y-12">
          {BALLOON_THEMES.map((balloon, index) => {
            const isPopped = poppedIds.includes(balloon.id);
            const particles = burstMap[balloon.id] ?? [];

            return (
              <motion.div
                key={balloon.id}
                initial={{ opacity: 0, y: 34, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.78,
                  delay: 0.08 + index * 0.055,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ marginTop: `${balloon.offsetY * 0.95}px` }}
                className="relative flex h-44 w-28 items-center justify-center sm:h-52 sm:w-32"
              >
                <AnimatePresence mode="popLayout">
                  {!isPopped && (
                    <motion.button
                      key={`balloon-${balloon.id}`}
                      type="button"
                      onClick={() => handlePop(balloon)}
                      aria-label={`Pop balloon ${balloon.id} (${balloon.name})`}
                      whileHover={{ scale: 1.09, y: -10 }}
                      whileTap={{ scale: 0.89 }}
                      exit={{
                        scale: [1, 1.34, 0.08],
                        opacity: [1, 0.95, 0],
                        transition: { duration: 0.22, ease: 'easeOut' },
                      }}
                      style={
                        {
                          '--float-duration': balloon.duration,
                          '--float-delay': balloon.delay,
                        } as CSSProperties
                      }
                      className="group relative flex h-full w-full flex-col items-center justify-start rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/75 animate-balloon-float"
                    >
                      {/* Subtle atmospheric colored under-glow */}
                      <span
                        aria-hidden="true"
                        style={{ background: balloon.glow }}
                        className="pointer-events-none absolute top-7 h-24 w-20 rounded-full opacity-42 blur-2xl transition-opacity duration-300 group-hover:opacity-88"
                      />

                      <svg
                        viewBox="0 0 110 176"
                        className="relative z-10 h-full w-full overflow-visible drop-shadow-[0_22px_28px_rgba(0,0,0,0.62)] transition-[filter] duration-250 group-hover:drop-shadow-[0_26px_34px_rgba(215,183,121,0.34)]"
                        aria-hidden="true"
                      >
                        <defs>
                          <radialGradient
                            id={`silk-grad-${balloon.id}`}
                            cx="32%"
                            cy="25%"
                            r="76%"
                          >
                            <stop offset="0%" stopColor={balloon.highlight} />
                            <stop offset="36%" stopColor={balloon.body} />
                            <stop offset="80%" stopColor={balloon.deep} />
                            <stop offset="100%" stopColor="#12040a" />
                          </radialGradient>
                          <radialGradient
                            id={`bounce-grad-${balloon.id}`}
                            cx="74%"
                            cy="78%"
                            r="48%"
                          >
                            <stop offset="0%" stopColor="rgba(248,240,232,0.22)" />
                            <stop offset="100%" stopColor="rgba(248,240,232,0)" />
                          </radialGradient>
                        </defs>

                        {/* Delicate silk champagne ribbon */}
                        <path
                          d={
                            balloon.id % 2 === 0
                              ? 'M55 112 C44 132 64 146 52 162 C48 168 55 173 57 176'
                              : 'M55 112 C66 130 46 145 58 162 C62 168 54 173 52 176'
                          }
                          fill="none"
                          stroke="rgba(215,183,121,0.48)"
                          strokeWidth="1.1"
                          strokeLinecap="round"
                        />

                        {/* Sculpted balloon silhouette */}
                        <path
                          d="M55 10 C25 10 10 34 10 59 C10 86 31 103 52 108 L48.5 113.5 L61.5 113.5 L58 108 C79 103 100 86 100 59 C100 34 85 10 55 10 Z"
                          fill={`url(#silk-grad-${balloon.id})`}
                          stroke="rgba(248, 240, 232, 0.16)"
                          strokeWidth="0.7"
                        />

                        {/* Internal lower bounce light */}
                        <path
                          d="M55 10 C25 10 10 34 10 59 C10 86 31 103 52 108 C79 103 100 86 100 59 C100 34 85 10 55 10 Z"
                          fill={`url(#bounce-grad-${balloon.id})`}
                        />

                        {/* Soft curved gallery reflection */}
                        <path
                          d="M27 52 C26 36 33 24 44 19"
                          fill="none"
                          stroke="rgba(248, 240, 232, 0.4)"
                          strokeWidth="5"
                          strokeLinecap="round"
                        />
                        <circle
                          cx="31"
                          cy="63"
                          r="2.2"
                          fill="rgba(248, 240, 232, 0.34)"
                        />

                        {/* Subtle warm back rim glint */}
                        <path
                          d="M84 44 C87 54 86 64 81 74"
                          fill="none"
                          stroke="rgba(215, 183, 121, 0.22)"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />

                        {/* Champagne gold collar knot */}
                        <ellipse
                          cx="55"
                          cy="110.5"
                          rx="5"
                          ry="2"
                          fill="#D7B779"
                          opacity="0.86"
                        />
                      </svg>
                    </motion.button>
                  )}
                </AnimatePresence>

                {/* Refined Pop Shockwave + Shard Burst */}
                {isPopped && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <motion.span
                      initial={{ scale: 0.2, opacity: 0.56 }}
                      animate={{ scale: 1.9, opacity: 0 }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      style={{ backgroundColor: balloon.highlight }}
                      className="absolute h-16 w-16 rounded-full blur-xl"
                    />
                    <motion.span
                      initial={{ scale: 0.25, opacity: 0.92 }}
                      animate={{ scale: 2.2, opacity: 0 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      style={{ borderColor: '#D7B779' }}
                      className="absolute h-16 w-16 rounded-full border"
                    />
                    {particles.map((pt) => (
                      <motion.span
                        key={pt.id}
                        initial={{ x: 0, y: -12, scale: 1, opacity: 1, rotate: 0 }}
                        animate={{
                          x: Math.cos(pt.angle) * pt.distance,
                          y: Math.sin(pt.angle) * pt.distance + 8,
                          scale: 0,
                          opacity: 0,
                          rotate: pt.rotation,
                        }}
                        transition={{ duration: 0.74, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          width: pt.size,
                          height: pt.isShard ? pt.size * 0.55 : pt.size,
                          backgroundColor: pt.color,
                          boxShadow: `0 0 8px ${pt.color}`,
                          borderRadius: pt.isShard ? '1.5px' : '9999px',
                        }}
                        className="absolute"
                      />
                    ))}
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.4 }}
                      transition={{ delay: 0.35, duration: 0.45 }}
                      className="h-1 w-1 rotate-45 bg-[#D7B779]"
                    />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Rewarding Unlock Reveal — Strictly Hidden Until All 10 Are Popped */}
        <div className="mt-14 flex min-h-[156px] w-full max-w-md flex-col items-center justify-center">
          <AnimatePresence>
            {allPopped && (
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="glass-panel glass-sheen flex w-full flex-col items-center gap-5 rounded-3xl px-8 py-9 text-center"
              >
                <div className="relative flex items-center justify-center">
                  {/* Celebratory gold & crimson confetti burst on unlock */}
                  {unlockConfetti.map((c) => (
                    <motion.span
                      key={c.id}
                      aria-hidden="true"
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                      animate={{
                        x: Math.cos(c.angle) * c.distance,
                        y: Math.sin(c.angle) * c.distance - 10,
                        scale: [0, 1.15, 0.4],
                        opacity: [1, 1, 0],
                        rotate: c.rotate,
                      }}
                      transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        width: c.size,
                        height: c.size * 0.55,
                        backgroundColor: c.color,
                        boxShadow: `0 0 8px ${c.color}`,
                      }}
                      className="pointer-events-none absolute rounded-[1.5px]"
                    />
                  ))}
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0.8 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                    aria-hidden="true"
                    className="absolute h-14 w-14 rounded-full border border-[#D7B779]/60"
                  />
                  <motion.div
                    initial={{ rotate: -20, scale: 0.55 }}
                    animate={{ rotate: [0, -7, 5, 0], scale: 1 }}
                    transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                    className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#D7B779]/65 bg-gradient-to-b from-[#A30D32] to-[#350916] text-[#F8F0E8] shadow-[0_0_32px_rgba(215,183,121,0.36)]"
                  >
                    <LockKeyholeOpen className="h-5 w-5" />
                  </motion.div>
                </div>

                <p className="font-serif text-2xl font-light italic text-[#F8F0E8]">
                  Unlocked. Something special awaits.
                </p>

                <LuxuryButton onClick={onNext} ariaLabel="Go to Our Memories">
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </LuxuryButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
