"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Past Winners Section
 * --------------------
 * An archive of memories, not a gallery.
 * 
 * Design philosophy:
 * - Horizontal scroll creates a "timeline" metaphor
 * - Large year typography dominates each card
 * - Images feel raw (grainy overlay, slight rotation)
 * - Hover reveals full story (department, captain, runner-up)
 * - Staggered card heights create visual tension
 */

const pastWinners = [
    {
        year: "2025",
        team: "Thunder Bolts",
        department: "Computer Engineering",
        captain: "Rohit Sharma",
        runnerUp: "Royal Strikers",
        score: "187/4 vs 156/10",
        highlight: "Rohit's match-winning 89*",
    },
    {
        year: "2024",
        team: "Iron Wolves",
        department: "Mechanical Engineering",
        captain: "Virat Menon",
        runnerUp: "Storm Raiders",
        score: "203/6 vs 198/8",
        highlight: "Last-ball thriller",
    },
    {
        year: "2023",
        team: "Golden Eagles",
        department: "Electronics",
        captain: "Sachin Patel",
        runnerUp: "Fire Hawks",
        score: "156/3 vs 154/9",
        highlight: "Sachin's bowling masterclass",
    },
    {
        year: "2022",
        team: "Dark Knights",
        department: "Civil Engineering",
        captain: "MS Dhawan",
        runnerUp: "Thunder Bolts",
        score: "178/5 vs 145/10",
        highlight: "Dominant 33-run victory",
    },
    {
        year: "2021",
        team: "Royal Strikers",
        department: "Information Technology",
        captain: "Yuvraj Singh",
        runnerUp: "Shadow Tigers",
        score: "167/7 vs 163/8",
        highlight: "Rain-interrupted drama",
    },
    {
        year: "2020",
        team: "Storm Raiders",
        department: "Computer Science",
        captain: "Hardik Pandya",
        runnerUp: "Golden Eagles",
        score: "189/4 vs 142/10",
        highlight: "Record-breaking chase",
    },
];

// Generate a pseudo-random but consistent color for each team
const getTeamGradient = (team: string) => {
    const gradients: Record<string, string> = {
        "Thunder Bolts": "from-ember/40 to-coal",
        "Iron Wolves": "from-dust/50 to-coal",
        "Golden Eagles": "from-gold/40 to-coal",
        "Dark Knights": "from-coal-light to-coal",
        "Royal Strikers": "from-gold/30 via-ember/20 to-coal",
        "Storm Raiders": "from-turf/40 to-coal",
    };
    return gradients[team] || "from-ember/30 to-coal";
};

