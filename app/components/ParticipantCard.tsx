"use client";

import { RegisteredParticipant, getDepartmentName } from "@/app/data/participants";

interface ParticipantCardProps {
    participant: RegisteredParticipant;
    index?: number;
}

export default function ParticipantCard({ participant, index = 0 }: ParticipantCardProps) {
    const deptName = getDepartmentName(participant.department);

    return (
        <div
            className="group relative bg-coal-light/30 hover:bg-coal-light/60 transition-all duration-300 overflow-hidden"
            style={{
                animationDelay: `${index * 50}ms`,
            }}
        >
            {/* ID Watermark */}
            <div className="absolute -bottom-2 -right-2 font-display text-5xl text-cream/[0.03] select-none pointer-events-none">
                {participant.id.split("-")[1]}
            </div>

            {/* Main Content */}
            <div className="relative p-5 md:p-6">
                {/* Gender Indicator */}
                <div className="absolute top-0 left-0 w-1 h-full" style={{
                    background: participant.gender === "Male"
                        ? "linear-gradient(180deg, #3B82F6, #1D4ED8)"
                        : participant.gender === "Female"
                            ? "linear-gradient(180deg, #EC4899, #BE185D)"
                            : "linear-gradient(180deg, #8B5CF6, #6D28D9)"
                }} />

                {/* Name */}
                <h3 className="font-display text-xl md:text-2xl text-cream group-hover:text-gold transition-colors">
                    {participant.name}
                </h3>

                {/* Department Badge */}
                <div className="flex items-center gap-2 mt-3">
                    <span className="inline-block px-3 py-1 bg-ember/20 text-ember text-xs font-body uppercase tracking-wider">
                        {deptName}
                    </span>
                </div>

                {/* Registration ID */}
                <p className="font-mono text-xs text-dust mt-3 group-hover:text-cream-dim transition-colors">
                    {participant.id}
                </p>
            </div>

            {/* Hover Accent */}
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-gold/0 via-gold to-gold/0 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    );
}
