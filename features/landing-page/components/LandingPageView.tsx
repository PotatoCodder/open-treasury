"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  Layers,
  ShieldCheck,
} from "lucide-react";

import { FullScreenBlockchainBg } from "@/components/ui/FullScreenBlockchainBg";

import {
  CLOSING_CTA_CONTENT,
  FEATURE_ITEMS,
  HERO_CONTENT,
  METRIC_ITEMS,
  WORKFLOW_STEPS,
} from "../data/placeholderContent";
import type { FeatureItem } from "../types/landing.types";
import { LandingFooter } from "./LandingFooter";
import { LandingHeader } from "./LandingHeader";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const FEATURE_ICONS: Record<FeatureItem["icon"], typeof BookOpenCheck> = {
  ledger: BookOpenCheck,
  shield: ShieldCheck,
  layers: Layers,
  activity: Activity,
};

/**
 * Prototype landing page composition with minimal GSAP ScrollTrigger animations
 * (fade/slide reveals, staggered grids, and subtle hero background parallax).
 */
export function LandingPageView() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Only run motion choreography when the user has not requested reduced motion
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Hero entrance (runs immediately on mount)
        gsap.fromTo(
          "[data-gsap='hero-item']",
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform",
          }
        );

        // 2. Subtle scrubbed parallax on the hero SVG blockchain background
        gsap.to("[data-gsap='hero-bg']", {
          yPercent: 10,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-gsap='hero-section']",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        // 3. Individual section headers / standalone blocks fade & slide up
        const revealEls = gsap.utils.toArray<HTMLElement>("[data-gsap='reveal']");
        revealEls.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            }
          );
        });

        // 4. Staggered card/metric/step groups
        const staggerGroups = gsap.utils.toArray<HTMLElement>(
          "[data-gsap='stagger-group']"
        );
        staggerGroups.forEach((group) => {
          const items = group.querySelectorAll("[data-gsap='stagger-item']");
          if (!items.length) return;

          gsap.fromTo(
            items,
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.1,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: group,
                start: "top 85%",
                once: true,
              },
            }
          );
        });

        // Recalculate trigger positions once web fonts finish loading
        document.fonts?.ready.then(() => {
          ScrollTrigger.refresh();
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="flex min-h-dvh flex-col bg-[#111B2E] text-white">
      <LandingHeader />

      <main className="flex-1">
        {/* HERO SECTION (Dark Navy + Shared Animated SVG Background) */}
        <section
          id="overview"
          data-gsap="hero-section"
          className="relative flex min-h-dvh items-center overflow-hidden bg-[#111B2E] pt-28 pb-20 text-white sm:pt-36 sm:pb-24"
        >
          <div
            data-gsap="hero-bg"
            className="pointer-events-none absolute inset-x-0 top-20 bottom-0 overflow-hidden"
          >
            <FullScreenBlockchainBg className="opacity-30" />
          </div>

          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14">
            <div className="flex max-w-4xl flex-col items-start text-left">
              <span
                data-gsap="hero-item"
                className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-4 py-1.5 font-mono text-xs tracking-wide text-white/85 uppercase sm:text-sm"
              >
                {HERO_CONTENT.badge}
              </span>

              <h1
                data-gsap="hero-item"
                className="mt-7 text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-[5rem]"
              >
                {HERO_CONTENT.headline}
              </h1>

              <p
                data-gsap="hero-item"
                className="mt-7 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl lg:text-[1.35rem]"
              >
                {HERO_CONTENT.subheadline}
              </p>

              <div
                data-gsap="hero-item"
                className="mt-10 flex w-full flex-col items-start justify-start gap-3.5 sm:w-auto sm:flex-row"
              >
                <Link
                  href={HERO_CONTENT.primaryCta.href}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-white px-7 py-3.5 text-base font-semibold text-black transition-colors hover:bg-neutral-200 sm:w-auto"
                >
                  <span>{HERO_CONTENT.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={HERO_CONTENT.secondaryCta.href}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-white/25 bg-transparent px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
                >
                  {HERO_CONTENT.secondaryCta.label}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* METRICS / HIGHLIGHTS STRIP */}
        <section
          aria-label="Key placeholder metrics"
          className="border-y border-white/10 bg-[#0c1322] py-14 sm:py-16"
        >
          <div
            data-gsap="stagger-group"
            className="grid w-full grid-cols-1 gap-8 px-6 sm:grid-cols-2 sm:px-10 lg:grid-cols-4 lg:px-14"
          >
            {METRIC_ITEMS.map((metric) => (
              <div
                key={metric.label}
                data-gsap="stagger-item"
                className="flex flex-col gap-1.5 border-l border-white/15 pl-5"
              >
                <span className="font-mono text-3xl font-bold tracking-tight text-white">
                  {metric.value}
                </span>
                <span className="text-sm font-semibold text-white">
                  {metric.label}
                </span>
                <p className="text-xs leading-relaxed text-white/65">
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES / PILLARS GRID */}
        <section
          id="features"
          className="scroll-mt-20 bg-[#111B2E] py-20 sm:py-28"
        >
          <div className="w-full px-6 sm:px-10 lg:px-14">
            <div data-gsap="reveal" className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                Capabilities — Placeholder Section
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Placeholder heading for core OpenTreasury pillars.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/75">
                Placeholder description introducing the primary capabilities
                planned for the OpenTreasury platform.
              </p>
            </div>

            <div
              data-gsap="stagger-group"
              className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2"
            >
              {FEATURE_ITEMS.map((feature) => {
                const Icon = FEATURE_ICONS[feature.icon];
                return (
                  <article
                    key={feature.id}
                    data-gsap="stagger-item"
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#162238]/70 p-6 transition-colors hover:border-white/25 sm:p-8"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="font-mono text-xs text-white/55 uppercase">
                          {feature.tag}
                        </span>
                      </div>

                      <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">
                        {feature.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                        {feature.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS (3-STEP FLOW) */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-white/10 bg-[#0c1322] py-20 sm:py-28"
        >
          <div className="w-full px-6 sm:px-10 lg:px-14">
            <div data-gsap="reveal" className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                Workflow — Placeholder Section
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Placeholder heading explaining how the system works.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/75">
                Placeholder summary walking through a three-step operational flow
                from submission to public verification.
              </p>
            </div>

            <ol
              data-gsap="stagger-group"
              className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3"
            >
              {WORKFLOW_STEPS.map((item) => (
                <li
                  key={item.stepNumber}
                  data-gsap="stagger-item"
                  className="flex flex-col rounded-2xl border border-white/10 bg-[#111B2E] p-6 transition-colors hover:border-white/25 sm:p-7"
                >
                  <span className="font-mono text-sm font-bold text-white/80">
                    {item.stepNumber}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/70">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CLOSING CTA BAND */}
        <section
          id="get-started"
          className="scroll-mt-20 relative overflow-hidden border-t border-white/10 bg-[#111B2E] py-20 text-white sm:py-24"
        >
          <div
            data-gsap="reveal"
            className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 text-center sm:px-8"
          >
            <p className="font-mono text-xs tracking-wider text-white/70 uppercase">
              {CLOSING_CTA_CONTENT.eyebrow}
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {CLOSING_CTA_CONTENT.headline}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75">
              {CLOSING_CTA_CONTENT.description}
            </p>

            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <Link
                href={CLOSING_CTA_CONTENT.primaryCta.href}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-neutral-200 sm:w-auto"
              >
                <span>{CLOSING_CTA_CONTENT.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={CLOSING_CTA_CONTENT.secondaryCta.href}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
              >
                {CLOSING_CTA_CONTENT.secondaryCta.label}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
