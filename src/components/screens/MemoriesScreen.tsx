import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, ChevronDown, X, Image as ImageIcon } from 'lucide-react';
import { MEMORY_PHOTOS, type MemoryPhoto } from '../../data/content';
import LuxuryButton, { GoldDivider } from '../LuxuryButton';

interface MemoriesScreenProps {
  onNext: () => void;
}

interface ExhibitionPlateProps {
  photo: MemoryPhoto;
  index: number;
  failed: boolean;
  onImageError: () => void;
  onOpen: () => void;
}

function ExhibitionPlate({
  photo,
  index,
  failed,
  onImageError,
  onOpen,
}: ExhibitionPlateProps) {
  const frameRef = useRef<HTMLButtonElement | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const smoothX = useSpring(mx, { stiffness: 170, damping: 24 });
  const smoothY = useSpring(my, { stiffness: 170, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4.5, -4.5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5.2, 5.2]);

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!frameRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = frameRef.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
    glareX.set(((e.clientX - rect.left) / rect.width) * 100);
    glareY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const glareBg = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(circle 300px at ${gx}% ${gy}%, rgba(248, 240, 232, 0.13), transparent 72%)`
  );

  // Editorial asymmetrical exhibition rhythm on desktop
  const alignmentClass =
    photo.orientation === 'portrait'
      ? 'mx-auto max-w-lg'
      : index === 0
        ? 'mr-auto max-w-3xl lg:ml-4'
        : 'ml-auto max-w-3xl lg:mr-4';

  return (
    <motion.figure
      initial={{ opacity: 0, y: 52 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 1.0,
        delay: index === 0 ? 0.08 : 0,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ perspective: '1200px' }}
      className={`group relative w-full ${alignmentClass}`}
    >
      {/* Subtle museum gallery wall backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[2.4rem] bg-[radial-gradient(ellipse_at_center,rgba(167,25,61,0.2)_0%,rgba(54,10,25,0.16)_46%,transparent_76%)] opacity-70 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
      />

      {/* Archival Mat + Glass Bevel Frame — exact untouched original photo */}
      <motion.button
        ref={frameRef}
        type="button"
        onClick={() => !failed && onOpen()}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        aria-label={`View ${photo.alt} larger`}
        className="glass-panel relative block w-full overflow-hidden rounded-[18px] p-3 text-left transition-colors duration-300 hover:border-[#D7B779]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/75 sm:p-5"
      >
        {/* Dynamic cursor glare */}
        <motion.span
          aria-hidden="true"
          style={{ background: glareBg }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[18px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div className="relative z-10 overflow-hidden rounded-[10px] bg-[#080609] shadow-[0_12px_36px_rgba(0,0,0,0.5)]">
          {failed ? (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#230812] to-[#080609] p-6 text-center">
              <ImageIcon className="h-8 w-8 text-[#D7B779]/65" />
              <p className="text-sm text-[#B9AAB0]">
                Photo unavailable: {photo.label}
              </p>
            </div>
          ) : (
            <img
              src={photo.src}
              alt={photo.alt}
              referrerPolicy="no-referrer"
              onError={onImageError}
              className="block h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.012]"
            />
          )}
        </div>
      </motion.button>

      {/* Unboxed Museum Plaque Caption */}
      <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[#D7B779]/18 pt-3.5 px-1">
        <span className="font-serif text-lg font-light italic text-[#F8F0E8]/92 sm:text-[1.3rem]">
          {photo.caption}
        </span>
        <span className="shrink-0 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D7B779]/78 tabular-nums">
          Plate {photo.label} · 03
        </span>
      </figcaption>
    </motion.figure>
  );
}

export default function MemoriesScreen({ onNext }: MemoriesScreenProps) {
  const [hasReachedBottom, setHasReachedBottom] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasReachedBottom(true);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(sentinel);

    const handleScrollFallback = () => {
      const rect = sentinel.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 24) {
        setHasReachedBottom(true);
      }
    };

    window.addEventListener('scroll', handleScrollFallback, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollFallback);
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPhoto(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center px-5 py-24 sm:px-10 sm:py-28">
      <div className="mx-auto w-full max-w-5xl">
        {/* Exhibition Title Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mb-20 text-center sm:mb-28"
        >
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D7B779]/85 tabular-nums sm:text-[11px]">
            Act II
          </p>
          <h2 className="font-serif text-[clamp(2.7rem,6.5vw,4.8rem)] font-light leading-tight text-[#F8F0E8] [text-wrap:balance]">
            Our Memories
          </h2>
          <GoldDivider className="my-5" />
          <p className="mx-auto max-w-md text-sm font-light text-[#B9AAB0] sm:text-[15px]">
            Scroll slowly through these moments.
          </p>

          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-9 flex justify-center text-[#D7B779]/65"
            aria-hidden="true"
          >
            <ChevronDown className="h-5 w-5" />
          </motion.div>
        </motion.div>

        {/* Asymmetrical Editorial Gallery — Exact 3 Original Photographs in Original Order */}
        <div className="flex flex-col gap-28 sm:gap-36">
          {MEMORY_PHOTOS.map((photo, index) => (
            <ExhibitionPlate
              key={photo.id}
              photo={photo}
              index={index}
              failed={Boolean(failedImages[photo.id])}
              onImageError={() =>
                setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
              }
              onOpen={() => setSelectedPhoto(photo)}
            />
          ))}
        </div>

        {/* Scroll sentinel directly below the third photograph */}
        <div ref={sentinelRef} className="h-12 w-full" aria-hidden="true" />

        {/* Next Button — Revealed only after scrolling below the third photo */}
        <div className="mt-12 flex min-h-[156px] flex-col items-center justify-center pb-10 text-center">
          <AnimatePresence>
            {hasReachedBottom ? (
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center gap-6"
              >
                <GoldDivider />
                <p className="font-serif text-2xl font-light italic text-[#F8F0E8]/92 sm:text-[1.7rem]">
                  And so many more memories still to come.
                </p>
                <LuxuryButton onClick={onNext} ariaLabel="Go to Five Candles Cake">
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </LuxuryButton>
              </motion.div>
            ) : (
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#D7B779]/55">
                Keep scrolling to continue
              </p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Unobstructed Museum Lightbox Viewer */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={() => setSelectedPhoto(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.alt}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#080609]/94 p-4 backdrop-blur-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photograph viewer"
              className="fixed right-5 top-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#D7B779]/45 bg-[#12080E]/88 text-[#F8F0E8] backdrop-blur-md transition-all hover:border-[#D7B779] hover:bg-[#360A19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ scale: 0.93, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.93, opacity: 0, y: 14 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] max-w-5xl flex-col items-center gap-4"
            >
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                referrerPolicy="no-referrer"
                className="max-h-[80vh] w-auto rounded-lg border border-[#D7B779]/28 object-contain shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
              />
              <p className="font-serif text-lg font-light italic text-[#F8F0E8]/90">
                {selectedPhoto.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
