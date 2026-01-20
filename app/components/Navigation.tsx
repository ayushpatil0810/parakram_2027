"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

export default function Navigation() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close menu on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMobileMenuOpen(false);
        };
        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, []);

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileMenuOpen]);

    const toggleMenu = useCallback(() => {
        setMobileMenuOpen((prev) => !prev);
    }, []);

    const closeMenu = useCallback(() => {
        setMobileMenuOpen(false);
    }, []);

    const navLinks = [
        { label: "About", href: "/#about" },
        { label: "Sports", href: "/sports" },
        { label: "Schedule", href: "/#schedule" },
    ];

    return (
        <>
            <nav
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled || mobileMenuOpen
                    ? "bg-coal/95 backdrop-blur-sm py-4"
                    : "bg-transparent py-6"
                    }`}
            >
                <div className="flex items-center justify-between px-6 md:px-12 lg:px-20">
                    {/* Logo */}
                    <a
                        href="/"
                        className="font-display text-2xl md:text-3xl text-cream tracking-wider hover:text-ember transition-colors z-50"
                        onClick={closeMenu}
                    >
                        PARAKRAM
                    </a>

                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex items-center gap-8 lg:gap-12">
                        {navLinks.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                className="font-body text-sm text-cream-dim hover:text-cream transition-colors relative group"
                            >
                                {link.label}
                                <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-ember transition-all duration-300 group-hover:w-full" />
                            </a>
                        ))}

                        <Link
                            href="/register"
                            className="font-display text-sm px-6 py-3 bg-ember text-cream hover:bg-ember-glow transition-colors tracking-wider"
                        >
                            REGISTER NOW
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden text-cream p-2 z-50 relative"
                        aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={mobileMenuOpen}
                        onClick={toggleMenu}
                    >
                        {/* Animated hamburger → X */}
                        <div className="w-6 h-5 relative flex flex-col justify-between">
                            <span
                                className={`block h-0.5 bg-current transition-all duration-300 origin-center ${mobileMenuOpen
                                    ? "rotate-45 translate-y-[9px]"
                                    : "rotate-0 translate-y-0"
                                    }`}
                            />
                            <span
                                className={`block h-0.5 bg-current transition-all duration-300 ${mobileMenuOpen ? "opacity-0 scale-0" : "opacity-100 scale-100"
                                    }`}
                            />
                            <span
                                className={`block h-0.5 bg-current transition-all duration-300 origin-center ${mobileMenuOpen
                                    ? "-rotate-45 -translate-y-[9px]"
                                    : "rotate-0 translate-y-0"
                                    }`}
                            />
                        </div>
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            <div
                className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${mobileMenuOpen
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none"
                    }`}
            >
                {/* Backdrop - Click to close */}
                <div
                    className="absolute inset-0 bg-coal/80 backdrop-blur-sm"
                    onClick={closeMenu}
                    aria-hidden="true"
                />

                {/* Menu Content - Slides down from top */}
                <div
                    className={`absolute top-0 left-0 right-0 bg-coal border-b border-cream/10 transition-all duration-300 ${mobileMenuOpen
                        ? "translate-y-0 opacity-100"
                        : "-translate-y-full opacity-0"
                        }`}
                    style={{ paddingTop: "80px" }} // Account for navbar height
                >
                    <div className="px-6 py-8">
                        {/* Nav Links */}
                        <nav className="space-y-1">
                            {navLinks.map((link, index) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    className="block font-display text-3xl text-cream hover:text-ember transition-colors py-3 border-b border-cream/5"
                                    onClick={closeMenu}
                                    style={{
                                        transitionDelay: mobileMenuOpen ? `${index * 50}ms` : "0ms",
                                    }}
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>

                        {/* CTA Button */}
                        <div className="mt-8">
                            <Link
                                href="/register"
                                className="inline-flex items-center justify-center w-full font-display text-base px-8 py-4 bg-ember text-cream hover:bg-ember-glow transition-colors tracking-wider"
                                onClick={closeMenu}
                            >
                                REGISTER NOW
                                <svg
                                    className="ml-2 w-5 h-5"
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
                            </Link>
                        </div>

                        {/* Footer info */}
                        <div className="mt-8 pt-6 border-t border-cream/10">
                            <p className="font-body text-sm text-dust">
                                January 2026 • Victory Awaits
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
