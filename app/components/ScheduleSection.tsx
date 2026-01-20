"use client";

import { useEffect, useRef } from "react";

const matches = [
    {
        id: 1,
        date: "JAN 15",
        day: "Wednesday",
        time: "09:00 AM",
        team1: "Thunder Bolts",
        team2: "Royal Strikers",
        venue: "Main Ground",
        type: "Group Stage",
        status: "upcoming",
    },
    {
        id: 2,
        date: "JAN 15",
        day: "Wednesday",
        time: "02:00 PM",
        team1: "Storm Raiders",
        team2: "Fire Hawks",
        venue: "Practice Ground A",
        type: "Group Stage",
        status: "upcoming",
    },
    {
        id: 3,
        date: "JAN 16",
        day: "Thursday",
        time: "09:00 AM",
        team1: "Iron Wolves",
        team2: "Dark Knights",
        venue: "Main Ground",
        type: "Group Stage",
        status: "upcoming",
    },
    {
        id: 4,
        date: "JAN 17",
        day: "Friday",
        time: "10:00 AM",
        team1: "TBD",
        team2: "TBD",
        venue: "Main Ground",
        type: "Semi-Final 1",
        status: "tbd",
    },
    {
        id: 5,
        date: "JAN 18",
        day: "Saturday",
        time: "10:00 AM",
        team1: "TBD",
        team2: "TBD",
        venue: "Main Ground",
        type: "GRAND FINALE",
        status: "final",
    },
];

export default function ScheduleSection() {
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const items = entry.target.querySelectorAll(".schedule-item");
                        items.forEach((item, index) => {
                            setTimeout(() => {
                                item.classList.add("animate-reveal-left");
                                item.classList.remove("opacity-0");
                            }, index * 150);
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
            id="schedule"
            className="relative py-24 md:py-32 bg-coal overflow-hidden"
        >
            {/* Background Accent */}
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-ember via-gold to-turf opacity-50" />

            <div className="relative z-10 px-6 md:px-12 lg:px-20">
                {/* Section Header - Left aligned */}
                <div className="max-w-2xl mb-16 md:mb-24">
                    <span className="font-body text-sm text-ember uppercase tracking-widest">
                        Mark Your Calendar
                    </span>
                    <h2 className="heading-lg text-cream mt-4">
                        The<br />
                        <span className="text-gold">Battle Plan</span>
                    </h2>
                    <p className="font-body text-cream-dim mt-6 max-w-md">
                        Five days of intense sports action. From group stages to the grand finale.
                    </p>
                </div>

                {/* Timeline */}
                <div className="relative">
                    {/* Vertical Line */}
                    <div className="absolute left-0 md:left-32 top-0 bottom-0 w-px bg-cream/20" />

                    {/* Match Cards */}
                    <div className="space-y-8">
                        {matches.map((match, index) => {
                            // Check if this is a new date
                            const isNewDate =
                                index === 0 || matches[index - 1].date !== match.date;

                            return (
                                <div key={match.id} className="schedule-item opacity-0">
                                    {/* Date Badge */}
                                    {isNewDate && (
                                        <div className="flex items-center gap-4 mb-6 ml-0 md:ml-32 pl-6 md:pl-8">
                                            <div className="bg-ember px-4 py-2">
                                                <span className="font-display text-xl text-cream">
                                                    {match.date}
                                                </span>
                                            </div>
                                            <span className="font-body text-sm text-cream-dim">
                                                {match.day}
                                            </span>
                                        </div>
                                    )}

                                    {/* Match Card */}
                                    <div className="flex items-start gap-4 md:gap-8">
                                        {/* Time - Hidden on mobile */}
                                        <div className="hidden md:block w-24 text-right pt-4">
                                            <span className="font-display text-lg text-cream-dim">
                                                {match.time}
                                            </span>
                                        </div>

                                        {/* Timeline Dot */}
                                        <div className="relative flex-shrink-0">
                                            <div
                                                className={`w-3 h-3 rounded-full mt-6 ${match.status === "final"
                                                    ? "bg-gold"
                                                    : match.status === "tbd"
                                                        ? "bg-dust"
                                                        : "bg-ember"
                                                    }`}
                                            />
                                        </div>

                                        {/* Card */}
                                        <div
                                            className={`flex-1 p-6 transition-all duration-300 hover:-translate-y-1 ${match.status === "final"
                                                ? "bg-gradient-to-r from-gold/20 to-coal-light border-l-4 border-gold"
                                                : "bg-coal-light border-l-4 border-cream/20 hover:border-ember"
                                                }`}
                                        >
                                            {/* Match Type */}
                                            <div className="flex items-center justify-between mb-4">
                                                <span
                                                    className={`font-display text-sm tracking-wider ${match.status === "final"
                                                        ? "text-gold"
                                                        : match.status === "tbd"
                                                            ? "text-dust"
                                                            : "text-ember"
                                                        }`}
                                                >
                                                    {match.type}
                                                </span>
                                                <span className="md:hidden font-body text-xs text-cream-dim">
                                                    {match.time}
                                                </span>
                                            </div>

                                            {/* Teams */}
                                            <div className="flex items-center gap-4">
                                                <span
                                                    className={`font-display text-xl md:text-2xl ${match.team1 === "TBD"
                                                        ? "text-dust"
                                                        : "text-cream"
                                                        }`}
                                                >
                                                    {match.team1}
                                                </span>
                                                <span className="font-display text-ember text-lg">
                                                    VS
                                                </span>
                                                <span
                                                    className={`font-display text-xl md:text-2xl ${match.team2 === "TBD"
                                                        ? "text-dust"
                                                        : "text-cream"
                                                        }`}
                                                >
                                                    {match.team2}
                                                </span>
                                            </div>

                                            {/* Venue */}
                                            <div className="mt-4 flex items-center gap-2 text-cream-dim">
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
                                                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                                    />
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                                    />
                                                </svg>
                                                <span className="font-body text-sm">{match.venue}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Full Schedule CTA */}
                <div className="mt-16 ml-0 md:ml-40">
                    <a
                        href="#"
                        className="inline-flex items-center font-body text-cream-dim hover:text-cream transition-colors group"
                    >
                        <span className="border-b border-cream-dim group-hover:border-cream transition-colors">
                            Download Full Schedule
                        </span>
                        <svg
                            className="ml-2 w-4 h-4 transition-transform group-hover:translate-y-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                            />
                        </svg>
                    </a>
                </div>
            </div>
        </section>
    );
}
