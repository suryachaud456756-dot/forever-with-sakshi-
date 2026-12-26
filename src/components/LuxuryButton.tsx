import { type ReactNode, type MouseEvent, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface LuxuryButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
  magnetic?: boolean;
}

export default function LuxuryButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  disabled = false,
  ariaLabel,
  magnetic = true,
}: LuxuryButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 250, damping: 20, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 250, damping: 20, mass: 0.45 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!magnetic || disabled || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-9, Math.min(9, offsetX * 0.18)));
    rawY.set(Math.max(-7, Math.min(7, offsetY * 0.2)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (variant === 'secondary') {
    return (
      <motion.button
        ref={ref}
        type="button"
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        disabled={disabled}
        aria-label={ariaLabel}
        style={{ x, y }}
        whileTap={{ scale: 0.96 }}
        className={`group relative inline-flex min-h-[44px] items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap shrink-0 rounded-full border border-[#D7B779]/34 bg-[#12080E]/72 px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#D7B779] shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(248,240,232,0.1)] backdrop-blur-xl transition-colors duration-250 hover:border-[#D7B779]/75 hover:bg-[#360A19]/75 hover:text-[#F8F0E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/65 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F8F0E8]/14 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
        <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
      </motion.button>
    );
  }

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      disabled={disabled}
      aria-label={ariaLabel}
      style={{ x, y }}
      whileTap={{ scale: 0.96 }}
      className={`group relative inline-flex min-h-[46px] items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap shrink-0 rounded-full border border-[#D7B779]/60 bg-gradient-to-b from-[#A7193D] via-[#7A102B] to-[#360A19] px-10 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-[#F8F0E8] shadow-[0_0_28px_rgba(167,25,61,0.44),0_14px_34px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(248,240,232,0.3)] transition-all duration-300 hover:border-[#F3DFB4]/88 hover:shadow-[0_0_46px_rgba(196,26,72,0.64),0_0_22px_rgba(215,183,121,0.34),0_16px_40px_rgba(0,0,0,0.68)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7B779]/80 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F8F0E8]/26 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-[#F8F0E8]/55 to-transparent"
      />
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </motion.button>
  );
}

export function GoldDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3.5 ${className}`}
    >
      <span className="h-px w-12 bg-gradient-to-r from-transparent via-[#D7B779]/40 to-[#D7B779]/78 sm:w-20" />
      <span className="h-1.5 w-1.5 rotate-45 border border-[#D7B779]/85 bg-[#A7193D]/55" />
      <span className="h-px w-12 bg-gradient-to-l from-transparent via-[#D7B779]/40 to-[#D7B779]/78 sm:w-20" />
    </div>
  );
}
