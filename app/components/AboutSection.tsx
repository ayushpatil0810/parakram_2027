"use client";

import { useEffect, useRef } from "react";

export default function AboutSection() {
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const animatedElements = entry.target.querySelectorAll(".animate-on-scroll");
                        animatedElements.forEach((el, index) => {
                            setTimeout(() => {
                                el.classList.add("animate-reveal-up");
                                el.classList.remove("opacity-0");
                            }, index * 150);
                        });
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

    return (
        <section
            ref={sectionRef}
            id="about"
            className="relative py-24 md:py-32 lg:py-40 bg-coal overflow-hidden"
        >
            {/* Background Pattern - Abstract sports shapes */}
            <div className="absolute top-0 right-0 w-1/3 h-full opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 400" className="w-full h-full">
                    {/* Abstract geometric shapes representing various sports */}
                    <circle cx="30" cy="80" r="20" fill="currentColor" className="text-cream" />
                    <rect x="60" y="150" width="30" height="30" fill="currentColor" className="text-cream" transform="rotate(45 75 165)" />
                    <polygon points="50,280 30,330 70,330" fill="currentColor" className="text-cream" />
                    <ellipse cx="45" cy="380" rx="25" ry="15" fill="currentColor" className="text-cream" />
                </svg>
            </div>

            <div className="relative z-10 px-6 md:px-12 lg:px-20">
                {/* Section Header - Off-center */}
                <div className="max-w-4xl">
                    <div className="animate-on-scroll opacity-0">
                        <span className="font-body text-sm text-ember uppercase tracking-widest">
                            The Story
                        </span>
                    </div>

                    <h2 className="heading-lg text-cream mt-4 animate-on-scroll opacity-0">
                        More Than A<br />
                        <span className="text-gold">Tournament</span>
                    </h2>
                </div>

                {/* Content Grid - Asymmetric */}
                <div className="mt-16 md:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
                    {/* Pull Quote - Takes up more space, creates tension */}
                    <div className="lg:col-span-5 lg:col-start-1">
                        <blockquote className="animate-on-scroll opacity-0">
                            <p className="font-display text-4xl md:text-5xl lg:text-6xl text-cream leading-tight">
                                "Every match played is a story.{" "}
                                <span className="text-ember">Every point scored</span> is a legacy."
                            </p>
                            <footer className="mt-6 font-body text-sm text-cream-dim">
                                — The Parakram Spirit
                            </footer>
                        </blockquote>
                    </div>

                    {/* Body Text - Ragged right, not perfectly justified */}
                    <div className="lg:col-span-5 lg:col-start-8 space-y-6">
                        <p className="animate-on-scroll opacity-0 font-body text-lg text-cream-dim leading-relaxed">
                            Since 2018, Parakram has been the flagship sports fest of
                            Dr. D. Y. Patil Institute of Technology, Pimpri—the battleground
                            where legends are born. Not just an event; it's a crucible of ambition,
                            sweat, and unrelenting spirit.
                        </p>

                        <p className="animate-on-scroll opacity-0 font-body text-lg text-cream-dim leading-relaxed">
                            Every year, athletes from across departments converge with one singular
                            goal: to lift the trophy that represents{" "}
                            <span className="text-cream font-medium">excellence, teamwork,
                                and the raw passion</span> of college sports.
                        </p>

                        <p className="animate-on-scroll opacity-0 font-body text-lg text-cream-dim leading-relaxed">
                            This isn't your weekend friendly. This is where futures are forged
                            and legends begin their journey.
                        </p>

                        {/* Stats inline */}
                        <div className="animate-on-scroll opacity-0 pt-8 flex flex-wrap gap-8">
                            <div>
                                <span className="font-display text-5xl text-ember">7</span>
                                <span className="block font-body text-sm text-cream-dim mt-1">
                                    Years Running
                                </span>
                            </div>
                            <div>
                                <span className="font-display text-5xl text-gold">50+</span>
                                <span className="block font-body text-sm text-cream-dim mt-1">
                                    Departments Participating
                                </span>
                            </div>
                            <div>
                                <span className="font-display text-5xl text-turf-light">1000+</span>
                                <span className="block font-body text-sm text-cream-dim mt-1">
                                    Players Competed
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Decorative Line */}
                <div className="mt-24 md:mt-32 section-divider animate-on-scroll opacity-0" />
            </div>
        </section>
    );
}
