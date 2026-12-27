"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    getCurrentAdmin,
    logoutAdmin,
    getAllParticipants,
    searchParticipants,
    getAllTeams,
    getAllOrders,
} from "@/app/services";
import type { ParticipantDocument, TeamDocument, JerseyOrderDocument } from "@/lib/types";

type Tab = "participants" | "teams" | "orders";

export default function AdminDashboard() {
    const router = useRouter();
    const [adminName, setAdminName] = useState("");
    const [activeTab, setActiveTab] = useState<Tab>("participants");
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    // Data states
    const [participants, setParticipants] = useState<ParticipantDocument[]>([]);
    const [teams, setTeams] = useState<TeamDocument[]>([]);
    const [orders, setOrders] = useState<JerseyOrderDocument[]>([]);

    // Check authentication
    useEffect(() => {
        async function checkAuth() {
            const user = await getCurrentAdmin();
            if (!user) {
                router.push("/admin");
                return;
            }
            setAdminName(user.name || "Admin");
        }
        checkAuth();
    }, [router]);

    // Load data based on active tab
    useEffect(() => {
        if (!adminName) return;
        let cancelled = false;

        async function loadData() {
            try {
                if (activeTab === "participants") {
                    const results = searchQuery
                        ? await searchParticipants(searchQuery)
                        : await getAllParticipants();
                    if (!cancelled) setParticipants(results);
                } else if (activeTab === "teams") {
                    const results = await getAllTeams();
                    if (!cancelled) setTeams(results);
                } else {
                    const results = await getAllOrders();
                    if (!cancelled) setOrders(results);
                }
            } catch (error) {
                console.error("Failed to load data:", error);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        }

        loadData();
        return () => { cancelled = true; };
    }, [activeTab, adminName, searchQuery]);

    const handleSearch = async () => {
        if (activeTab === "participants") {
            setIsLoading(true);
            const results = await searchParticipants(searchQuery);
            setParticipants(results);
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        await logoutAdmin();
        router.push("/admin");
    };

    if (isLoading && !adminName) {
        return (
            <main className="min-h-screen bg-coal flex items-center justify-center">
                <div className="font-body text-cream">Loading...</div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-coal">
            {/* Header */}
            <header className="bg-coal-light border-b border-cream/10 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="font-display text-xl text-cream tracking-wider">
                            PARAKRAM
                        </Link>
                        <span className="font-body text-xs text-ember px-2 py-1 bg-ember/10 rounded">
                            ADMIN
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="font-body text-sm text-cream-dim hidden sm:block">
                            {adminName}
                        </span>
                        <button
                            onClick={handleLogout}
                            className="font-body text-sm text-dust hover:text-cream transition-colors"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-coal-light p-6">
                        <p className="font-body text-sm text-dust">Participants</p>
                        <p className="font-display text-3xl text-ember mt-2">
                            {participants.length}
                        </p>
                    </div>
                    <div className="bg-coal-light p-6">
                        <p className="font-body text-sm text-dust">Teams</p>
                        <p className="font-display text-3xl text-gold mt-2">
                            {teams.length}
                        </p>
                    </div>
                    <div className="bg-coal-light p-6">
                        <p className="font-body text-sm text-dust">Jersey Orders</p>
                        <p className="font-display text-3xl text-turf-light mt-2">
                            {orders.length}
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6 border-b border-cream/10">
                    {(["participants", "teams", "orders"] as Tab[]).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => {
                                if (tab !== activeTab) setIsLoading(true);
                                setActiveTab(tab);
                            }}
                            className={`font-body text-sm py-3 px-4 border-b-2 transition-colors ${activeTab === tab
                                    ? "border-ember text-cream"
                                    : "border-transparent text-dust hover:text-cream"
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Search (for participants) */}
                {activeTab === "participants" && (
                    <div className="flex gap-4 mb-6">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setIsLoading(true);
                                setSearchQuery(e.target.value);
                            }}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                            placeholder="Search by ID (PKM26-XXXXX) or name..."
                            className="flex-1 bg-coal-light border border-cream/20 text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors"
                        />
                        <button
                            onClick={handleSearch}
                            className="font-display text-sm px-6 py-3 bg-ember text-cream hover:bg-ember-glow transition-colors"
                        >
                            SEARCH
                        </button>
                    </div>
                )}

                {/* Content */}
                {isLoading ? (
                    <div className="py-12 text-center">
                        <p className="font-body text-dust">Loading...</p>
                    </div>
                ) : (
                    <>
                        {/* Participants Table */}
                        {activeTab === "participants" && (
                            <div className="bg-coal-light overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-cream/10">
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                ID
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Name
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Email
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Sport
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Role
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Dept
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {participants.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-8 text-center font-body text-dust">
                                                    No participants found
                                                </td>
                                            </tr>
                                        ) : (
                                            participants.map((p) => (
                                                <tr key={p.$id} className="border-b border-cream/5 hover:bg-coal/50">
                                                    <td className="px-4 py-3 font-body text-sm text-ember">
                                                        {p.participantId}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream">
                                                        {p.fullName}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream-dim">
                                                        {p.email}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream-dim capitalize">
                                                        {p.sport}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm">
                                                        <span className={`px-2 py-1 text-xs ${p.role === "captain"
                                                                ? "bg-gold/20 text-gold"
                                                                : "bg-cream/10 text-cream-dim"
                                                            }`}>
                                                            {p.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream-dim">
                                                        {p.department}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Teams Table */}
                        {activeTab === "teams" && (
                            <div className="bg-coal-light overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-cream/10">
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Team ID
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Name
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Sport
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Department
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Captain ID
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {teams.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-8 text-center font-body text-dust">
                                                    No teams found
                                                </td>
                                            </tr>
                                        ) : (
                                            teams.map((t) => (
                                                <tr key={t.$id} className="border-b border-cream/5 hover:bg-coal/50">
                                                    <td className="px-4 py-3 font-body text-sm text-gold">
                                                        {t.teamId}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream">
                                                        {t.teamName}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream-dim capitalize">
                                                        {t.sport}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream-dim">
                                                        {t.department}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-ember">
                                                        {t.captainId}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Orders Table */}
                        {activeTab === "orders" && (
                            <div className="bg-coal-light overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-cream/10">
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Order ID
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Participant
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Jersey
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Size
                                            </th>
                                            <th className="text-left font-body text-xs text-dust uppercase px-4 py-3">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-8 text-center font-body text-dust">
                                                    No orders found
                                                </td>
                                            </tr>
                                        ) : (
                                            orders.map((o) => (
                                                <tr key={o.$id} className="border-b border-cream/5 hover:bg-coal/50">
                                                    <td className="px-4 py-3 font-body text-sm text-turf-light">
                                                        {o.orderId}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm">
                                                        <div className="text-cream">{o.fullName}</div>
                                                        <div className="text-xs text-ember">{o.participantId}</div>
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm">
                                                        <div className="text-cream">{o.jerseyName}</div>
                                                        <div className="text-xs text-dust">#{o.jerseyNumber}</div>
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm text-cream">
                                                        {o.size}
                                                    </td>
                                                    <td className="px-4 py-3 font-body text-sm">
                                                        <span className={`px-2 py-1 text-xs ${o.status === "verified"
                                                                ? "bg-turf/20 text-turf-light"
                                                                : o.status === "pending"
                                                                    ? "bg-gold/20 text-gold"
                                                                    : "bg-cream/10 text-cream-dim"
                                                            }`}>
                                                            {o.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}
