import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import AmbientCanvas from './components/AmbientCanvas';
import CinematicRays from './components/CinematicRays';
import OpeningScreen from './components/screens/OpeningScreen';
import BalloonGameScreen from './components/screens/BalloonGameScreen';
import MemoriesScreen from './components/screens/MemoriesScreen';
import CakeScreen from './components/screens/CakeScreen';
import LoveLetterScreen from './components/screens/LoveLetterScreen';
import QuestionsScreen from './components/screens/QuestionsScreen';
import BinaryVideoScreen from './components/screens/BinaryVideoScreen';
import FinalCelebrationScreen from './components/screens/FinalCelebrationScreen';

const TOTAL_SCREENS = 8;

export default function App() {
  const [screen, setScreen] = useState<number>(1);
  const [replayKey, setReplayKey] = useState<number>(0);
  const [finalCelebrationActive, setFinalCelebrationActive] = useState<boolean>(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [screen, replayKey]);

  const goNext = () => {
    setScreen((prev) => Math.min(TOTAL_SCREENS, prev + 1));
  };

  const handleReplay = () => {
    setFinalCelebrationActive(false);
    setReplayKey((prev) => prev + 1);
    setScreen(1);
  };

  const showGrandFireworks = screen === TOTAL_SCREENS && finalCelebrationActive;

  return (
    <MotionConfig reducedMotion="user">
      <div className="cinematic-backdrop relative min-h-screen w-full overflow-x-clip text-[#F8F0E8]">
        {/* Animated Volumetric Light Rays, Nebula, Vignette & Film Grain */}
        <CinematicRays mode={showGrandFireworks ? 'celebration' : 'default'} />

        {/* Parallax Particle Canvas (+ Dual-Stage Golden Fireworks after heart hit on final screen) */}
        <AmbientCanvas
          intensity={
            showGrandFireworks
              ? 'celebration'
              : screen === 1 || screen === TOTAL_SCREENS
                ? 'normal'
                : 'soft'
          }
          fireworks={showGrandFireworks}
        />

        {/* Quiet frosted-glass progress indicator on Screens 2–7 */}
        {screen > 1 && screen < TOTAL_SCREENS && (
          <div
            aria-label={`Screen ${screen} of ${TOTAL_SCREENS}`}
            className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-center px-6 pt-5"
          >
            <div className="flex items-center gap-2 rounded-full border border-[#D7B779]/20 bg-[#12080E]/58 px-4 py-2 backdrop-blur-xl shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
              {Array.from({ length: TOTAL_SCREENS }).map((_, idx) => {
                const step = idx + 1;
                const isActive = step === screen;
                const isPast = step < screen;
                return (
                  <span
                    key={step}
                    className={`h-[2px] rounded-full transition-all duration-500 ${
                      isActive
                        ? 'w-7 bg-gradient-to-r from-[#D7B779] to-[#F8F0E8] shadow-[0_0_10px_rgba(215,183,121,0.72)]'
                        : isPast
                          ? 'w-3.5 bg-[#A30D32]/90'
                          : 'w-2.5 bg-[#350916]/90'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Exactly One Screen Visible at a Time with Smooth Cinematic Transitions */}
        <main className="relative z-10 min-h-screen w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${replayKey}-${screen}`}
              initial={{ opacity: 0, scale: 0.985, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 1.015, filter: 'blur(8px)' }}
              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-screen w-full"
            >
              {screen === 1 && <OpeningScreen onNext={goNext} />}
              {screen === 2 && <BalloonGameScreen onNext={goNext} />}
              {screen === 3 && <MemoriesScreen onNext={goNext} />}
              {screen === 4 && <CakeScreen onNext={goNext} />}
              {screen === 5 && <LoveLetterScreen onNext={goNext} />}
              {screen === 6 && <QuestionsScreen onNext={goNext} />}
              {screen === 7 && <BinaryVideoScreen onNext={goNext} />}
              {screen === 8 && (
                <FinalCelebrationScreen
                  onReplay={handleReplay}
                  onCelebrationChange={setFinalCelebrationActive}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
