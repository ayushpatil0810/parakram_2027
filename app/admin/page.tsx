"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAdmin } from "@/app/services";

export default function AdminLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const { user, error: loginError } = await loginAdmin(email, password);

        if (loginError) {
            setError(loginError.message);
            setIsLoading(false);
            return;
        }

        if (user) {
            router.push("/admin/dashboard");
        }

        setIsLoading(false);
    };

    return (
        <main className="min-h-screen bg-coal flex items-center justify-center px-6">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <h1 className="font-display text-3xl text-cream tracking-wider">
                        PARAKRAM
                    </h1>
                    <p className="font-body text-sm text-dust mt-2">
                        Admin Portal
                    </p>
                </div>

                {/* Login Form */}
                <div className="bg-coal-light p-8">
                    <h2 className="font-display text-xl text-cream mb-6">
                        Sign In
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="bg-ember/10 border border-ember px-4 py-3">
                                <p className="font-body text-sm text-ember">
                                    {error}
                                </p>
                            </div>
                        )}

                        <div>
                            <label className="block font-body text-sm text-cream mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@ditpimpri.edu.in"
                                required
                                className="w-full bg-coal border border-cream/20 text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block font-body text-sm text-cream mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full bg-coal border border-cream/20 text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full font-display text-sm px-6 py-4 bg-ember text-cream hover:bg-ember-glow transition-colors tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? "SIGNING IN..." : "SIGN IN"}
                        </button>
                    </form>
                </div>

                <p className="font-body text-xs text-dust text-center mt-6">
                    Access restricted to Parakram organizers only.
                </p>
            </div>
        </main>
    );
}
