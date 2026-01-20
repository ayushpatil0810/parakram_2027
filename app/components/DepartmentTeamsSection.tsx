"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { departments } from "@/app/data/departments";

/*
 * Department Teams Section
 * ------------------------
 * A poster wall of competing teams, organized by department.
 * 
 * Structure:
 * - Each department = a section
 * - Each department has exactly 2 teams (rivals)
 * - Teams displayed in "versus" layout
 * - Click to expand and see full roster
 * - Captain highlighted with badge and scale
 */

export default function DepartmentTeamsSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const [expandedTeam, setExpandedTeam] = useState<string | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    setIsVisible(true);
                }
            },
            { threshold: 0.1 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => observer.disconnect();
    }, []);

    const handleTeamClick = (teamId: string) => {
        setExpandedTeam(expandedTeam === teamId ? null : teamId);
    };

    return (
        <section
            ref={sectionRef}
            id="teams"
            className="relative py-20 md:py-28 bg-coal-light overflow-hidden"
        >
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-coal/50 to-transparent" />
                <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-gradient-to-tr from-ember/5 to-transparent" />
            </div>

            {/* Section Header */}
            <div className="relative z-10 px-6 md:px-12 lg:px-20 mb-16 md:mb-20">
                <div
                    className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        }`}
                >
                    <span className="font-body text-sm text-ember uppercase tracking-widest">
                        The Battleground
                    </span>
                    <h2 className="heading-lg text-cream mt-4">
                        Department<br />
                        <span className="text-gold">Rivalries</span>
                    </h2>
                </div>

                <p
                    className={`font-body text-cream-dim mt-6 max-w-lg transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                        }`}
                >
                    Every department sends their best. Two teams, one battlefield.
                    Click to reveal the warriors.
                </p>
            </div>

            {/* Department Sections */}
            <div className="relative z-10 space-y-16 md:space-y-24">
                {departments.map((dept, deptIndex) => (
                    <div
                        key={dept.shortName}
                        className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
                            }`}
                        style={{
                            transitionDelay: isVisible ? `${deptIndex * 150}ms` : "0ms",
                        }}
                    >
                        {/* Department Header */}
                        <div className="px-6 md:px-12 lg:px-20 mb-8">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <span className="font-display text-4xl md:text-5xl text-coal-light/50">
                                        {dept.shortName}
                                    </span>
                                    <div>
                                        <h3 className="font-display text-xl md:text-2xl text-cream">
                                            {dept.name}
                                        </h3>
                                        <p className="font-body text-sm text-dust">
                                            2 Teams • 12 Players
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    href={`/teams/${dept.slug}`}
                                    className="hidden md:inline-flex items-center font-body text-sm text-ember hover:text-ember-glow transition-colors group"
                                >
                                    View Department
                                    <svg
                                        className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </Link>
                            </div>
                        </div>

                        {/* Teams Versus Layout */}
                        <div className="px-6 md:px-12 lg:px-20">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0">
                                {dept.teams.map((team, teamIndex) => {
                                    const teamId = `${dept.shortName}-${team.shortName}`;
                                    const isExpanded = expandedTeam === teamId;
                                    const isLeft = teamIndex === 0;

                                    return (
                                        <div
                                            key={teamId}
                                            className={`relative ${isLeft ? "lg:pr-8" : "lg:pl-8"}`}
                                        >
                                            {/* Team Card */}
                                            <div
                                                className={`relative bg-coal cursor-pointer transition-all duration-500 ${isExpanded ? "outline outline-2" : "hover:outline hover:outline-1"
                                                    }`}
                                                style={{
                                                    borderLeft: isLeft ? `4px solid ${team.color}` : undefined,
                                                    borderRight: !isLeft ? `4px solid ${team.color}` : undefined,
                                                    outlineColor: team.color,
                                                }}
                                                onClick={() => handleTeamClick(teamId)}
                                            >
                                                {/* Team Header */}
                                                <div className="p-6 md:p-8">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <span
                                                                className="font-display text-5xl md:text-6xl leading-none opacity-20"
                                                                style={{ color: team.color }}
                                                            >
                                                                {team.shortName}
                                                            </span>
                                                            <h4 className="font-display text-2xl md:text-3xl text-cream mt-2">
                                                                {team.name}
                                                            </h4>
                                                        </div>

                                                        {/* Expand indicator */}
                                                        <div
                                                            className={`w-10 h-10 flex items-center justify-center border transition-all duration-300 ${isExpanded ? "rotate-45" : ""
                                                                }`}
                                                            style={{ borderColor: team.color }}
                                                        >
                                                            <svg
                                                                className="w-5 h-5"
                                                                style={{ color: team.color }}
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth={2}
                                                                    d="M12 6v12m6-6H6"
                                                                />
                                                            </svg>
                                                        </div>
                                                    </div>

                                                    {/* Captain Preview */}
                                                    <div className="mt-6 flex items-center gap-3">
                                                        <div
                                                            className="w-2 h-2 rounded-full"
                                                            style={{ backgroundColor: team.color }}
                                                        />
                                                        <span className="font-body text-sm text-cream-dim">
                                                            Captain:{" "}
                                                            <span className="text-cream">
                                                                {team.players.find((p) => p.isCaptain)?.name}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Expanded Player Roster */}
                                                <div
                                                    className={`overflow-hidden transition-all duration-500 ${isExpanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                                                        }`}
                                                >
                                                    <div className="border-t border-cream/10 p-6 md:p-8">
                                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                            {team.players.map((player) => (
                                                                <div
                                                                    key={player.name}
                                                                    className={`relative p-4 transition-all duration-300 ${player.isCaptain
                                                                        ? "bg-coal-light scale-105 outline outline-2"
                                                                        : "bg-coal-light/50 hover:bg-coal-light"
                                                                        }`}
                                                                    style={{
                                                                        outlineColor: player.isCaptain ? team.color : undefined,
                                                                    }}
                                                                >
                                                                    {/* Captain Badge */}
                                                                    {player.isCaptain && (
                                                                        <div
                                                                            className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center text-xs font-display text-coal"
                                                                            style={{ backgroundColor: team.color }}
                                                                        >
                                                                            C
                                                                        </div>
                                                                    )}

                                                                    <p
                                                                        className={`font-display text-base ${player.isCaptain ? "text-cream" : "text-cream-dim"
                                                                            }`}
                                                                    >
                                                                        {player.name}
                                                                    </p>
                                                                    <p className="font-body text-xs text-dust mt-1">
                                                                        {player.role}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* VS Badge (between teams on desktop) */}
                                            {isLeft && (
                                                <div className="hidden lg:flex absolute top-1/2 -right-6 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center bg-ember rotate-45">
                                                    <span className="font-display text-sm text-cream -rotate-45">
                                                        VS
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* VS for mobile */}
                            <div className="lg:hidden flex justify-center -my-3 relative z-10">
                                <div className="w-10 h-10 flex items-center justify-center bg-ember rotate-45">
                                    <span className="font-display text-xs text-cream -rotate-45">
                                        VS
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Section Divider */}
            <div className="mt-20 md:mt-28 px-6 md:px-12 lg:px-20">
                <div className="section-divider" />
            </div>
        </section>
    );
}
