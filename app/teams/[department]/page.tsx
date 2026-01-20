import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import {
    getDepartmentBySlug,
    getAllDepartmentSlugs,
    Department,
    Team,
    Player,
} from "@/app/data/departments";
import Navigation from "@/app/components/Navigation";
import Footer from "@/app/components/Footer";

interface PageProps {
    params: Promise<{ department: string }>;
}

export async function generateStaticParams() {
    return getAllDepartmentSlugs().map((slug) => ({
        department: slug,
    }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { department } = await params;
    const dept = getDepartmentBySlug(department);
    if (!dept) {
        return { title: "Department Not Found" };
    }
    return {
        title: `${dept.name} Teams | PARAKRAM 2026`,
        description: `${dept.teams[0].name} vs ${dept.teams[1].name} - The ultimate rivalry in ${dept.name}`,
    };
}

function PlayerCard({ player, teamColor, isLeft }: { player: Player; teamColor: string; isLeft: boolean }) {
    return (
        <div
            className={`relative p-4 transition-all duration-300 group ${player.isCaptain
                    ? "bg-coal scale-105 z-10"
                    : "bg-coal-light/30 hover:bg-coal-light/60"
                }`}
            style={{
                borderLeft: isLeft ? `3px solid ${player.isCaptain ? teamColor : 'transparent'}` : undefined,
                borderRight: !isLeft ? `3px solid ${player.isCaptain ? teamColor : 'transparent'}` : undefined,
            }}
        >
            {/* Captain Badge */}
            {player.isCaptain && (
                <div
                    className="absolute -top-2 -right-2 w-7 h-7 flex items-center justify-center text-xs font-display text-coal rotate-3"
                    style={{ backgroundColor: teamColor }}
                >
                    C
                </div>
            )}

            <p
                className={`font-display text-lg ${player.isCaptain ? "text-cream" : "text-cream-dim"
                    } group-hover:text-cream transition-colors`}
            >
                {player.name}
            </p>
            <p className="font-body text-xs text-dust mt-1 uppercase tracking-wider">
                {player.role}
            </p>
        </div>
    );
}

function TeamSection({ team, isLeft, deptShortName }: { team: Team; isLeft: boolean; deptShortName: string }) {
    const captain = team.players.find((p) => p.isCaptain);
    const otherPlayers = team.players.filter((p) => !p.isCaptain);

    return (
        <div
            className={`relative ${isLeft ? "lg:pr-12" : "lg:pl-12"}`}
        >
            {/* Team Background Watermark */}
            <div
                className={`absolute top-0 ${isLeft ? "-left-8" : "-right-8"} pointer-events-none select-none opacity-[0.03]`}
            >
                <span
                    className="font-display text-[20vw] lg:text-[15vw] leading-none"
                    style={{ color: team.color }}
                >
                    {team.shortName}
                </span>
            </div>

            {/* Team Card */}
            <div
                className={`relative bg-coal-light/20 backdrop-blur-sm transition-all duration-500`}
                style={{
                    borderLeft: isLeft ? `5px solid ${team.color}` : undefined,
                    borderRight: !isLeft ? `5px solid ${team.color}` : undefined,
                }}
            >
                {/* Team Header */}
                <div className={`p-6 md:p-8 ${isLeft ? "text-left" : "text-right"}`}>
                    <span
                        className="font-display text-6xl md:text-7xl lg:text-8xl leading-none opacity-30"
                        style={{ color: team.color }}
                    >
                        {team.shortName}
                    </span>
                    <h3 className="font-display text-3xl md:text-4xl text-cream mt-2">
                        {team.name}
                    </h3>
                    <div className={`flex items-center gap-2 mt-4 ${isLeft ? "justify-start" : "justify-end"}`}>
                        <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: team.color }}
                        />
                        <span className="font-body text-sm text-cream-dim">
                            Captain: <span className="text-cream font-medium">{captain?.name}</span>
                        </span>
                    </div>
                </div>

                {/* Players Grid */}
                <div className="border-t border-cream/5 p-6 md:p-8">
                    <h4 className={`font-body text-xs text-dust uppercase tracking-widest mb-4 ${isLeft ? "text-left" : "text-right"}`}>
                        Squad
                    </h4>

                    {/* Captain First */}
                    {captain && (
                        <div className="mb-4">
                            <PlayerCard player={captain} teamColor={team.color} isLeft={isLeft} />
                        </div>
                    )}

                    {/* Other Players in Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        {otherPlayers.map((player) => (
                            <PlayerCard
                                key={player.name}
                                player={player}
                                teamColor={team.color}
                                isLeft={isLeft}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default async function DepartmentTeamsPage({ params }: PageProps) {
    const { department } = await params;
    const dept = getDepartmentBySlug(department);

    if (!dept) {
        notFound();
    }

    const [teamA, teamB] = dept.teams;

    return (
        <>
            <Navigation />
            <main className="min-h-screen bg-coal">
                {/* Hero Header */}
                <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden">
                    {/* Background Elements */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] opacity-[0.02]">
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="font-display text-[30vw] text-cream leading-none">
                                    {dept.shortName}
                                </span>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-ember/5 to-transparent" />
                        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-gradient-to-tr from-gold/5 to-transparent" />
                    </div>

                    <div className="relative z-10 px-6 md:px-12 lg:px-20">
                        {/* Breadcrumb */}
                        <Link
                            href="/#teams"
                            className="inline-flex items-center font-body text-sm text-dust hover:text-cream transition-colors group mb-8"
                        >
                            <svg
                                className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            All Departments
                        </Link>

                        {/* Department Title */}
                        <div className="animate-reveal-up">
                            <span className="font-body text-sm text-ember uppercase tracking-widest">
                                Department Rivalry
                            </span>
                            <h1 className="heading-xl text-cream mt-4 mb-2">
                                {dept.name}
                            </h1>
                            <p className="font-body text-cream-dim text-lg max-w-xl">
                                Two teams. One battlefield. The pride of {dept.shortName} is on the line.
                            </p>
                        </div>

                        {/* VS Badge */}
                        <div className="flex items-center gap-4 mt-12">
                            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cream/20 to-cream/10" />
                            <div className="relative">
                                <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center bg-ember rotate-45 animate-pulse-subtle">
                                    <span className="font-display text-lg md:text-xl text-cream -rotate-45">
                                        VS
                                    </span>
                                </div>
                            </div>
                            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-cream/20 to-cream/10" />
                        </div>

                        {/* Team Names Preview */}
                        <div className="flex items-center justify-between mt-8">
                            <div className="text-left">
                                <span
                                    className="font-display text-2xl md:text-3xl"
                                    style={{ color: teamA.color }}
                                >
                                    {teamA.name}
                                </span>
                            </div>
                            <div className="text-right">
                                <span
                                    className="font-display text-2xl md:text-3xl"
                                    style={{ color: teamB.color }}
                                >
                                    {teamB.name}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Teams Section */}
                <section className="relative py-12 md:py-20">
                    <div className="px-6 md:px-12 lg:px-20">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-0">
                            {/* Team A - Left Side */}
                            <div className="animate-reveal-left delay-200">
                                <TeamSection team={teamA} isLeft={true} deptShortName={dept.shortName} />
                            </div>

                            {/* Team B - Right Side */}
                            <div className="animate-reveal-right delay-400">
                                <TeamSection team={teamB} isLeft={false} deptShortName={dept.shortName} />
                            </div>
                        </div>

                        {/* VS Badge for mobile */}
                        <div className="lg:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                            <div className="w-12 h-12 flex items-center justify-center bg-ember rotate-45">
                                <span className="font-display text-sm text-cream -rotate-45">
                                    VS
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Match Info Banner */}
                <section className="py-16 md:py-24 bg-coal-light/30">
                    <div className="px-6 md:px-12 lg:px-20 text-center">
                        <p className="font-body text-cream-dim mb-4">
                            The showdown awaits
                        </p>
                        <h3 className="font-display text-3xl md:text-4xl text-cream mb-8">
                            Who Will <span className="text-gold">Prevail</span>?
                        </h3>
                        <Link
                            href="/#schedule"
                            className="inline-flex items-center px-8 py-4 bg-ember hover:bg-ember-glow text-cream font-display text-lg tracking-wider transition-all duration-300 group"
                        >
                            View Schedule
                            <svg
                                className="ml-3 w-5 h-5 transition-transform group-hover:translate-x-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </Link>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
