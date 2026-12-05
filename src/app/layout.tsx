import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./sylva.css";
import { SmoothScroll } from "@/components/shell/SmoothScroll";
import { World } from "@/components/sylva/World";

// Lexend (SIL Open Font License), Latin subset.
const lexend = localFont({ src: "./fonts/lexend-latin.woff2", variable: "--font-lexend", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  title: { default: "DivergeOS", template: "%s | DivergeOS" },
  description: "Think together. Don't think alike. See how a team's ideas converge, and what dropped out.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Always dark on screen. The light palette in globals.css is only what print uses.
  return (
    <html lang="en" className={`dark ${lexend.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SmoothScroll />
        <World />
        {children}
      </body>
    </html>
  );
}
