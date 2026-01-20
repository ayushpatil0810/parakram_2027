import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { sports, getSportBySlug } from "@/app/data/sports";
import { getParticipantsBySport, getTeamsBySport } from "@/app/data/participants";
import Navigation from "@/app/components/Navigation";
import Footer from "@/app/components/Footer";
import ParticipantCard from "@/app/components/ParticipantCard";
import SportTeamCard from "@/app/components/SportTeamCard";

interface PageProps {
    params: Promise<{ sport: string }>;
}

// Generate accent colors for teams
const teamColors = [
    "#E85D04", // Ember
    "#FFB627", // Gold
    "#00B4D8", // Cyan
    "#8B5CF6", // Purple
    "#10B981", // Emerald
    "#F43F5E", // Rose
];

export async function generateStaticParams() {
    return sports.map((sport) => ({
        sport: sport.slug,
    }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { sport } = await params;
    const sportData = getSportBySlug(sport);
    if (!sportData) {
        return { title: "Sport Not Found" };
    }
    return {
        title: `${sportData.name} | PARAKRAM 2026`,
        description: `Registered participants and teams for ${sportData.name} at Parakram 2026`,
    };
}

export default async function SportPage({ params }: PageProps) {
    const { sport } = await params;
    const sportData = getSportBySlug(sport);

    if (!sportData) {
        notFound();
    }

    const participants = getParticipantsBySport(sport);
    const teams = getTeamsBySport(sport);

    return (
        <>
            <Navigation />
            <main className="min-h-screen bg-coal">
                {/* Hero Header */}
                <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden">
                    {/* Background Elements */}
                    <div className="absolute inset-0 pointer-events-none">
                        {/* Sport Icon Watermark */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03]">
                            <span className="text-[40vw] leading-none">{sportData.icon}</span>
                        </div>
                        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-ember/5 to-transparent" />
                        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-gradient-to-tr from-gold/5 to-transparent" />
                    </div>

                    <div className="relative z-10 px-6 md:px-12 lg:px-20">
                        {/* Breadcrumb */}
                        <Link
                            href="/#schedule"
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
                            All Sports
                        </Link>

                        {/* Sport Title */}
                        <div className="animate-reveal-up">
                            <div className="flex items-center gap-4 mb-4">
                                <span className="text-6xl">{sportData.icon}</span>
                                {sportData.isTeamSport ? (
                                    <span className="px-3 py-1 bg-ember/20 text-ember text-xs font-body uppercase tracking-wider">
                                        Team Sport
                                    </span>
                                ) : (
                                    <span className="px-3 py-1 bg-gold/20 text-gold text-xs font-body uppercase tracking-wider">
                                        Individual
                                    </span>
                                )}
                            </div>
                            <h1 className="heading-xl text-cream mb-2">
                                {sportData.name}
                            </h1>
                            <p className="font-body text-cream-dim text-lg max-w-xl">
                                {sportData.isTeamSport
                                    ? `${teams.length} team${teams.length !== 1 ? "s" : ""} registered • ${participants.length} players`
                                    : `${participants.length} participant${participants.length !== 1 ? "s" : ""} ready to compete`
                                }
                            </p>
                        </div>
                    </div>
                </section>

                {/* Content Section */}
                {sportData.isTeamSport ? (
                    /* Team Sport View */
                    <section className="relative py-12 md:py-20">
                        <div className="px-6 md:px-12 lg:px-20">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-0.5 bg-ember" />
                                <h2 className="font-display text-2xl text-cream">
                                    Registered Teams
                                </h2>
                            </div>

                            {teams.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {teams.map((team, index) => (
                                        <SportTeamCard
                                            key={team.id}
                                            team={team}
                                            accentColor={teamColors[index % teamColors.length]}
                                            index={index}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="py-16 text-center">
                                    <span className="text-6xl opacity-30">{sportData.icon}</span>
                                    <p className="font-body text-cream-dim mt-4">
                                        No teams registered yet
                                    </p>
                                    <Link
                                        href="/register"
                                        className="inline-flex items-center mt-6 px-6 py-3 bg-ember hover:bg-ember-glow text-cream font-display tracking-wider transition-all duration-300"
                                    >
                                        Register Your Team
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>
                ) : (
                    /* Individual Sport View */
                    <section className="relative py-12 md:py-20">
                        <div className="px-6 md:px-12 lg:px-20">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-0.5 bg-gold" />
                                <h2 className="font-display text-2xl text-cream">
                                    Registered Participants
                                </h2>
                            </div>

                            {participants.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {participants.map((participant, index) => (
                                        <ParticipantCard
                                            key={participant.id}
                                            participant={participant}
                                            index={index}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="py-16 text-center">
                                    <span className="text-6xl opacity-30">{sportData.icon}</span>
                                    <p className="font-body text-cream-dim mt-4">
                                        No participants registered yet
                                    </p>
                                    <Link
                                        href="/register"
                                        className="inline-flex items-center mt-6 px-6 py-3 bg-ember hover:bg-ember-glow text-cream font-display tracking-wider transition-all duration-300"
                                    >
                                        Register Now
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Sports Grid Navigation */}
                <section className="py-16 md:py-24 bg-coal-light/30">
                    <div className="px-6 md:px-12 lg:px-20">
                        <h3 className="font-display text-2xl text-cream mb-8 text-center">
                            Explore Other Sports
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                            {sports
                                .filter(s => s.slug !== sport)
                                .map((s) => (
                                    <Link
                                        key={s.slug}
                                        href={`/sports/${s.slug}`}
                                        className={`group relative p-4 text-center transition-all duration-300 hover:bg-coal-light/50 ${s.isTeamSport ? "border-b-2 border-ember/20 hover:border-ember" : "border-b-2 border-gold/20 hover:border-gold"
                                            }`}
                                    >
                                        <span className="text-3xl block mb-2 group-hover:scale-110 transition-transform">
                                            {s.icon}
                                        </span>
                                        <span className="font-body text-xs text-cream-dim group-hover:text-cream transition-colors">
                                            {s.name}
                                        </span>
                                    </Link>
                                ))}
                        </div>
                    </div>
                </section>

                {/* CTA Banner */}
                <section className="py-16 md:py-24">
                    <div className="px-6 md:px-12 lg:px-20 text-center">
                        <p className="font-body text-cream-dim mb-4">
                            Ready to compete?
                        </p>
                        <h3 className="font-display text-3xl md:text-4xl text-cream mb-8">
                            Join <span className="text-gold">PARAKRAM 2026</span>
                        </h3>
                        <Link
                            href="/register"
                            className="inline-flex items-center px-8 py-4 bg-ember hover:bg-ember-glow text-cream font-display text-lg tracking-wider transition-all duration-300 group"
                        >
                            Register Now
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
