"use client";
{/* Motion animation */}
import { motion, type Variants } from "motion/react";

interface SplitTextRevealProps {
  text: string;
  className?: string;
  /** Delay before the first word starts (seconds) */
  delay?: number;
  /** Time gap between each word revealing (seconds) */
  stagger?: number;
}

const containerVariants: Variants = {
  hidden: {},
  visible: ({ delay = 0, stagger = 0.045 }: { delay?: number; stagger?: number }) => ({
    transition: {
      delayChildren: delay,
      staggerChildren: stagger,
    },
  }),
};

const wordVariants: Variants = {
  hidden: {
    y: "115%",
    opacity: 0,
  },
  visible: {
    y: "0%",
    opacity: 1,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1], // Snappy ease out
    },
  },
};

export function SplitTextReveal({
  text,
  className,
  delay = 0,
  stagger = 0.045,
}: SplitTextRevealProps) {
  const words = text.split(" ");

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      custom={{ delay, stagger }}
      aria-label={text}
      className={className}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          // Inline-block + overflow-hidden creates the clipping mask for each word.
          // pb-[0.12em] -mb-[0.12em] prevents descenders (g, y, p, q) from getting clipped.
          className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
        >
          <motion.span
            variants={wordVariants}
            aria-hidden="true"
            className="inline-block will-change-transform"
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}