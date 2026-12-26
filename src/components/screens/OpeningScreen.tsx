import { type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import LuxuryButton, { GoldDivider } from '../LuxuryButton';

interface OpeningScreenProps {
  onNext: () => void;
}

const NAME_LETTERS = 'Sakshi'.split('');

export default function OpeningScreen({ onNext }: OpeningScreenProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 65, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 65, damping: 22 });

  const tiltX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const haloX = useTransform(smoothX, [-0.5, 0.5], [-26, 26]);
  const haloY = useTransform(smoothY, [-0.5, 0.5], [-20, 20]);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    mouseX.set(e.clientX / window.innerWidth - 0.5);
    mouseY.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-16 text-center"
      style={{ perspective: '1200px' }}
    >
      {/* Subtle architectural film frame corners */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-6 hidden sm:block lg:inset-10">
        <span className="absolute left-0 top-0 h-12 w-px bg-gradient-to-b from-[#D7B779]/38 to-transparent" />
        <span className="absolute left-0 top-0 h-px w-12 bg-gradient-to-r from-[#D7B779]/38 to-transparent" />
        <span className="absolute right-0 top-0 h-12 w-px bg-gradient-to-b from-[#D7B779]/38 to-transparent" />
        <span className="absolute right-0 top-0 h-px w-12 bg-gradient-to-l from-[#D7B779]/38 to-transparent" />
        <span className="absolute bottom-0 left-0 h-12 w-px bg-gradient-to-t from-[#D7B779]/38 to-transparent" />
        <span className="absolute bottom-0 left-0 h-px w-12 bg-gradient-to-r from-[#D7B779]/38 to-transparent" />
        <span className="absolute bottom-0 right-0 h-12 w-px bg-gradient-to-t from-[#D7B779]/38 to-transparent" />
        <span className="absolute bottom-0 right-0 h-px w-12 bg-gradient-to-l from-[#D7B779]/38 to-transparent" />
      </div>

      {/* Subtle film title masthead pinned quietly at top */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
        className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col items-center pt-7 sm:pt-10"
      >
        <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#D7B779]/78 sm:text-[11px]">
          A Little Forever
        </p>
        <p className="mt-1 text-[9px] uppercase tracking-[0.28em] text-[#B9AAB0]/65">
          A Cinematic Love Experience
        </p>
      </motion.div>

      {/* Parallax luminous golden-crimson halo behind title */}
      <motion.div
        aria-hidden="true"
        style={{ x: haloX, y: haloY }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(215,183,121,0.18)_0%,rgba(167,25,61,0.22)_40%,rgba(8,6,9,0)_74%)] blur-3xl animate-soft-glow sm:h-[580px] sm:w-[580px]"
      />

      {/* Thin concentric aperture circle behind the hero name */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.78 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D7B779]/14 sm:h-[460px] sm:w-[460px]"
      />

      {/* 3D Parallax Focal Stage */}
      <motion.div
        style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
        className="relative z-10 flex flex-col items-center"
      >
        {/* Edition Year */}
        <motion.p
          initial={{ opacity: 0, y: 12, letterSpacing: '0.44em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.34em' }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
          className="mb-6 text-[11px] font-light uppercase text-[#B9AAB0] tabular-nums sm:mb-8 sm:text-xs"
        >
          New Year 2027
        </motion.p>

        {/* Monumental Light Editorial Serif Name Reveal */}
        <h1
          aria-label="Sakshi"
          className="flex items-center justify-center font-serif text-[clamp(4.6rem,16vw,10.8rem)] font-light leading-[0.9] tracking-[0.03em] drop-shadow-[0_14px_48px_rgba(167,25,61,0.44)]"
          style={{ transform: 'translateZ(26px)' }}
        >
          {NAME_LETTERS.map((char, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, y: 36, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: 1.05,
                delay: 0.4 + idx * 0.09,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="gold-shimmer-text inline-block"
            >
              {char}
            </motion.span>
          ))}
        </h1>

        {/* Hairline Champagne Divider */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.2 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 1.05 }}
          className="my-7 sm:my-9"
          style={{ transform: 'translateZ(18px)' }}
        >
          <GoldDivider />
        </motion.div>

        {/* Exact Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 1.28 }}
          className="font-serif text-xl font-light italic tracking-[0.07em] text-[#F8F0E8]/92 sm:text-2xl md:text-[1.85rem]"
          style={{ transform: 'translateZ(14px)' }}
        >
          For Someone Very Special
        </motion.p>

        {/* Magnetic Glowing Explore Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 1.62 }}
          className="mt-12 sm:mt-14"
          style={{ transform: 'translateZ(30px)' }}
        >
          <div className="relative inline-flex">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2.5 rounded-full bg-gradient-to-r from-[#A7193D]/48 via-[#D7B779]/34 to-[#A7193D]/48 blur-xl animate-soft-glow"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-full border border-[#D7B779]/24"
            />
            <LuxuryButton onClick={onNext} ariaLabel="Explore the surprise">
              <span>Explore</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </LuxuryButton>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
