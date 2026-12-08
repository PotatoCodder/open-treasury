"use client";

import { useEffect, useState } from "react";

const SCRAMBLE_CHARS = "ABCDEF@HIJ_LM%OPQR^WX#YZa#b+cdefgh*iqrxyz0123456789";

interface ScrambleTextProps {
  text: string;
  scrambleTime?: number;
  revealTime?: number;
  tickingMs?: number;
  className?: string;
}

function getRandomChar() {
  return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
}

/**
 * Deterministic initial mask matching the exact length and spaces of `text`.
 * Prevents both hydration mismatches and the initial unscrambled text flash.
 */
function createInitialMask(text: string) {
  return text
    .split("")
    .map((char) => (char === " " ? " " : "·"))
    .join("");
}

export function ScrambleText({
  text,
  scrambleTime = 0.5,
  revealTime = 1.5,
  tickingMs = 50,
  className,
}: ScrambleTextProps) {
  // Starts masked at the exact character length of `text` — never reveals `text` early
  const [displayText, setDisplayText] = useState(() => createInitialMask(text));

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const id = window.setTimeout(() => setDisplayText(text), 0);
      return () => window.clearTimeout(id);
    }

    const start = performance.now();

    const updateFrame = () => {
      const elapsed = (performance.now() - start) / 1000;

      if (elapsed < scrambleTime) {
        const out = text
          .split("")
          .map((char) => (char === " " ? " " : getRandomChar()))
          .join("");
        setDisplayText(out);
      } else {
        const progress =
          revealTime > 0
            ? Math.min((elapsed - scrambleTime) / revealTime, 1.0)
            : 1.0;
        const revealCount = Math.floor(progress * text.length);

        const out = text
          .split("")
          .map((char, i) => {
            if (char === " " || i < revealCount) return char;
            return getRandomChar();
          })
          .join("");

        setDisplayText(out);

        if (progress >= 1.0) {
          window.clearInterval(intervalId);
        }
      }
    };

    // Fire frame 0 immediately via microtask/0ms timeout so there's no 50ms delay
    const initialTimeout = window.setTimeout(updateFrame, 0);
    const intervalId = window.setInterval(updateFrame, tickingMs);

    return () => {
      window.clearTimeout(initialTimeout);
      window.clearInterval(intervalId);
    };
  }, [text, scrambleTime, revealTime, tickingMs]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
}