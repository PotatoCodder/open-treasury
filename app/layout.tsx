import type { Metadata, Viewport } from "next";

import { ScrollNormalizer } from "@/components/layout/ScrollNormalizer";
import { fontVariables } from "@/font";
import { AppProviders } from "@/providers/AppProviders";

import "./globals.css";

export const metadata: Metadata = {
  title: "OpenTreasury",
  description:
    "Blockchain-backed public financial transparency and verifiable treasury ledger.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Allows safe-area-inset-* padding on notched mobile screens
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} no-scrollbar h-full antialiased`}>
      <body className="no-scrollbar flex min-h-full flex-col font-sans">
        <AppProviders>
          <ScrollNormalizer />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
