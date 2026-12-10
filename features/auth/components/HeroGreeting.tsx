"use client";

import { useSyncExternalStore } from "react";

import { SplitTextReveal } from "@/components/ui/SplitTextReveal";

import { TIME_GREETINGS, type TimeOfDay } from "../constants/greetings";

/**
 * Maps the current local hour to a `TimeOfDay` bucket (`morning`, `afternoon`, or `evening`).
 */
function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

/**
 * No-op subscription for `useSyncExternalStore` since we only need the client's local clock on mount.
 */
const emptySubscribe = () => () => {};

/**
 * Renders a time-of-day greeting using the client's local clock.
 * Uses `useSyncExternalStore` with a `null` server snapshot to avoid
 * SSR/client hydration mismatches while reserving vertical space.
 */
export function HeroGreeting() {
  const timeOfDay = useSyncExternalStore(
    emptySubscribe,
    getTimeOfDay,
    () => null
  );

  return (
    <h1 className="min-h-[1.2em] max-w-2xl text-3xl font-bold leading-[1.08] tracking-tight text-white sm:min-h-[2.2em] sm:text-5xl md:text-6xl xl:text-7xl">
      {timeOfDay ? (
        <SplitTextReveal text={TIME_GREETINGS[timeOfDay]} delay={0.05} />
      ) : (
        // Hidden placeholder preserves line-height before client hydration completes
        <span className="opacity-0">Good afternoon.</span>
      )}
    </h1>
  );
}