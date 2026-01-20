"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Typography Strategy:
 * --------------------
 * "PARAKRAM" is split visually but must read as ONE identity.
 * 
 * Connection techniques:
 * 1. Reduced vertical gap between PARA and KRAM (negative margin)
 * 2. KRAM offset is moderate (not extreme) to feel like continuation
 * 3. Shared color on "AM" bridges back to PARA's cream
 * 4. Tight line-height creates visual cohesion
 * 
 * Tagline is a MANIFESTO, not body copy:
 * - Positioned immediately after the title (minimal gap)
 * - Aligned to PARA's left edge (not KRAM's offset)
 * - Uses display font for weight and presence
 * - All-caps treatment with letter-spacing for authority
 */

export default function HeroSection() {
    const heroRef = useRef<HTMLElement>(null);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setLoaded(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (!heroRef.current) return;
            const scrollY = window.scrollY;
            const elements = heroRef.current.querySelectorAll("[data-parallax]");
            elements.forEach((el) => {
                const speed = parseFloat((el as HTMLElement).dataset.parallax || "0.5");
                (el as HTMLElement).style.transform = `translateY(${scrollY * speed}px)`;
            });
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <section
            ref={heroRef}
            className="relative min-h-screen overflow-hidden bg-coal"
            style={{
                ["--navbar-height" as string]: "80px",
            }}
        >
            {/* ===== BACKGROUND LAYER ===== */}
            <div className="absolute inset-0 overflow-hidden">
                <div
                    className="absolute -top-1/4 -right-1/4 w-[150%] h-[60%] bg-gradient-to-br from-ember/8 via-transparent to-transparent rotate-[-15deg] origin-center"
                    data-parallax="0.1"
                />
                <div
                    className="absolute top-1/2 -left-1/4 w-[80%] h-[30%] bg-gradient-to-r from-gold/5 via-gold/10 to-transparent rotate-[-15deg] origin-center"
                    data-parallax="0.15"
                />
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `
              linear-gradient(var(--cream) 1px, transparent 1px),
              linear-gradient(90deg, var(--cream) 1px, transparent 1px)
            `,
                        backgroundSize: "60px 60px",
                    }}
                />
            </div>

            {/* ===== FLOATING ACCENTS ===== */}
            <div
                className={`absolute top-[20%] right-[8%] w-32 h-32 border border-ember/20 rotate-45 transition-all duration-1000 delay-700 ${loaded ? "opacity-100 scale-100" : "opacity-0 scale-50"
                    }`}
                data-parallax="-0.2"
            />
            <div
                className={`absolute bottom-[30%] right-[15%] w-4 h-4 bg-gold transition-all duration-1000 delay-1000 ${loaded ? "opacity-100" : "opacity-0"
                    }`}
                data-parallax="-0.3"
            />
            <div
                className={`absolute top-[45%] right-[5%] w-2 h-24 bg-ember/40 transition-all duration-1000 delay-800 ${loaded ? "opacity-100" : "opacity-0"
                    }`}
                data-parallax="0.2"
            />

            {/* ===== MAIN GRID LAYOUT ===== */}
            <div
                className="relative z-10 min-h-screen grid"
                style={{
                    gridTemplateRows: "var(--navbar-height) 1fr auto",
                }}
            >
                {/* Row 1: Navbar Spacer */}
                <div aria-hidden="true" />

                {/* Row 2: Main Content Area */}
                <div className="flex flex-col justify-center px-6 md:px-12 lg:px-20 py-8">
                    {/* Pre-title */}
                    <div
                        className={`mb-4 transition-all duration-700 delay-200 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                            }`}
                    >
                        <span className="font-body text-xs md:text-sm text-dust tracking-[0.3em] uppercase">
                            DIT Pimpri Sports Fest • 2026
                        </span>
                    </div>

                    {/* Typography Block - Title + Manifesto as unified statement */}
                    <div className="relative">
                        {/* Year overlay - Layered behind */}
                        <div
                            className={`absolute -top-[10%] right-0 md:right-[5%] pointer-events-none select-none transition-all duration-1200 delay-600 ${loaded ? "opacity-100 scale-100" : "opacity-0 scale-90"
                                }`}
                            data-parallax="0.15"
                        >
                            <span className="font-display text-[28vw] md:text-[20vw] text-coal-light/80 leading-none">
                                26
                            </span>
                        </div>

                        {/* 
              PARAKRAM - Single Identity
              ---------------------------
              Split visually but connected through:
              - Tight negative margin between lines
              - Moderate offset (not extreme separation)
              - Shared cream color bookends (PARA + AM)
            */}
                        <h1 className="relative">
                            {/* PARA */}
                            <span
                                className={`block font-display text-[18vw] md:text-[15vw] lg:text-[12vw] leading-[0.8] text-cream tracking-[-0.02em] transition-all duration-1000 delay-300 ${loaded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12"
                                    }`}
                            >
                                PARA<span className="text-ember">KR</span>
                                <span className="text-cream">AM</span>
                            </span>

                            {/* KRAM - Tighter to PARA, moderate offset */}
                            {/* <span
                                className={`block font-display text-[18vw] md:text-[15vw] lg:text-[12vw] leading-[0.8] tracking-[-0.02em] -mt-[0.05em] ml-[8%] md:ml-[12%] transition-all duration-1000 delay-500 ${loaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"
                                    }`}
                            >
                                <span className="text-ember">KR</span>
                                <span className="text-cream">AM</span>
                            </span> */}
                        </h1>

                        {/* 
              MANIFESTO LINE
              --------------
              Not body copy — this is the voice of the tournament.
              - Aligned to title's left edge (PARA's baseline)
              - Display font for typographic weight
              - Uppercase with wide tracking for authority
              - Minimal gap from title (feels authored by headline)
            */}
                        <div
                            className={`mt-3 md:mt-4 transition-all duration-700 delay-700 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                                }`}
                        >
                            {/* Accent line - visual bridge between title and manifesto */}
                            <div className="w-16 h-[3px] bg-ember mb-4" />

                            <p className="font-display text-lg md:text-xl lg:text-2xl text-cream tracking-[0.15em] uppercase leading-relaxed">
                                Where{" "}
                                <span className="text-gold">glory</span>{" "}
                                is earned.
                                <br />
                                <span className="text-cream-dim">Never given.</span>
                            </p>
                        </div>

                        {/* CTAs - Below manifesto, aligned to same grid */}
                        <div
                            className={`mt-8 md:mt-10 flex flex-col sm:flex-row gap-4 transition-all duration-700 delay-900 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                                }`}
                        >
                            <a
                                href="/sports"
                                className="group inline-flex items-center justify-center font-display text-sm md:text-base px-7 py-3.5 bg-cream text-coal hover:bg-gold hover:text-coal transition-all duration-300 tracking-wider"
                            >
                                VIEW SPORTS
                                <svg
                                    className="ml-2.5 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2.5}
                                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                                    />
                                </svg>
                            </a>

                            <a
                                href="/jersey"
                                className="group inline-flex items-center justify-center font-display text-sm md:text-base px-7 py-3.5 border-2 border-ember text-ember hover:bg-ember hover:text-cream transition-all duration-300 tracking-wider"
                            >
                                BUY JERSEY
                                <svg
                                    className="ml-2.5 w-4 h-4 transition-transform duration-300 group-hover:scale-110"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2.5}
                                        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                                    />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Row 3: Stats Bar */}
                <div
                    className={`transition-all duration-700 delay-1100 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        }`}
                >
                    <div className="bg-coal-light/60 backdrop-blur-sm border-t border-cream/5">
                        <div className="flex items-center justify-between px-6 md:px-12 lg:px-20 py-4">
                            <div className="flex items-center gap-6 md:gap-12">
                                <div className="flex items-baseline gap-2">
                                    <span className="font-display text-2xl md:text-3xl text-ember">16</span>
                                    <span className="font-body text-[10px] md:text-xs text-cream-dim uppercase tracking-wider">Teams</span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="font-display text-2xl md:text-3xl text-gold">5</span>
                                    <span className="font-body text-[10px] md:text-xs text-cream-dim uppercase tracking-wider">Days</span>
                                </div>
                                <div className="hidden sm:flex items-baseline gap-2">
                                    <span className="font-display text-2xl md:text-3xl text-turf-light">₹1L</span>
                                    <span className="font-body text-[10px] md:text-xs text-cream-dim uppercase tracking-wider">Prize</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-cream-dim animate-bounce-down">
                                <span className="hidden md:inline font-body text-xs uppercase tracking-wider">Scroll</span>
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="h-1 bg-gradient-to-r from-ember via-gold to-turf" />
                </div>
            </div>

            {/* ===== VERTICAL TEXT ACCENT ===== */}
            <div
                className={`hidden lg:block absolute right-8 top-1/2 -translate-y-1/2 z-20 transition-all duration-1000 delay-1000 ${loaded ? "opacity-100" : "opacity-0"
                    }`}
            >
                <span
                    className="font-body text-xs text-dust tracking-[0.4em] uppercase"
                    style={{ writingMode: "vertical-rl" }}
                >
                    February 2026 • DIT Pimpri
                </span>
            </div>
        </section>
    );
}
