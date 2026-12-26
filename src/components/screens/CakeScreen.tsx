import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import LuxuryButton, { GoldDivider } from '../LuxuryButton';

interface CakeScreenProps {
  onNext: () => void;
}

const CANDLE_POSITIONS = [
  { id: 0, left: '19%', height: 68, waxColor: 'from-[#f8ecda] via-[#e4cfa6] to-[#ad864e]' },
  { id: 1, left: '34.5%', height: 80, waxColor: 'from-[#f0d6cd] via-[#cc9299] to-[#833b49]' },
  { id: 2, left: '50%', height: 94, waxColor: 'from-[#fff0cc] via-[#e2bb6d] to-[#986c29]' },
  { id: 3, left: '65.5%', height: 80, waxColor: 'from-[#f0d6cd] via-[#cc9299] to-[#833b49]' },
  { id: 4, left: '81%', height: 68, waxColor: 'from-[#f8ecda] via-[#e4cfa6] to-[#ad864e]' },
];

export default function CakeScreen({ onNext }: CakeScreenProps) {
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [smokeTriggers, setSmokeTriggers] = useState<number[]>([0, 0, 0, 0, 0]);

  const litCount = litCandles.filter(Boolean).length;
  const allOut = litCount === 0;

  const toggleCandle = (index: number) => {
    setLitCandles((prev) => {
      const next = [...prev];
      const wasLit = next[index];
      next[index] = !wasLit;
      if (wasLit) {
        setSmokeTriggers((triggers) => {
          const updated = [...triggers];
          updated[index] += 1;
          return updated;
        });
      }
      return next;
    });
  };

  const stardust = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${6 + Math.random() * 88}%`,
        delay: Math.random() * 0.9,
        duration: 2.0 + Math.random() * 1.6,
        size: 2.2 + Math.random() * 4.4,
        drift: (Math.random() - 0.5) * 96,
      })),
    []
  );

  // Room ambient candlelight responds organically to how many flames remain lit
  const glowOpacity = 0.06 + (litCount / 5) * 0.62;

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-24 sm:px-8">
      {/* Expansive warm ambient room light reacting dynamically to the 5 flames */}
      <div
        aria-hidden="true"
        style={{ opacity: glowOpacity }}
        className="pointer-events-none absolute left-1/2 top-[48%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,204,116,0.34)_0%,rgba(167,25,61,0.22)_40%,transparent_72%)] blur-3xl transition-opacity duration-700 sm:h-[780px] sm:w-[780px]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        {/* Editorial Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D7B779]/85 tabular-nums sm:text-[11px]">
            Act III
          </p>
          <h2 className="font-serif text-[clamp(2.5rem,5.8vw,4.1rem)] font-light leading-tight text-[#F8F0E8] [text-wrap:balance]">
            Make a Wish
          </h2>
          <GoldDivider className="my-4" />
          <p className="text-sm font-light text-[#B9AAB0] sm:text-[15px]">
            Tap each candle to extinguish or relight its flame.
          </p>
        </motion.div>

        {/* Quiet unboxed counter */}
        <div className="mt-6 flex items-baseline gap-2 text-sm tabular-nums">
          <motion.span
            key={litCount}
            initial={{ scale: 1.3, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="font-serif text-3xl font-medium text-[#F8F0E8]"
          >
            {litCount}
          </motion.span>
          <span className="text-xs uppercase tracking-[0.2em] text-[#D7B779]/80">
            {litCount === 1 ? 'flame lit' : 'flames lit'}
          </span>
        </div>

        {/* Open-Air Candlelit Cake Plinth (No Heavy Outer Box) */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.95, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-16 flex w-full max-w-[500px] flex-col items-center pt-16 pb-6 sm:mt-20"
        >
          {/* Cinematic Wish-Granted Bloom & Golden Stardust when all 5 candles are extinguished */}
          <AnimatePresence>
            {allOut && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-visible"
              >
                <motion.div
                  initial={{ scale: 0.25, opacity: 0.9 }}
                  animate={{ scale: 2.9, opacity: 0 }}
                  transition={{ duration: 1.9, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-1/2 top-28 h-36 w-36 -translate-x-1/2 rounded-full border border-[#D7B779]/80 shadow-[0_0_58px_rgba(215,183,121,0.4)]"
                />
                <motion.div
                  initial={{ scale: 0.2, opacity: 0.72 }}
                  animate={{ scale: 3.4, opacity: 0 }}
                  transition={{ duration: 2.3, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-1/2 top-28 h-36 w-36 -translate-x-1/2 rounded-full border border-[#A7193D]/68"
                />
                {stardust.map((s) => (
                  <motion.span
                    key={s.id}
                    initial={{ y: 120, x: 0, opacity: 0, scale: 0.3 }}
                    animate={{
                      y: -170,
                      x: s.drift,
                      opacity: [0, 1, 0.9, 0],
                      scale: [0.3, 1.25, 0.45],
                    }}
                    transition={{
                      duration: s.duration,
                      delay: s.delay,
                      ease: 'easeOut',
                    }}
                    style={{
                      left: s.left,
                      width: s.size,
                      height: s.size,
                    }}
                    className="absolute top-24 rounded-full bg-[#F8F0E8] shadow-[0_0_14px_rgba(215,183,121,0.95)]"
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Top Tier + 5 Interactive Taper Candles */}
          <div className="relative z-20 w-[72%] max-w-[330px]">
            <div className="relative h-28 w-full">
              {CANDLE_POSITIONS.map((candle, idx) => {
                const isLit = litCandles[idx];
                const smokeKey = smokeTriggers[idx];

                return (
                  <div
                    key={candle.id}
                    style={{ left: candle.left }}
                    className="absolute bottom-[-2px] -translate-x-1/2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCandle(idx)}
                      aria-label={
                        isLit
                          ? `Extinguish candle ${idx + 1}`
                          : `Light candle ${idx + 1}`
                      }
                      aria-pressed={!isLit}
                      className="group relative flex flex-col items-center justify-end rounded-t-full px-2.5 pt-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/85"
                    >
                      {/* Flame / Smoke */}
                      <div className="pointer-events-none absolute top-0 left-1/2 h-14 w-12 -translate-x-1/2">
                        <AnimatePresence>
                          {isLit && (
                            <motion.div
                              key="flame"
                              initial={{ scale: 0, opacity: 0, y: 10 }}
                              animate={{ scale: 1, opacity: 1, y: 0 }}
                              exit={{ scale: 0.16, opacity: 0, y: -12 }}
                              transition={{ duration: 0.3 }}
                              className="relative h-full w-full"
                            >
                              <div className="absolute bottom-1 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,222,138,0.72)_0%,rgba(244,126,38,0.3)_40%,transparent_75%)] blur-md" />
                              <div
                                style={{ animationDelay: `${idx * 0.22}s` }}
                                className="animate-flame absolute bottom-1.5 left-1/2 h-9 w-[18px] rounded-[50%_50%_50%_50%/66%_66%_34%_34%] bg-gradient-to-t from-[#c93c14] via-[#f6a52e] to-[#fff6c9] shadow-[0_0_22px_rgba(255,188,78,0.95)]"
                              >
                                <div className="absolute bottom-0.5 left-1/2 h-4 w-2 -translate-x-1/2 rounded-[50%_50%_50%_50%/66%_66%_34%_34%] bg-gradient-to-t from-[#cfe2ff]/80 via-[#ffffff] to-[#fff3ad]" />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {!isLit && smokeKey > 0 && (
                          <div key={smokeKey} className="absolute bottom-1 left-1/2">
                            <span
                              style={{ animationDelay: '0s' }}
                              className="animate-smoke absolute h-3.5 w-3.5 rounded-full bg-[#efe4da]/48 blur-[3px]"
                            />
                            <span
                              style={{ animationDelay: '0.18s' }}
                              className="animate-smoke absolute h-4 w-4 rounded-full bg-[#dfd2c8]/36 blur-[4px]"
                            />
                            <span
                              style={{ animationDelay: '0.4s' }}
                              className="animate-smoke absolute h-5 w-5 rounded-full bg-[#cec0b6]/24 blur-[6px]"
                            />
                          </div>
                        )}
                      </div>

                      {/* Wick */}
                      <span
                        className={`h-2.5 w-[2px] rounded-full transition-colors duration-200 ${
                          isLit ? 'bg-[#3d1c0c]' : 'bg-[#2a1b1d]'
                        }`}
                      />

                      {/* Wax Body */}
                      <div
                        style={{ height: `${candle.height}px` }}
                        className={`relative w-3.5 rounded-t-[3px] bg-gradient-to-r ${candle.waxColor} shadow-[inset_-3px_0_5px_rgba(0,0,0,0.38),inset_2px_0_3px_rgba(255,248,236,0.22),0_4px_12px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-105 sm:w-4`}
                      >
                        <span className="absolute inset-x-0 top-3 h-[2px] bg-[#fff0c8]/48" />
                        <span className="absolute inset-x-0 top-6 h-[1.5px] bg-[#D7B779]/42" />
                        <span className="absolute -top-0.5 inset-x-0 h-1.5 rounded-full bg-[#fff5e2]/65" />
                        <span className="absolute right-0.5 top-1 h-3 w-1 rounded-full bg-[#fff0d4]/50" />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Top Velvet Tier */}
            <div className="relative h-20 w-full overflow-hidden rounded-t-[20px] border border-[#D7B779]/34 border-b-0 bg-gradient-to-b from-[#5d1126] via-[#360A19] to-[#1a050c] shadow-[inset_0_2px_20px_rgba(248,240,232,0.14),0_18px_36px_rgba(0,0,0,0.62)] sm:h-24">
              <svg
                viewBox="0 0 300 44"
                preserveAspectRatio="none"
                className="h-10 w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="topGlazeMaster" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A7193D" />
                    <stop offset="60%" stopColor="#5c0c22" />
                    <stop offset="100%" stopColor="#360A19" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 0 L300 0 L300 18 Q284 38 272 20 Q258 14 248 30 Q236 42 226 18 Q208 10 198 32 Q186 44 174 18 Q158 12 148 27 Q138 38 126 19 Q110 11 98 34 Q84 42 72 18 Q56 12 46 28 Q32 40 20 18 Q10 12 0 22 Z"
                  fill="url(#topGlazeMaster)"
                />
                <path
                  d="M0 1 L300 1"
                  stroke="rgba(248,240,232,0.58)"
                  strokeWidth="2"
                />
              </svg>

              <div className="absolute inset-x-0 bottom-1.5 flex items-center justify-around px-3">
                {Array.from({ length: 13 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-gradient-to-b from-[#fff0ca] to-[#a67c32] shadow-[0_0_6px_rgba(215,183,121,0.5)]"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Satin Tier with Champagne Gold Leaf Drips */}
          <div className="relative z-10 h-24 w-[94%] max-w-[430px] overflow-hidden rounded-t-[16px] border border-[#D7B779]/38 bg-gradient-to-b from-[#4b0e20] via-[#2b0713] to-[#17040a] shadow-[inset_0_2px_22px_rgba(248,240,232,0.12),0_26px_54px_rgba(0,0,0,0.72)] sm:h-28">
            <svg
              viewBox="0 0 400 46"
              preserveAspectRatio="none"
              className="h-11 w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="goldDripMaster" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fff0c6" />
                  <stop offset="46%" stopColor="#D7B779" />
                  <stop offset="100%" stopColor="#7a541a" />
                </linearGradient>
              </defs>
              <path
                d="M0 0 L400 0 L400 14 Q382 30 368 13 Q352 8 340 28 Q326 42 312 13 Q294 8 282 26 Q268 38 254 12 Q232 6 218 35 Q204 45 188 14 Q168 6 154 29 Q140 39 126 13 Q106 8 92 28 Q78 40 64 13 Q44 8 30 24 Q16 32 0 15 Z"
                fill="url(#goldDripMaster)"
                opacity="0.92"
              />
            </svg>

            <div className="mt-2.5 flex items-center justify-center gap-4">
              <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D7B779]/65" />
              <span className="font-serif text-sm tracking-[0.3em] text-[#F8F0E8] drop-shadow-[0_0_10px_rgba(215,183,121,0.42)] tabular-nums">
                2027
              </span>
              <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D7B779]/65" />
            </div>

            <div className="absolute inset-x-0 bottom-1.5 flex items-center justify-around px-3">
              {Array.from({ length: 17 }).map((_, i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-gradient-to-b from-[#fff0ca] to-[#a67c32]"
                />
              ))}
            </div>
          </div>

          {/* Sleek Obsidian & Champagne Pedestal Reflection */}
          <div className="relative z-10 w-full max-w-[468px]">
            <div className="h-4 w-full rounded-full border border-[#D7B779]/44 bg-gradient-to-b from-[#3b211e] via-[#1c0f12] to-[#0a0508] shadow-[0_22px_50px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(248,240,232,0.28)]" />
            <div className="mx-auto h-4 w-36 rounded-b-xl border-x border-b border-[#D7B779]/22 bg-gradient-to-b from-[#2b1416] to-[#080609] sm:w-44" />
            <div className="mx-auto mt-1 h-2 w-72 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(215,183,121,0.42),transparent_72%)] sm:w-80" />
          </div>
        </motion.div>

        {/* Wish-Granted Reveal & Next Button */}
        <div className="mt-10 flex min-h-[132px] flex-col items-center justify-center">
          <AnimatePresence>
            {allOut ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center gap-6"
              >
                <p className="font-serif text-2xl font-light italic text-[#F8F0E8] sm:text-[1.75rem]">
                  May every wish you made come true, Sakshi.
                </p>
                <LuxuryButton onClick={onNext} ariaLabel="Open the Love Letter">
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </LuxuryButton>
              </motion.div>
            ) : (
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#B9AAB0]/75">
                Extinguish all five candles to continue
              </p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
