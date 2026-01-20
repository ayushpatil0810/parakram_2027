import type { Metadata } from "next";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import "./globals.css";

// Bebas Neue - Bold, compressed, sporty headlines
const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

// Space Grotesk - Modern, geometric body text
const spaceGrotesk = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PARAKRAM 2026 | College Sports Fest",
  description:
    "The ultimate multi-sport college championship. Where legends are forged and glory is earned across every arena.",
  keywords: ["sports", "fest", "college", "championship", "parakram", "2026", "multi-sport"],
  authors: [{ name: "Parakram Committee" }],
  openGraph: {
    title: "PARAKRAM 2026",
    description: "Where legends are forged on the pitch.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${bebasNeue.variable} ${spaceGrotesk.variable} antialiased`}
      >
        {/* Grain Overlay - Adds texture to the entire site */}
        <div className="grain-overlay" aria-hidden="true" />

        {children}
      </body>
    </html>
  );
}
