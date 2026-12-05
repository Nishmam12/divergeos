import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./sylva.css";
import { World } from "@/components/sylva/World";
import { THEME_SCRIPT } from "@/components/shell/ThemeToggle";

// Lexend (SIL Open Font License), Latin subset.
const lexend = localFont({ src: "./fonts/lexend-latin.woff2", variable: "--font-lexend", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  title: { default: "DivergeOS", template: "%s | DivergeOS" },
  description: "Think together. Don't think alike. See how a team's ideas converge, and what dropped out.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${lexend.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <World />
        {children}
      </body>
    </html>
  );
}
