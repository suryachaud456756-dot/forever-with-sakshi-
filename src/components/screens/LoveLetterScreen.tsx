import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronDown, Heart } from 'lucide-react';
import { LOVE_LETTER_PARAGRAPHS } from '../../data/content';
import LuxuryButton, { GoldDivider } from '../LuxuryButton';

interface LoveLetterScreenProps {
  onNext: () => void;
}

export default function LoveLetterScreen({ onNext }: LoveLetterScreenProps) {
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasReachedEnd, setHasReachedEnd] = useState(false);
  const letterScrollRef = useRef<HTMLDivElement | null>(null);
  const endSentinelRef = useRef<HTMLDivElement | null>(null);

  const ambientMotes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: `${8 + Math.random() * 84}%`,
        top: `${8 + Math.random() * 84}%`,
        size: 1.8 + Math.random() * 2.6,
        duration: 5.2 + Math.random() * 4.5,
        delay: Math.random() * 3,
        isGold: i % 2 === 0,
      })),
    []
  );

  const handleOpenEnvelope = () => {
    if (stage !== 'closed') return;
    setStage('opening');
    window.setTimeout(() => {
      setStage('open');
    }, 920);
  };

  const evaluateScroll = useCallback(() => {
    const el = letterScrollRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const scrollable = scrollHeight - clientHeight;
    if (scrollable <= 16) {
      setScrollProgress(100);
      setHasReachedEnd(true);
      return;
    }
    const progress = Math.min(100, Math.max(0, (scrollTop / scrollable) * 100));
    setScrollProgress(progress);
    if (scrollTop + clientHeight >= scrollHeight - 28) {
      setHasReachedEnd(true);
    }
  }, []);

  useEffect(() => {
    if (stage !== 'open') return;
    const timer = window.setTimeout(evaluateScroll, 280);
    window.addEventListener('resize', evaluateScroll);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', evaluateScroll);
    };
  }, [stage, evaluateScroll]);

  useEffect(() => {
    if (stage !== 'open') return;
    const root = letterScrollRef.current;
    const sentinel = endSentinelRef.current;
    if (!root || !sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasReachedEnd(true);
        }
      },
      { root, threshold: 0.5 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [stage]);

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center px-5 py-24 sm:px-8">
      {/* Subtle warm golden dust motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {ambientMotes.map((m) => (
          <motion.span
            key={m.id}
            animate={{ y: [0, -22, 0], opacity: [0.16, 0.6, 0.16] }}
            transition={{
              duration: m.duration,
              delay: m.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              backgroundColor: m.isGold ? '#D7B779' : '#A7193D',
              boxShadow: m.isGold
                ? '0 0 10px rgba(215,183,121,0.65)'
                : '0 0 10px rgba(167,25,61,0.65)',
            }}
            className="absolute rounded-full"
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center">
        {/* Editorial Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 text-center"
        >
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D7B779]/85 tabular-nums sm:text-[11px]">
            Act IV
          </p>
          <h2 className="font-serif text-[clamp(2.5rem,5.8vw,4.1rem)] font-light leading-tight text-[#F8F0E8] [text-wrap:balance]">
            A Letter For You
          </h2>
          <GoldDivider className="my-4" />
          <p className="text-sm font-light text-[#B9AAB0] sm:text-[15px]">
            {stage === 'closed'
              ? 'Tap the wax seal to open your letter.'
              : 'Read slowly until the very end.'}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Closed & Unfolding Velvet Envelope */}
          {stage !== 'open' ? (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -28, scale: 0.95 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col items-center py-10"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(167,25,61,0.3)_0%,rgba(215,183,121,0.14)_44%,transparent_72%)] blur-3xl animate-soft-glow"
              />

              <motion.button
                type="button"
                onClick={handleOpenEnvelope}
                whileHover={stage === 'closed' ? { y: -6, scale: 1.02 } : undefined}
                whileTap={stage === 'closed' ? { scale: 0.98 } : undefined}
                aria-label="Open the sealed love letter envelope"
                className="group relative h-[232px] w-[332px] max-w-[88vw] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/80 sm:h-[286px] sm:w-[436px]"
                style={{ perspective: '1350px' }}
              >
                {/* Warm Archival Stationery Peeking Out */}
                <motion.div
                  initial={{ y: 0, opacity: 0.88 }}
                  animate={
                    stage === 'opening'
                      ? { y: -110, opacity: 1 }
                      : { y: 0, opacity: 0.88 }
                  }
                  transition={{ duration: 0.8, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-4 bottom-4 top-6 z-10 rounded-lg border border-[#D7B779]/42 bg-gradient-to-b from-[#faf2e6] to-[#e9d8be] p-5 text-left shadow-2xl"
                >
                  <p className="font-serif text-base italic text-[#5e1226] sm:text-lg">
                    Happy New Year Meri pyare Babu...
                  </p>
                  <div className="mt-3 space-y-2 opacity-26">
                    <div className="h-1.5 w-full rounded bg-[#5e1226]" />
                    <div className="h-1.5 w-5/6 rounded bg-[#5e1226]" />
                    <div className="h-1.5 w-2/3 rounded bg-[#5e1226]" />
                  </div>
                </motion.div>

                {/* Envelope Back */}
                <div className="absolute inset-0 z-0 rounded-xl border border-[#D7B779]/40 bg-gradient-to-b from-[#360A19] to-[#12080E] shadow-[0_34px_76px_rgba(0,0,0,0.82)]" />

                {/* Velvet Geometric Folds */}
                <svg
                  viewBox="0 0 420 274"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-xl"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="velvetLeftMaster" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#520f24" />
                      <stop offset="100%" stopColor="#280712" />
                    </linearGradient>
                    <linearGradient id="velvetRightMaster" x1="1" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4c0e21" />
                      <stop offset="100%" stopColor="#230610" />
                    </linearGradient>
                    <linearGradient id="velvetBottomMaster" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#360A19" />
                      <stop offset="100%" stopColor="#61122a" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,0 214,142 0,274" fill="url(#velvetLeftMaster)" />
                  <polygon points="420,0 206,142 420,274" fill="url(#velvetRightMaster)" />
                  <polygon points="0,274 210,124 420,274" fill="url(#velvetBottomMaster)" />
                  <line x1="0" y1="274" x2="210" y2="124" stroke="rgba(215,183,121,0.42)" strokeWidth="1.1" />
                  <line x1="420" y1="274" x2="210" y2="124" stroke="rgba(215,183,121,0.42)" strokeWidth="1.1" />
                  <rect
                    x="1"
                    y="1"
                    width="418"
                    height="272"
                    rx="11"
                    fill="none"
                    stroke="rgba(215,183,121,0.44)"
                    strokeWidth="1.3"
                  />
                </svg>

                {/* Animated 3D Top Flap */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={stage === 'opening' ? { rotateX: -176 } : { rotateX: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[58%]"
                >
                  <svg
                    viewBox="0 0 420 158"
                    preserveAspectRatio="none"
                    className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.58)]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="velvetTopMaster" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6c132d" />
                        <stop offset="100%" stopColor="#360A19" />
                      </linearGradient>
                    </defs>
                    <polygon points="0,0 420,0 210,154" fill="url(#velvetTopMaster)" />
                    <polyline
                      points="0,0 210,154 420,0"
                      fill="none"
                      stroke="rgba(248,240,232,0.52)"
                      strokeWidth="1.3"
                    />
                  </svg>
                </motion.div>

                {/* Embossed Double-Ring Wax Seal */}
                <motion.div
                  animate={
                    stage === 'opening'
                      ? { scale: 0.55, opacity: 0 }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none absolute left-1/2 top-[53%] z-40 flex h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#D7B779]/78 bg-gradient-to-br from-[#A7193D] via-[#78102a] to-[#360A19] shadow-[0_10px_30px_rgba(0,0,0,0.68),0_0_32px_rgba(167,25,61,0.52),inset_0_2px_6px_rgba(248,240,232,0.28)] transition-transform duration-300 group-hover:scale-110 sm:h-[82px] sm:w-[82px]"
                >
                  <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full border border-[#D7B779]/55 sm:h-[62px] sm:w-[62px]">
                    <Heart className="h-5 w-5 fill-[#D7B779] text-[#D7B779] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:h-6 sm:w-6" />
                  </div>
                </motion.div>
              </motion.button>

              <p className="mt-8 font-serif text-xl font-light italic tracking-[0.06em] text-[#F8F0E8]/86">
                For Sakshi
              </p>
            </motion.div>
          ) : (
            /* Warm Ivory Textured Stationery Letter Panel */
            <motion.div
              key="letter-reader"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[680px]"
            >
              {/* Soft warm candlelit backlight framing the ivory sheet */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 -z-10 rounded-[2.6rem] bg-[radial-gradient(ellipse_at_center,rgba(215,183,121,0.22)_0%,rgba(163,13,50,0.2)_46%,transparent_76%)] blur-3xl"
              />

              <div className="ivory-paper-texture relative overflow-hidden rounded-[18px] border border-[#C8A15A]/55 p-1.5 shadow-[0_36px_90px_rgba(0,0,0,0.8),0_0_48px_rgba(215,183,121,0.16)] sm:p-2">
                {/* Inner stylish antique-gold border frame */}
                <div className="relative overflow-hidden rounded-[13px] border border-[#B89048]/38">
                  {/* Delicate corner flourishes */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-3 z-20 h-4 w-4 border-l border-t border-[#9B6F2B]/55 rounded-tl-sm"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-3 z-20 h-4 w-4 border-r border-t border-[#9B6F2B]/55 rounded-tr-sm"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-3 z-20 h-4 w-4 border-b border-l border-[#9B6F2B]/55 rounded-bl-sm"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 right-3 z-20 h-4 w-4 border-b border-r border-[#9B6F2B]/55 rounded-br-sm"
                  />

                  {/* Delicate Reading Progress Hairline */}
                  <div className="h-[2.5px] w-full bg-[#D8C4A0]/55">
                    <div
                      style={{ width: `${scrollProgress}%` }}
                      className="h-full bg-gradient-to-r from-[#A30D32] via-[#C4923D] to-[#7A122C] transition-[width] duration-150"
                    />
                  </div>

                  {/* Comfortable Ivory Serif Reading Area — Exact Verbatim Original */}
                  <div
                    ref={letterScrollRef}
                    onScroll={evaluateScroll}
                    className="ivory-letter-scroll max-h-[62vh] overflow-y-auto scroll-smooth px-6 py-10 sm:px-12 sm:py-12"
                  >
                    <div className="mx-auto max-w-[54ch] space-y-6 font-serif text-[1.18rem] leading-[1.82] tracking-[0.008em] text-[#35111C] sm:text-[1.28rem]">
                      {LOVE_LETTER_PARAGRAPHS.map((paragraph, idx) => {
                        const isFirst = idx === 0;
                        const isLast = idx === LOVE_LETTER_PARAGRAPHS.length - 1;
                        const isSignOff = idx >= LOVE_LETTER_PARAGRAPHS.length - 3;

                        return (
                          <motion.p
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.75,
                              delay: Math.min(idx * 0.14, 0.9),
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className={
                              isFirst
                                ? 'border-b border-[#C8A15A]/30 pb-4 font-serif text-[1.72rem] font-semibold leading-snug text-[#7D102C] sm:text-[2.12rem]'
                                : isLast
                                  ? 'pt-2 font-serif text-[1.6rem] font-medium italic text-[#7D102C] sm:text-[1.88rem]'
                                  : isSignOff
                                    ? 'font-medium text-[#350916]'
                                    : 'font-normal text-[#3C1521]/95'
                            }
                          >
                            {paragraph}
                          </motion.p>
                        );
                      })}
                    </div>

                    {/* Sentinel at the very end */}
                    <div ref={endSentinelRef} className="h-5 w-full" aria-hidden="true" />
                  </div>

                  {/* Subtle Ivory Bottom Fade Cue while Unread */}
                  <AnimatePresence>
                    {!hasReachedEnd && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-[#efe2cc] via-[#efe2cc]/85 to-transparent pb-3.5 pt-12"
                      >
                        <span className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#7D102C]/85">
                          <span>Scroll to read</span>
                          <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Next Button — Shown only after reaching the end */}
              <div className="mt-10 flex min-h-[86px] flex-col items-center justify-center text-center">
                <AnimatePresence>
                  {hasReachedEnd && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col items-center gap-4"
                    >
                      <LuxuryButton onClick={onNext} ariaLabel="Go to 12 Questions">
                        <span>Next</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </LuxuryButton>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
