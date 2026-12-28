import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./festival.css";
import "./motion.css";
import "./operations.css";
import { PageReady } from "./components/MatchLink";

const anton = localFont({
  src: "../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  variable: "--anton", weight: "400",
});
const dm = localFont({
  src: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--dm", weight: "100 1000",
});

export const metadata: Metadata = {
  title: { default: "Parakram 2027 | DIT Pimpri Sports Fest", template: "%s | Parakram 2027" },
  description: "Explore 11 sports, department teams and the jersey studio for DIT Pimpri’s inter-department sports festival in Pune.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth" className={anton.variable + " " + dm.variable}>
    <body><PageReady/>{children}</body>
  </html>;
}
