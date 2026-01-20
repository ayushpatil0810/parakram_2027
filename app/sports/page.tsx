"use client";

import Link from "next/link";
import { sports } from "@/app/data/sports";

/**
 * Sports Page
 * -----------
 * Displays all available sports for Parakram 2026.
 * Each sport card links to its dedicated page.
 */

export default function SportsPage() {
    // Separate team sports and individual sports
    const teamSports = sports.filter((sport) => sport.isTeamSport);
    const individualSports = sports.filter((sport) => !sport.isTeamSport);

    return (
        <main className="min-h-screen bg-coal pt-24 pb-16">
            <div className="max-w-6xl mx-auto px-6">
                {/* Header */}
                <div className="mb-16">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 font-body text-sm text-dust hover:text-cream transition-colors mb-6"
                    >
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
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                        Back to Home
                    </Link>

                    <h1 className="font-display text-5xl md:text-7xl text-cream mb-4">
                        Sports
                    </h1>
                    <p className="font-body text-cream-dim max-w-2xl text-lg">
                        Compete in {sports.length} different sports at Parakram 2026.
                        From team battles to individual glory — find your arena.
                    </p>
                </div>

                {/* Team Sports Section */}
                <section className="mb-20">
                    <div className="flex items-center gap-4 mb-8">
                        <h2 className="font-display text-2xl md:text-3xl text-cream">
                            Team Sports
                        </h2>
                        <div className="flex-1 h-px bg-cream/10" />
                        <span className="font-body text-sm text-dust">
                            {teamSports.length} sports
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {teamSports.map((sport, index) => (
                            <SportCard
                                key={sport.slug}
                                sport={sport}
                                index={index}
                            />
                        ))}
                    </div>
                </section>

                {/* Individual Sports Section */}
                <section>
                    <div className="flex items-center gap-4 mb-8">
                        <h2 className="font-display text-2xl md:text-3xl text-cream">
                            Individual Sports
                        </h2>
                        <div className="flex-1 h-px bg-cream/10" />
                        <span className="font-body text-sm text-dust">
                            {individualSports.length} sports
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {individualSports.map((sport, index) => (
                            <SportCard
                                key={sport.slug}
                                sport={sport}
                                index={index}
                            />
                        ))}
                    </div>
                </section>

                {/* CTA Section */}
                <section className="mt-20 text-center">
                    <div className="bg-coal-light p-8 md:p-12">
                        <h3 className="font-display text-2xl md:text-3xl text-cream mb-4">
                            Ready to Compete?
                        </h3>
                        <p className="font-body text-cream-dim mb-8 max-w-md mx-auto">
                            Register now to secure your spot in your favorite sport.
                        </p>
                        <Link
                            href="/register"
                            className="inline-block font-display text-sm px-10 py-4 bg-ember text-cream hover:bg-ember-glow transition-colors tracking-wider"
                        >
                            REGISTER NOW
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}

interface SportCardProps {
    sport: {
        name: string;
        slug: string;
        teamSize: number;
        icon: string;
        isTeamSport: boolean;
    };
    index: number;
}

function SportCard({ sport, index }: SportCardProps) {
    return (
        <Link
            href={`/sports/${sport.slug}`}
            className="group relative bg-coal-light p-6 hover:bg-coal-light/80 transition-all duration-300 border border-cream/5 hover:border-ember/30"
            style={{
                animationDelay: `${index * 50}ms`,
            }}
        >
            {/* Sport Icon */}
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {sport.icon}
            </div>

            {/* Sport Name */}
            <h3 className="font-display text-xl text-cream group-hover:text-gold transition-colors">
                {sport.name}
            </h3>

            {/* Team Size */}
            <p className="font-body text-sm text-dust mt-2">
                {sport.isTeamSport
                    ? `${sport.teamSize} players per team`
                    : sport.teamSize === 1
                        ? "Individual"
                        : `Up to ${sport.teamSize} players`
                }
            </p>

            {/* Arrow indicator */}
            <div className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <svg
                    className="w-5 h-5 text-ember"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                    />
                </svg>
            </div>

            {/* Hover accent line */}
            <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-ember group-hover:w-full transition-all duration-300" />
        </Link>
    );
}
