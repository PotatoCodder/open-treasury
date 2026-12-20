"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Enables GSAP `ScrollTrigger.normalizeScroll` globally across all routes
 * to clamp top/bottom overscroll bounce and keep scroll-driven animations
 * synchronized on the JS thread.
 */
export function ScrollNormalizer() {
  useEffect(() => {
    const normalizer = ScrollTrigger.normalizeScroll({
      allowNestedScroll: true,
    });

    return () => {
      normalizer?.kill();
      ScrollTrigger.normalizeScroll(false);
    };
  }, []);

  return null;
}
