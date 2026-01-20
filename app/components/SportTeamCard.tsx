"use client";

import { useState } from "react";
import { RegisteredTeam, RegisteredParticipant, getTeamWithPlayers, getDepartmentName } from "@/app/data/participants";

interface SportTeamCardProps {
    team: RegisteredTeam;
    accentColor?: string;
    index?: number;
}

export default function SportTeamCard({ team, accentColor = "#E85D04", index = 0 }: SportTeamCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const teamData = getTeamWithPlayers(team.id);
    const deptName = getDepartmentName(team.department);

    if (!teamData) return null;

    const { players, captain } = teamData;

    return (
        <div
            className="group relative bg-coal-light/20 hover:bg-coal-light/40 transition-all duration-500 overflow-hidden"
            style={{
                borderLeft: `4px solid ${accentColor}`,
                animationDelay: `${index * 100}ms`,
            }}
        >
            {/* Team ID Watermark */}
            <div className="absolute -top-4 -right-4 font-display text-7xl text-cream/[0.02] select-none pointer-events-none rotate-12">
                {team.id.split("-")[1]}
            </div>

            {/* Header */}
            <div className="relative p-6 md:p-8">
                {/* Team Name */}
                <h3
                    className="font-display text-2xl md:text-3xl text-cream group-hover:text-gold transition-colors"
                >
                    {team.name}
                </h3>

                {/* Department */}
                <div className="flex items-center gap-3 mt-4">
                    <span
                        className="inline-block px-3 py-1 text-xs font-body uppercase tracking-wider"
                        style={{
                            backgroundColor: `${accentColor}20`,
                            color: accentColor,
                        }}
                    >
                        {deptName}
                    </span>
                    <span className="text-dust text-sm font-body">
                        {players.length} players
                    </span>
                </div>

                {/* Captain Highlight */}
                {captain && (
                    <div className="mt-6 flex items-center gap-3">
                        <div
                            className="w-8 h-8 flex items-center justify-center font-display text-sm text-coal"
                            style={{ backgroundColor: accentColor }}
                        >
                            C
                        </div>
                        <div>
                            <p className="font-display text-lg text-cream">
                                {captain.name}
                            </p>
                            <p className="font-body text-xs text-dust uppercase tracking-wider">
                                Captain
                            </p>
                        </div>
                    </div>
                )}

                {/* Expand Button */}
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="mt-6 flex items-center gap-2 font-body text-sm text-cream-dim hover:text-cream transition-colors"
                >
                    <span>{isExpanded ? "Hide" : "View"} Full Roster</span>
                    <svg
                        className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Expanded Roster */}
            <div
                className={`overflow-hidden transition-all duration-500 ${isExpanded ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}
            >
                <div className="border-t border-cream/5 p-6 md:p-8 bg-coal/50">
                    <h4 className="font-body text-xs text-dust uppercase tracking-widest mb-4">
                        Squad Members
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {players.map((player) => (
                            <div
                                key={player.id}
                                className={`p-3 transition-all ${player.role === "Captain"
                                        ? "bg-coal-light/50"
                                        : "bg-coal-light/20 hover:bg-coal-light/40"
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    {player.role === "Captain" && (
                                        <div
                                            className="w-5 h-5 flex items-center justify-center text-xs font-display text-coal"
                                            style={{ backgroundColor: accentColor }}
                                        >
                                            C
                                        </div>
                                    )}
                                    <span className={`font-display text-base ${player.role === "Captain" ? "text-cream" : "text-cream-dim"}`}>
                                        {player.name}
                                    </span>
                                </div>
                                <p className="font-mono text-xs text-dust mt-1">
                                    {player.id}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Accent Line */}
            <div
                className="h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                    background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`
                }}
            />
        </div>
    );
}
