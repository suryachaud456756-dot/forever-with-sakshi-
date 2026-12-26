import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Heart } from 'lucide-react';
import { TWELVE_QUESTIONS } from '../../data/content';
import LuxuryButton, { GoldDivider } from '../LuxuryButton';

type Answer = 'YES' | 'NO';

interface QuestionsScreenProps {
  onNext: () => void;
}

const STORAGE_KEY = 'sakshi_2027_question_answers';

export default function QuestionsScreen({ onNext }: QuestionsScreenProps) {
  const [answers, setAnswers] = useState<(Answer | null)[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === TWELVE_QUESTIONS.length) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return Array(TWELVE_QUESTIONS.length).fill(null);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage errors
    }
  }, [answers]);

  const total = TWELVE_QUESTIONS.length;
  const currentAnswer = answers[currentIndex];
  const answeredCount = answers.filter(Boolean).length;

  const celebrationBurst = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        angle: (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25,
        distance: 70 + Math.random() * 110,
        size: 5 + Math.random() * 5,
        color:
          i % 4 === 0
            ? '#F8F0E8'
            : i % 3 === 0
              ? '#D7B779'
              : i % 2 === 0
                ? '#f04b76'
                : '#A30D32',
        rotate: (Math.random() - 0.5) * 320,
        isHeart: i % 5 === 0,
      })),
    []
  );

  const handleSelect = (choice: Answer) => {
    const updated = [...answers];
    updated[currentIndex] = choice;
    setAnswers(updated);
  };

  const handleContinue = () => {
    if (!currentAnswer) return;
    if (currentIndex < total - 1) {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (isCompleted) {
      setIsCompleted(false);
      setDirection(-1);
      setCurrentIndex(total - 1);
      return;
    }
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const jumpToQuestion = (idx: number) => {
    setDirection(idx >= currentIndex ? 1 : -1);
    setIsCompleted(false);
    setCurrentIndex(idx);
  };

  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center px-5 py-24 sm:px-8">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
        {/* Editorial Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 text-center"
        >
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D7B779]/85 tabular-nums sm:text-[11px]">
            Act V
          </p>
          <h2 className="font-serif text-[clamp(2.4rem,5.4vw,3.9rem)] font-light leading-tight text-[#F8F0E8] [text-wrap:balance]">
            Twelve Honest Questions
          </h2>
          <GoldDivider className="my-4" />
        </motion.div>

        <AnimatePresence mode="wait">
          {!isCompleted ? (
            <motion.div
              key="question-flow"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              {/* Minimal Hairline Progress Indicator */}
              <div className="mb-8 flex flex-col items-center gap-4">
                <div className="flex items-baseline gap-2 text-sm tabular-nums">
                  <span className="text-[11px] uppercase tracking-[0.24em] text-[#B9AAB0]">
                    Question
                  </span>
                  <motion.span
                    key={currentIndex}
                    initial={{ y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                    className="font-serif text-3xl font-medium text-[#F8F0E8]"
                  >
                    {currentIndex + 1}/{total}
                  </motion.span>
                </div>

                {/* Clickable thin champagne/crimson progress bar */}
                <div
                  className="flex w-full max-w-md items-center justify-center gap-1.5"
                  role="tablist"
                  aria-label="Question progress"
                >
                  {TWELVE_QUESTIONS.map((_, idx) => {
                    const isAnswered = answers[idx] !== null;
                    const isCurrent = idx === currentIndex;
                    const canJump = isAnswered || idx <= answeredCount;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!canJump}
                        onClick={() => canJump && jumpToQuestion(idx)}
                        aria-label={`Question ${idx + 1}${answers[idx] ? `, answered ${answers[idx]}` : ''}`}
                        className={`h-[3px] flex-1 rounded-full transition-all duration-250 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D7B779] ${
                          isCurrent
                            ? 'bg-gradient-to-r from-[#D7B779] to-[#F8F0E8] shadow-[0_0_10px_rgba(215,183,121,0.7)]'
                            : isAnswered
                              ? 'bg-[#A7193D]/90 hover:bg-[#c9224d]'
                              : 'bg-[#2a0c16]'
                        } ${canJump ? 'cursor-pointer' : 'cursor-default'}`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Glass Question Sanctuary */}
              <div className="glass-panel glass-sheen relative rounded-[22px] px-7 py-12 text-center sm:px-14 sm:py-16">
                <div className="flex min-h-[132px] items-center justify-center sm:min-h-[148px]">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.p
                      key={currentIndex}
                      custom={direction}
                      initial={{ opacity: 0, x: direction * 30, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, x: direction * -30, filter: 'blur(4px)' }}
                      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                      className="font-serif text-[clamp(1.55rem,3.6vw,2.25rem)] font-light leading-[1.46] text-[#F8F0E8] [text-wrap:balance]"
                    >
                      {TWELVE_QUESTIONS[currentIndex]}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Balanced Sculptural YES / NO Buttons — Never Forced */}
                <div className="mt-11 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
                  <motion.button
                    type="button"
                    onClick={() => handleSelect('YES')}
                    whileHover={{ y: -2, scale: 1.025 }}
                    whileTap={{ scale: 0.96 }}
                    className={`group relative flex min-h-[48px] min-w-[176px] items-center justify-center gap-2.5 overflow-hidden rounded-full border px-9 py-3 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/80 ${
                      currentAnswer === 'YES'
                        ? 'border-[#D7B779] bg-gradient-to-b from-[#A7193D] to-[#360A19] text-[#F8F0E8] shadow-[0_0_32px_rgba(167,25,61,0.58),0_0_16px_rgba(215,183,121,0.28)]'
                        : 'border-[#D7B779]/42 bg-[#230912]/72 text-[#F8F0E8] hover:border-[#D7B779]/85 hover:bg-[#360A19]/90'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F8F0E8]/18 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                    />
                    {currentAnswer === 'YES' && (
                      <Check className="relative z-10 h-3.5 w-3.5 text-[#D7B779]" />
                    )}
                    <span className="relative z-10">YES</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => handleSelect('NO')}
                    whileHover={{ y: -2, scale: 1.025 }}
                    whileTap={{ scale: 0.96 }}
                    className={`group relative flex min-h-[48px] min-w-[176px] items-center justify-center gap-2.5 overflow-hidden rounded-full border px-9 py-3 text-xs font-medium uppercase tracking-[0.22em] transition-all duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/80 ${
                      currentAnswer === 'NO'
                        ? 'border-[#D7B779] bg-gradient-to-b from-[#360A19] to-[#12080E] text-[#F8F0E8] shadow-[0_0_24px_rgba(215,183,121,0.28)]'
                        : 'border-[#D7B779]/30 bg-[#12080E]/72 text-[#B9AAB0] hover:border-[#D7B779]/65 hover:bg-[#230912]/80 hover:text-[#F8F0E8]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F8F0E8]/14 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                    />
                    {currentAnswer === 'NO' && (
                      <Check className="relative z-10 h-3.5 w-3.5 text-[#D7B779]" />
                    )}
                    <span className="relative z-10">NO</span>
                  </motion.button>
                </div>

                {/* Navigation — Allows changing answer freely before advancing */}
                <div className="mt-9 flex min-h-[48px] flex-wrap items-center justify-center gap-5">
                  {currentIndex > 0 && (
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="inline-flex min-h-[40px] items-center gap-1.5 px-3 text-[11px] uppercase tracking-[0.18em] text-[#B9AAB0] transition-colors hover:text-[#D7B779]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Previous</span>
                    </button>
                  )}

                  <AnimatePresence>
                    {currentAnswer && (
                      <motion.div
                        key="advance-btn"
                        initial={{ opacity: 0, y: 8, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.94 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <LuxuryButton
                          onClick={handleContinue}
                          ariaLabel={
                            currentIndex < total - 1
                              ? 'Go to next question'
                              : 'Complete the 12 questions'
                          }
                        >
                          <span>
                            {currentIndex < total - 1 ? 'Next Question' : 'Complete'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </LuxuryButton>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          ) : (
            /* Serene Editorial Completion State with Confetti & Hearts Burst */
            <motion.div
              key="questions-complete"
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel glass-sheen relative flex w-full flex-col items-center rounded-[24px] px-7 py-14 text-center sm:px-12"
            >
              <div className="relative mb-7 flex h-24 w-24 items-center justify-center">
                {/* Celebratory floating confetti & mini hearts */}
                {celebrationBurst.map((b) => (
                  <motion.span
                    key={b.id}
                    aria-hidden="true"
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                    animate={{
                      x: Math.cos(b.angle) * b.distance,
                      y: Math.sin(b.angle) * b.distance - 14,
                      scale: [0, 1.2, 0.4],
                      opacity: [1, 1, 0],
                      rotate: b.rotate,
                    }}
                    transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                    style={
                      b.isHeart
                        ? undefined
                        : {
                            width: b.size,
                            height: b.size * 0.55,
                            backgroundColor: b.color,
                            boxShadow: `0 0 8px ${b.color}`,
                          }
                    }
                    className={`pointer-events-none absolute ${
                      b.isHeart ? 'text-sm text-[#ff7da2]' : 'rounded-[1.5px]'
                    }`}
                  >
                    {b.isHeart ? '❤' : null}
                  </motion.span>
                ))}
                <motion.span
                  initial={{ scale: 0.6, opacity: 0.85 }}
                  animate={{ scale: 2.3, opacity: 0 }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#D7B779]/55"
                />
                <motion.span
                  initial={{ scale: 0.7, opacity: 0.7 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 1.8, delay: 0.55, repeat: Infinity, ease: 'easeOut' }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#A30D32]/68"
                />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#D7B779]/65 bg-gradient-to-b from-[#A30D32] to-[#350916] shadow-[0_0_34px_rgba(163,13,50,0.55)]">
                  <Heart className="h-7 w-7 fill-[#F8F0E8] text-[#F8F0E8]" />
                </div>
              </div>

              <h3 className="font-serif text-3xl font-light text-[#F8F0E8] sm:text-4xl">
                Thank You For Answering
              </h3>
              <p className="mt-3 max-w-md text-sm font-light text-[#B9AAB0] sm:text-[15px]">
                All 12 answers have been saved just as you chose them.
              </p>

              <div className="mt-8 grid w-full max-w-md grid-cols-6 gap-2 sm:grid-cols-12">
                {answers.map((ans, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToQuestion(idx)}
                    title={`Question ${idx + 1}: ${ans ?? 'Unanswered'} (click to edit)`}
                    className={`flex h-9 items-center justify-center rounded-lg border text-[11px] font-medium tabular-nums transition-all hover:scale-105 hover:border-[#D7B779] ${
                      ans === 'YES'
                        ? 'border-[#D7B779]/42 bg-[#360A19]/85 text-[#F8F0E8]'
                        : 'border-[#D7B779]/22 bg-[#12080E]/85 text-[#B9AAB0]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                ))}
              </div>

              <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
                <LuxuryButton variant="secondary" onClick={handlePrev}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Edit Answers</span>
                </LuxuryButton>
                <LuxuryButton onClick={onNext} ariaLabel="Go to Final Celebration">
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </LuxuryButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
