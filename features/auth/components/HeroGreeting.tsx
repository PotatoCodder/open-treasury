import { randomInt } from "node:crypto";
import { Suspense } from "react";
import { connection } from "next/server";

import { HERO_GREETINGS } from "../constants/greetings";
import { SplitTextReveal } from "@/components/ui/SplitTextReveal";

async function RandomGreetingText() {
  await connection();
  const index = randomInt(HERO_GREETINGS.length);

  return <SplitTextReveal text={HERO_GREETINGS[index]} />;
}

/**
 * Displays a random hero greeting per request inside a Suspense boundary
 * to remain compatible with Next.js Cache Components pre-rendering.
 */
export function HeroGreeting() {
  return (
    <h1 className="min-h-[2.2em] max-w-2xl text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl xl:text-7xl">
      <Suspense fallback={<span className="opacity-0">{HERO_GREETINGS[0]}</span>}>
        <RandomGreetingText />
      </Suspense>
    </h1>
  );
}