export default function PastWinnersSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeCard, setActiveCard] = useState<string | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                    }
                });
            },
            { threshold: 0.2 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => observer.disconnect();
    }, []);

    // Horizontal scroll with mouse wheel
    useEffect(() => {
        const scrollContainer = scrollRef.current;
        if (!scrollContainer) return;

        const handleWheel = (e: WheelEvent) => {
            // Only hijack scroll when hovering over the scroll container
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                scrollContainer.scrollLeft += e.deltaY;
            }
        };

        scrollContainer.addEventListener("wheel", handleWheel, { passive: false });
        return () => scrollContainer.removeEventListener("wheel", handleWheel);
    }, []);

    return (
        <section
            ref={sectionRef}
            id="legacy"
            className="relative py-20 md:py-28 bg-coal overflow-hidden"
        >
            {/* Background Pattern - Faded years */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02]">
                    <span className="font-display text-[40vw] text-cream leading-none">
                        LEGACY
                    </span>
                </div>
            </div>

            {/* Section Header */}
            <div className="relative z-10 px-6 md:px-12 lg:px-20 mb-12 md:mb-16">
                <div
                    className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        }`}
                >
                    <span className="font-body text-sm text-ember uppercase tracking-widest">
                        Hall of Fame
                    </span>
                    <h2 className="heading-lg text-cream mt-4">
                        Those Who<br />
                        <span className="text-gold">Conquered</span>
                    </h2>
                </div>

                <p
                    className={`font-body text-cream-dim mt-6 max-w-md transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        }`}
                >
                    Every trophy has a story. Every year, a legend. Scroll through the
                    archives of glory.
                </p>
            </div>

            {/* Horizontal Scroll Timeline */}
            <div
                ref={scrollRef}
                className="relative z-10 overflow-x-auto overflow-y-hidden scrollbar-hide"
                style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                }}
            >
                <div className="flex gap-6 md:gap-8 px-6 md:px-12 lg:px-20 pb-8">
                    {pastWinners.map((winner, index) => {
                        const isActive = activeCard === winner.year;
                        const staggerHeight = index % 2 === 0 ? "mt-0" : "mt-8 md:mt-12";

                        return (
                            <div
                                key={winner.year}
                                className={`flex-shrink-0 ${staggerHeight} transition-all duration-700 ${isVisible
                                        ? "opacity-100 translate-y-0"
                                        : "opacity-0 translate-y-12"
                                    }`}
                                style={{
                                    transitionDelay: isVisible ? `${index * 100}ms` : "0ms",
                                }}
                            >
                                {/* Winner Card */}
                                <div
                                    className={`relative w-72 md:w-80 cursor-pointer group transition-transform duration-500 ${isActive ? "scale-[1.02]" : "hover:scale-[1.01]"
                                        }`}
                                    onClick={() =>
                                        setActiveCard(isActive ? null : winner.year)
                                    }
                                    onMouseEnter={() => setActiveCard(winner.year)}
                                    onMouseLeave={() => setActiveCard(null)}
                                >
                                    {/* Card Background - Raw, celebratory feel */}
                                    <div
                                        className={`relative h-96 md:h-[420px] overflow-hidden bg-gradient-to-b ${getTeamGradient(
                                            winner.team
                                        )}`}
                                    >
                                        {/* Grain overlay for raw texture */}
                                        <div
                                            className="absolute inset-0 opacity-20 mix-blend-overlay"
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                                            }}
                                        />

                                        {/* Year - Massive, dominant */}
                                        <div className="absolute top-4 left-4 right-4">
                                            <span className="font-display text-[5rem] md:text-[6rem] text-cream/10 leading-none">
                                                {winner.year}
                                            </span>
                                        </div>

                                        {/* Trophy Icon */}
                                        <div className="absolute top-6 right-6 opacity-30">
                                            <svg
                                                className="w-12 h-12 text-gold"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M18 2c.55 0 1.02.196 1.41.587.39.391.59.862.59 1.413v2c0 1.1-.392 2.042-1.175 2.825C18.042 9.608 17.1 10 16 10h-.19c-.31.83-.775 1.526-1.395 2.09-.62.564-1.355.95-2.205 1.16v2.25h2.04c.44 0 .815.158 1.125.475.31.317.48.683.51 1.1L16 17.25v.25H8v-.25l.115-.175c.03-.417.2-.783.51-1.1.31-.317.685-.475 1.125-.475h2.04v-2.25c-.85-.21-1.585-.596-2.205-1.16-.62-.564-1.085-1.26-1.395-2.09H8C6.9 10 5.958 9.608 5.175 8.825 4.392 8.042 4 7.1 4 6V4c0-.55.196-1.022.587-1.413A1.93 1.93 0 016 2h12zM8 4H6v2c0 .55.196 1.021.587 1.413A1.93 1.93 0 008 8h.19A6.056 6.056 0 018 7V4zm8 0v3c0 .35-.017.683-.05 1H16c.55 0 1.021-.196 1.413-.587A1.93 1.93 0 0018 6V4h-2z" />
                                            </svg>
                                        </div>

                                        {/* Main Content */}
                                        <div className="absolute bottom-0 left-0 right-0 p-6">
                                            {/* Team Name */}
                                            <h3 className="font-display text-2xl md:text-3xl text-cream leading-tight">
                                                {winner.team}
                                            </h3>

                                            {/* Year Badge */}
                                            <div className="inline-block mt-3 px-3 py-1 bg-ember/80">
                                                <span className="font-display text-sm text-cream tracking-wider">
                                                    CHAMPIONS {winner.year}
                                                </span>
                                            </div>

                                            {/* Reveal on hover/click */}
                                            <div
                                                className={`mt-4 space-y-2 transition-all duration-300 ${isActive
                                                        ? "opacity-100 max-h-40 translate-y-0"
                                                        : "opacity-0 max-h-0 translate-y-4 overflow-hidden"
                                                    }`}
                                            >
                                                <div className="pt-4 border-t border-cream/20">
                                                    <p className="font-body text-sm text-cream-dim">
                                                        <span className="text-dust">Dept:</span>{" "}
                                                        {winner.department}
                                                    </p>
                                                    <p className="font-body text-sm text-cream-dim mt-1">
                                                        <span className="text-dust">Captain:</span>{" "}
                                                        <span className="text-cream">{winner.captain}</span>
                                                    </p>
                                                    <p className="font-body text-sm text-cream-dim mt-1">
                                                        <span className="text-dust">Final:</span>{" "}
                                                        {winner.score}
                                                    </p>
                                                    <p className="font-body text-sm text-cream-dim mt-1">
                                                        <span className="text-dust">vs</span>{" "}
                                                        {winner.runnerUp}
                                                    </p>
                                                    <p className="font-body text-xs text-gold mt-2 italic">
                                                        "{winner.highlight}"
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Hover indicator */}
                                        <div
                                            className={`absolute bottom-0 left-0 right-0 h-1 bg-gold transition-all duration-300 ${isActive ? "opacity-100" : "opacity-0"
                                                }`}
                                        />
                                    </div>

                                    {/* Slight rotation for "raw photo" feel */}
                                    <div
                                        className={`absolute inset-0 border-2 border-cream/5 pointer-events-none transition-all duration-500 ${isActive ? "rotate-0" : index % 2 === 0 ? "rotate-1" : "-rotate-1"
                                            }`}
                                    />
                                </div>
                            </div>
                        );
                    })}

                    {/* End spacer */}
                    <div className="flex-shrink-0 w-12" />
                </div>
            </div>

            {/* Scroll Hint */}
            <div
                className={`relative z-10 px-6 md:px-12 lg:px-20 mt-8 transition-all duration-700 delay-500 ${isVisible ? "opacity-100" : "opacity-0"
                    }`}
            >
                <div className="flex items-center gap-3 text-dust">
                    <div className="flex items-center gap-1">
                        <span className="w-8 h-[2px] bg-dust" />
                        <span className="w-4 h-[2px] bg-dust/50" />
                        <span className="w-2 h-[2px] bg-dust/30" />
                    </div>
                    <span className="font-body text-xs uppercase tracking-wider">
                        Scroll to explore
                    </span>
                </div>
            </div>

            {/* Section Divider */}
            <div className="mt-16 md:mt-24 px-6 md:px-12 lg:px-20">
                <div className="section-divider" />
            </div>
        </section>
    );
}
