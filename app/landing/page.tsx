import type { Metadata } from "next";

import { LandingPageView } from "@/features/landing-page";

export const metadata: Metadata = {
  title: "OpenTreasury",
  description:
    "placeholder statements only",
};


{/*landing page route (/landing). */}

export default function LandingPage() {
  return <LandingPageView />;
}
