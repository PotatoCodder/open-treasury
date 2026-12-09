"use client";

{/* 1. Identify the time of the Day */}
import { useSyncExternalStore } from "react";

{/* 2. Components */}
import { TIME_GREETINGS, type TimeOfDay } from "../constants/greetings";
import { SplitTextReveal } from "@/components/ui/SplitTextReveal";

function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

// No-op subscription since they only need the device clock on mount
const emptySubscribe = () => () => {};

export function HeroGreeting() {
  const timeOfDay = useSyncExternalStore(
    emptySubscribe,
    getTimeOfDay, // Runs on the client (reads device time)
    () => null    // Runs on the server (avoids hydration mismatch)
  );

  return (
    <h1 className="min-h-[2.2em] max-w-2xl text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl xl:text-7xl">
      {timeOfDay ? (
        <SplitTextReveal text={TIME_GREETINGS[timeOfDay]} delay={0.05} />
      ) : (
        <span className="opacity-0">Good afternoon.</span>
      )}
    </h1>
  );
}