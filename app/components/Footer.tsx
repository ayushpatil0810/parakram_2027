"use client";

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative bg-coal-light overflow-hidden">
            {/* Background Year */}
            <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 pointer-events-none select-none">
                <span className="font-display text-[30vw] text-coal leading-none opacity-60">
                    26
                </span>
            </div>

            {/* Main Footer Content */}
            <div className="relative z-10 px-6 md:px-12 lg:px-20 py-16 md:py-24">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                    {/* Brand */}
                    <div className="md:col-span-5">
                        <h3 className="font-display text-4xl md:text-5xl text-cream">
                            PARAKRAM
                        </h3>
                        <p className="font-body text-cream-dim mt-4 max-w-sm">
                            The annual inter-department sports fest of Dr. D. Y. Patil Institute
                            of Technology, Pimpri. Where champions rise.
                        </p>

                        {/* Social Links */}
                        <div className="flex gap-4 mt-8">
                            <a
                                href="#"
                                className="w-10 h-10 flex items-center justify-center bg-coal text-cream-dim hover:text-ember hover:bg-coal-light transition-colors"
                                aria-label="Instagram"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                </svg>
                            </a>
                            <a
                                href="#"
                                className="w-10 h-10 flex items-center justify-center bg-coal text-cream-dim hover:text-ember hover:bg-coal-light transition-colors"
                                aria-label="Twitter"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            <a
                                href="#"
                                className="w-10 h-10 flex items-center justify-center bg-coal text-cream-dim hover:text-ember hover:bg-coal-light transition-colors"
                                aria-label="YouTube"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="md:col-span-3 md:col-start-7">
                        <h4 className="font-display text-lg text-cream mb-6">Quick Links</h4>
                        <ul className="space-y-3">
                            <li>
                                <a href="#about" className="font-body text-cream-dim hover:text-cream transition-colors">
                                    About Parakram
                                </a>
                            </li>
                            <li>
                                <a href="/sports" className="font-body text-cream-dim hover:text-cream transition-colors">
                                    Sports
                                </a>
                            </li>
                            <li>
                                <a href="#schedule" className="font-body text-cream-dim hover:text-cream transition-colors">
                                    Event Schedule
                                </a>
                            </li>
                            <li>
                                <a href="#" className="font-body text-cream-dim hover:text-cream transition-colors">
                                    Rules & Regulations
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="md:col-span-3">
                        <h4 className="font-display text-lg text-cream mb-6">Contact</h4>
                        <ul className="space-y-3">
                            <li className="font-body text-cream-dim">
                                parakram@ditpimpri.edu.in
                            </li>
                            <li className="font-body text-cream-dim">
                                +91 98765 43210
                            </li>
                            <li className="font-body text-cream-dim">
                                DIT Pimpri,<br />
                                Pune, Maharashtra
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-16 pt-8 border-t border-cream/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <p className="font-body text-sm text-cream-dim">
                        © {currentYear} Parakram | DIT Pimpri
                    </p>

                    <p className="font-body text-xs text-dust">
                        Dr. D. Y. Patil Institute of Technology, Pimpri
                    </p>
                </div>
            </div>

            {/* Decorative Element */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-ember via-gold to-turf" />
        </footer>
    );
}
