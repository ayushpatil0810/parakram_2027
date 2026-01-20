"use client";

import { useEffect, useRef } from "react";

const teams = [
    {
        name: "THUNDER BOLTS",
        college: "Engineering College",
        accentColor: "#E54B2A",
        captain: "Arjun Sharma",
    },
    {
        name: "ROYAL STRIKERS",
        college: "Arts & Science",
        accentColor: "#C9A227",
        captain: "Ravi Kumar",
    },
    {
        name: "STORM RAIDERS",
        college: "Commerce Institute",
        accentColor: "#2D5A27",
        captain: "Vikram Singh",
    },
    {
        name: "FIRE HAWKS",
        college: "Medical College",
        accentColor: "#FF6B4A",
        captain: "Aditya Patel",
    },
    {
        name: "IRON WOLVES",
        college: "Law School",
        accentColor: "#8B7355",
        captain: "Karan Malhotra",
    },
    {
        name: "DARK KNIGHTS",
        college: "Business School",
        accentColor: "#4A4A4A",
        captain: "Rahul Verma",
    },
    {
        name: "GOLDEN EAGLES",
        college: "Polytechnic",
        accentColor: "#E5B82A",
        captain: "Suresh Nair",
    },
    {
        name: "SHADOW TIGERS",
        college: "Tech University",
        accentColor: "#3D7A37",
        captain: "Ankit Joshi",
    },
];

export default function TeamsSection() {
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const cards = entry.target.querySelectorAll(".team-card");
                        cards.forEach((card, index) => {
                            setTimeout(() => {
                                card.classList.add("animate-spring-up");
                                card.classList.remove("opacity-0");
                            }, index * 100);
                        });
                    }
                });
            },
            { threshold: 0.1 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <section
            ref={sectionRef}
            id="teams"
            className="relative py-24 md:py-32 bg-coal-light overflow-hidden"
        >
            {/* Background Text */}
            <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/4 pointer-events-none select-none">
                <span className="font-display text-[15vw] text-coal opacity-80 leading-none">
                    TEAMS
                </span>
            </div>

            <div className="relative z-10 px-6 md:px-12 lg:px-20">
                {/* Section Header */}
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16 md:mb-24">
                    <div>
                        <span className="font-body text-sm text-ember uppercase tracking-widest">
                            The Contenders
                        </span>
                        <h2 className="heading-lg text-cream mt-4">
                            Meet The<br />
                            <span className="text-gold">Warriors</span>
                        </h2>
                    </div>

                    <p className="font-body text-cream-dim max-w-md text-right">
                        16 teams. 16 dreams. Only one will rise to claim the glory of Parakram 2026.
                    </p>
                </div>

                {/* Teams Grid - Intentionally imperfect */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    {teams.map((team, index) => (
                        <div
                            key={team.name}
                            className={`team-card opacity-0 group relative bg-coal p-6 transition-all duration-500 hover:-translate-y-2 cursor-pointer ${index % 3 === 0 ? "lg:translate-y-4" : ""
                                } ${index % 5 === 0 ? "lg:-translate-y-4" : ""}`}
                            style={{
                                borderLeft: `4px solid ${team.accentColor}`,
                            }}
                        >
                            {/* Team Number */}
                            <span
                                className="absolute top-4 right-4 font-display text-4xl transition-colors duration-300"
                                style={{ color: team.accentColor, opacity: 0.3 }}
                            >
                                {String(index + 1).padStart(2, "0")}
                            </span>

                            {/* Team Emblem Placeholder */}
                            <div
                                className="w-16 h-16 mb-6 flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
                                style={{ backgroundColor: `${team.accentColor}20` }}
                            >
                                <svg
                                    className="w-8 h-8"
                                    style={{ color: team.accentColor }}
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                                </svg>
                            </div>

                            {/* Team Info */}
                            <h3 className="font-display text-2xl text-cream group-hover:text-white transition-colors">
                                {team.name}
                            </h3>
                            <p className="font-body text-sm text-cream-dim mt-2">
                                {team.college}
                            </p>

                            {/* Captain */}
                            <div className="mt-6 pt-4 border-t border-cream/10">
                                <span className="font-body text-xs text-dust uppercase tracking-wider">
                                    Captain
                                </span>
                                <p className="font-body text-sm text-cream mt-1">
                                    {team.captain}
                                </p>
                            </div>

                            {/* Hover Accent Line */}
                            <div
                                className="absolute bottom-0 left-0 w-0 h-1 transition-all duration-500 group-hover:w-full"
                                style={{ backgroundColor: team.accentColor }}
                            />
                        </div>
                    ))}
                </div>

                {/* More Teams CTA */}
                <div className="mt-16 text-center">
                    <p className="font-body text-cream-dim mb-4">
                        + 8 more teams to be announced
                    </p>
                    <a
                        href="#register"
                        className="inline-flex items-center font-display text-ember hover:text-ember-glow transition-colors tracking-wider group"
                    >
                        REGISTER YOUR TEAM
                        <svg
                            className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-2"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17 8l4 4m0 0l-4 4m4-4H3"
                            />
                        </svg>
                    </a>
                </div>
            </div>
        </section>
    );
}
