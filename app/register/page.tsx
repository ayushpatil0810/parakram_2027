"use client";

import { useState } from "react";
import Link from "next/link";
import { sports, Sport } from "@/app/data/sports";
import { departments } from "@/app/data/departments";
import Navigation from "@/app/components/Navigation";
import Footer from "@/app/components/Footer";
import { registerParticipant, createTeam, updateParticipantTeam } from "@/app/services";

type Gender = "male" | "female" | "other";
type Role = "player" | "captain";

type YearOfStudy = "2nd" | "3rd" | "4th";

interface FormData {
    fullName: string;
    email: string;
    phone: string;
    gender: Gender | "";
    department: string;
    yearOfStudy: YearOfStudy | "";
    sport: string;
    role: Role | "";
}

interface TeamPlayer {
    id: string;
    name: string;
    gender: Gender | "";
    role: string; // Sport-specific role like "Batsman", "Goalkeeper", etc.
}

interface TeamFormData {
    teamName: string;
    department: string;
    players: TeamPlayer[];
}

interface RegistrationResult {
    participantId: string;
    teamId?: string;
    teamName?: string;
    playerCount?: number;
}

// Generate unique ID for player entries
const generatePlayerId = () => `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export default function RegisterPage() {
    const [formData, setFormData] = useState<FormData>({
        fullName: "",
        email: "",
        phone: "",
        gender: "",
        department: "",
        yearOfStudy: "",
        sport: "",
        role: "",
    });

    const [teamFormData, setTeamFormData] = useState<TeamFormData>({
        teamName: "",
        department: "",
        players: [],
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [step, setStep] = useState<"form" | "team" | "success">("form");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState<RegistrationResult | null>(null);

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = "Full name is required";
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Please enter a valid email";
        }

        if (!formData.phone.trim()) {
            newErrors.phone = "Phone number is required";
        } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\s/g, ""))) {
            newErrors.phone = "Please enter a valid 10-digit phone number";
        }

        if (!formData.gender) {
            newErrors.gender = "Please select your gender";
        }

        if (!formData.department) {
            newErrors.department = "Please select your department";
        }

        // Year of study is required unless First Year department
        if (formData.department !== "fy" && !formData.yearOfStudy) {
            newErrors.yearOfStudy = "Please select your year of study";
        }

        if (!formData.sport) {
            newErrors.sport = "Please select a sport";
        }

        if (!formData.role) {
            newErrors.role = "Please select your role";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateTeamForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!teamFormData.teamName.trim()) {
            newErrors.teamName = "Team name is required";
        }

        if (!teamFormData.department) {
            newErrors.department = "Please select your department";
        }

        // Validate players
        const requiredPlayers = selectedSport ? selectedSport.teamSize - 1 : 0; // -1 because captain is already registered
        if (teamFormData.players.length < requiredPlayers) {
            newErrors.players = `You need ${requiredPlayers} more player(s) to complete your team`;
        }

        // Validate each player has required fields
        teamFormData.players.forEach((player, index) => {
            if (!player.name.trim()) {
                newErrors[`player_${index}_name`] = "Player name required";
            }
            if (!player.gender) {
                newErrors[`player_${index}_gender`] = "Select gender";
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);

        try {
            // Register participant using service
            const participantId = await registerParticipant({
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                gender: formData.gender as "male" | "female" | "other",
                department: formData.department,
                yearOfStudy: formData.yearOfStudy as "2nd" | "3rd" | "4th" | "",
                sport: formData.sport,
                role: formData.role as "player" | "captain",
            });

            if (formData.role === "captain") {
                setResult({ participantId });
                setStep("team");
            } else {
                setResult({ participantId });
                setStep("success");
            }
        } catch (error) {
            console.error("Registration failed:", error);
            setErrors({ fullName: "Registration failed. Please try again." });
        }

        setIsSubmitting(false);
    };

    const handleTeamSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateTeamForm()) return;

        setIsSubmitting(true);

        try {
            // Create team using service
            const teamId = await createTeam({
                teamName: teamFormData.teamName,
                department: teamFormData.department,
                sport: formData.sport,
                captainId: result?.participantId || "",
                players: teamFormData.players.map(p => ({
                    id: p.id,
                    name: p.name,
                    gender: p.gender as "male" | "female" | "other" | "",
                    role: p.role,
                })),
            });

            // Link team to captain's participant record
            if (result?.participantId) {
                await updateParticipantTeam(result.participantId, teamId);
            }

            setResult((prev) => ({
                ...prev!,
                teamId,
                teamName: teamFormData.teamName,
                playerCount: teamFormData.players.length + 1,
            }));
            setStep("success");
        } catch (error) {
            console.error("Team creation failed:", error);
            setErrors({ teamName: "Team creation failed. Please try again." });
        }

        setIsSubmitting(false);
    };

    const handleInputChange = (field: keyof FormData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            const newErrors = { ...errors };
            delete newErrors[field];
            setErrors(newErrors);
        }
    };

    const handleTeamInputChange = (field: "teamName" | "department", value: string) => {
        setTeamFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            const newErrors = { ...errors };
            delete newErrors[field];
            setErrors(newErrors);
        }
    };

    // Player roster management
    const addPlayer = () => {
        const newPlayer: TeamPlayer = {
            id: generatePlayerId(),
            name: "",
            gender: "",
            role: "",
        };
        setTeamFormData((prev) => ({
            ...prev,
            players: [...prev.players, newPlayer],
        }));
    };

    const removePlayer = (playerId: string) => {
        setTeamFormData((prev) => ({
            ...prev,
            players: prev.players.filter((p) => p.id !== playerId),
        }));
    };

    const updatePlayer = (playerId: string, field: keyof TeamPlayer, value: string) => {
        setTeamFormData((prev) => ({
            ...prev,
            players: prev.players.map((p) =>
                p.id === playerId ? { ...p, [field]: value } : p
            ),
        }));
    };

    const selectedSport = sports.find((s) => s.slug === formData.sport);
    const availableRoles = selectedSport?.roles || [];
    const requiredPlayerCount = selectedSport ? selectedSport.teamSize - 1 : 0;

    return (
        <>
            <Navigation />
            <main className="min-h-screen bg-coal pt-24 pb-16">
                {/* Background */}
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-1/4 -right-20 w-96 h-96 bg-ember/5 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
                </div>

                <div className="relative z-10 px-6 md:px-12 lg:px-20 max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-12">
                        <Link
                            href="/"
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
                            Back to Home
                        </Link>

                        <h1 className="heading-lg text-cream">
                            {step === "success" ? (
                                <>Registration <span className="text-gold">Complete</span></>
                            ) : step === "team" ? (
                                <>Create Your <span className="text-ember">Team</span></>
                            ) : (
                                <>Join <span className="text-ember">Parakram</span></>
                            )}
                        </h1>
                        <p className="font-body text-cream-dim mt-4">
                            {step === "success"
                                ? "You're all set. Save your ID for future reference."
                                : step === "team"
                                    ? "As a captain, you need to register your team."
                                    : "Register as a participant to compete in Parakram 2026."
                            }
                        </p>
                    </div>

                    {/* Success State */}
                    {step === "success" && result && (
                        <div className="space-y-6">
                            {/* Participant ID Card */}
                            <div className="bg-coal-light border-l-4 border-gold p-6 md:p-8">
                                <p className="font-body text-xs text-dust uppercase tracking-widest mb-2">
                                    Your Participant ID
                                </p>
                                <p className="font-display text-4xl md:text-5xl text-gold">
                                    {result.participantId}
                                </p>
                                <p className="font-body text-sm text-cream-dim mt-4">
                                    Keep this ID safe. You'll need it for team assignments, jersey purchase, and event check-in.
                                </p>
                            </div>

                            {/* Team ID Card (if captain) */}
                            {result.teamId && (
                                <div className="bg-coal-light border-l-4 border-ember p-6 md:p-8">
                                    <p className="font-body text-xs text-dust uppercase tracking-widest mb-2">
                                        Team: {result.teamName}
                                    </p>
                                    <p className="font-display text-4xl md:text-5xl text-ember">
                                        {result.teamId}
                                    </p>
                                    <p className="font-body text-sm text-cream-dim mt-4">
                                        Share this Team ID with your squad members so they can join.
                                    </p>
                                </div>
                            )}

                            {/* Next Steps */}
                            <div className="mt-8 pt-8 border-t border-cream/10">
                                <h3 className="font-display text-xl text-cream mb-4">Next Steps</h3>
                                <ul className="space-y-3 font-body text-cream-dim">
                                    <li className="flex items-start gap-3">
                                        <span className="text-ember">01</span>
                                        <span>Check your email for confirmation</span>
                                    </li>
                                    {result.teamId ? (
                                        <li className="flex items-start gap-3">
                                            <span className="text-ember">02</span>
                                            <span>Share your Team ID with squad members</span>
                                        </li>
                                    ) : (
                                        <li className="flex items-start gap-3">
                                            <span className="text-ember">02</span>
                                            <span>Wait for your captain to add you to a team</span>
                                        </li>
                                    )}
                                    <li className="flex items-start gap-3">
                                        <span className="text-ember">03</span>
                                        <span>Stay tuned for event updates</span>
                                    </li>
                                </ul>
                            </div>

                            <Link
                                href="/"
                                className="inline-flex items-center px-8 py-4 bg-ember hover:bg-ember-glow text-cream font-display tracking-wider transition-all duration-300 mt-8"
                            >
                                Back to Home
                            </Link>
                        </div>
                    )}

                    {/* Team Registration Form (Captain only) */}
                    {step === "team" && result && (
                        <form onSubmit={handleTeamSubmit} className="space-y-8">
                            {/* Captain's Responsibility Banner */}
                            <div className="bg-gold/5 border-l-4 border-gold p-4">
                                <p className="font-display text-sm text-gold uppercase tracking-wider">Captain's Responsibility</p>
                                <p className="font-body text-sm text-cream-dim mt-1">
                                    As captain, you are responsible for your team's roster. Build your squad with care.
                                </p>
                            </div>

                            {/* Participant ID Reference */}
                            <div className="bg-coal-light/50 border border-cream/10 p-4">
                                <p className="font-body text-xs text-dust uppercase tracking-widest">
                                    Your Participant ID
                                </p>
                                <p className="font-display text-2xl text-gold mt-1">
                                    {result.participantId}
                                </p>
                            </div>

                            {/* Team Details Section */}
                            <div className="space-y-6">
                                <h3 className="font-display text-xl text-cream border-b border-cream/10 pb-2">
                                    Team Details
                                </h3>

                                {/* Team Name */}
                                <div>
                                    <label className="block font-body text-sm text-cream mb-2">
                                        Team Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={teamFormData.teamName}
                                        onChange={(e) => handleTeamInputChange("teamName", e.target.value)}
                                        className={`w-full bg-coal-light border ${errors.teamName ? "border-ember" : "border-cream/20"
                                            } text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors`}
                                        placeholder="Enter your team name"
                                    />
                                    {errors.teamName && (
                                        <p className="font-body text-xs text-ember mt-2">{errors.teamName}</p>
                                    )}
                                </div>

                                {/* Department */}
                                <div>
                                    <label className="block font-body text-sm text-cream mb-2">
                                        Department *
                                    </label>
                                    <select
                                        value={teamFormData.department}
                                        onChange={(e) => handleTeamInputChange("department", e.target.value)}
                                        className={`w-full bg-coal-light border ${errors.department ? "border-ember" : "border-cream/20"
                                            } text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors appearance-none cursor-pointer`}
                                    >
                                        <option value="">Select department</option>
                                        {departments.map((dept) => (
                                            <option key={dept.slug} value={dept.slug}>
                                                {dept.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.department && (
                                        <p className="font-body text-xs text-ember mt-2">{errors.department}</p>
                                    )}
                                </div>

                                {/* Sport Info */}
                                {selectedSport && (
                                    <div className="bg-coal-light/30 border border-cream/10 p-4">
                                        <p className="font-body text-sm text-cream-dim">
                                            <span className="text-2xl mr-2">{selectedSport.icon}</span>
                                            <span className="text-cream font-medium">{selectedSport.name}</span> — {selectedSport.teamSize} players per team
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Player Roster Section */}
                            <div className="space-y-6">
                                <div className="flex items-center justify-between border-b border-cream/10 pb-2">
                                    <h3 className="font-display text-xl text-cream">
                                        Player Roster
                                    </h3>
                                    <span className="font-body text-sm text-cream-dim">
                                        {teamFormData.players.length + 1}/{selectedSport?.teamSize || "?"} players
                                    </span>
                                </div>

                                {/* Captain (You) - Always first */}
                                <div className="bg-gold/10 border border-gold/30 p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="font-display text-xs text-gold uppercase tracking-wider">Captain (You)</span>
                                            <p className="font-body text-lg text-cream mt-1">{formData.fullName}</p>
                                            <p className="font-body text-xs text-cream-dim capitalize">{formData.gender}</p>
                                        </div>
                                        <span className="font-display text-2xl text-gold">C</span>
                                    </div>
                                </div>

                                {/* Added Players */}
                                {teamFormData.players.map((player, index) => (
                                    <div key={player.id} className="bg-coal-light border border-cream/10 p-4 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="font-display text-sm text-cream-dim">
                                                Player {index + 2}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => removePlayer(player.id)}
                                                className="font-body text-xs text-ember hover:text-ember-glow transition-colors"
                                            >
                                                Remove
                                            </button>
                                        </div>

                                        {/* Player Name */}
                                        <input
                                            type="text"
                                            value={player.name}
                                            onChange={(e) => updatePlayer(player.id, "name", e.target.value)}
                                            className={`w-full bg-coal border ${errors[`player_${index}_name`] ? "border-ember" : "border-cream/20"
                                                } text-cream font-body px-3 py-2 text-sm focus:outline-none focus:border-ember transition-colors`}
                                            placeholder="Player name"
                                        />

                                        <div className="grid grid-cols-2 gap-3">
                                            {/* Player Gender */}
                                            <select
                                                value={player.gender}
                                                onChange={(e) => updatePlayer(player.id, "gender", e.target.value)}
                                                className={`bg-coal border ${errors[`player_${index}_gender`] ? "border-ember" : "border-cream/20"
                                                    } text-cream font-body px-3 py-2 text-sm focus:outline-none focus:border-ember transition-colors appearance-none cursor-pointer`}
                                            >
                                                <option value="">Gender</option>
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="other">Other</option>
                                            </select>

                                            {/* Player Role (Sport-specific) */}
                                            <select
                                                value={player.role}
                                                onChange={(e) => updatePlayer(player.id, "role", e.target.value)}
                                                className="bg-coal border border-cream/20 text-cream font-body px-3 py-2 text-sm focus:outline-none focus:border-ember transition-colors appearance-none cursor-pointer"
                                            >
                                                <option value="">Role (optional)</option>
                                                {availableRoles.map((role) => (
                                                    <option key={role} value={role}>
                                                        {role}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                ))}

                                {/* Add Player Button */}
                                {teamFormData.players.length < requiredPlayerCount && (
                                    <button
                                        type="button"
                                        onClick={addPlayer}
                                        className="w-full py-4 border-2 border-dashed border-cream/20 text-cream-dim hover:border-ember hover:text-ember transition-colors font-body text-sm flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Add Player ({requiredPlayerCount - teamFormData.players.length} remaining)
                                    </button>
                                )}

                                {/* Players Error */}
                                {errors.players && (
                                    <p className="font-body text-xs text-ember">{errors.players}</p>
                                )}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full px-8 py-4 font-display tracking-wider transition-all duration-300 ${isSubmitting
                                    ? "bg-dust text-coal cursor-not-allowed"
                                    : "bg-ember hover:bg-ember-glow text-cream"
                                    }`}
                            >
                                {isSubmitting ? "Creating Team..." : "Create Team"}
                            </button>

                            <p className="font-body text-xs text-dust text-center">
                                A team cannot exist without a captain. This is a responsibility, not a casual option.
                            </p>
                        </form>
                    )}

                    {/* Main Registration Form */}
                    {step === "form" && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Full Name */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.fullName}
                                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                                    className={`w-full bg-coal-light border ${errors.fullName ? "border-ember" : "border-cream/20"
                                        } text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors`}
                                    placeholder="Enter your full name"
                                />
                                {errors.fullName && (
                                    <p className="font-body text-xs text-ember mt-2">{errors.fullName}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleInputChange("email", e.target.value)}
                                    className={`w-full bg-coal-light border ${errors.email ? "border-ember" : "border-cream/20"
                                        } text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors`}
                                    placeholder="your.email@college.edu"
                                />
                                {errors.email && (
                                    <p className="font-body text-xs text-ember mt-2">{errors.email}</p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => handleInputChange("phone", e.target.value)}
                                    className={`w-full bg-coal-light border ${errors.phone ? "border-ember" : "border-cream/20"
                                        } text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors`}
                                    placeholder="10-digit phone number"
                                />
                                {errors.phone && (
                                    <p className="font-body text-xs text-ember mt-2">{errors.phone}</p>
                                )}
                            </div>

                            {/* Gender */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Gender *
                                </label>
                                <div className="flex gap-4">
                                    {[
                                        { value: "male", label: "Male" },
                                        { value: "female", label: "Female" },
                                        { value: "other", label: "Other" },
                                    ].map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => handleInputChange("gender", option.value)}
                                            className={`flex-1 px-4 py-3 border font-body text-sm transition-all duration-200 ${formData.gender === option.value
                                                ? "border-ember bg-ember/10 text-cream"
                                                : "border-cream/20 text-cream-dim hover:border-cream/40"
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                                {errors.gender && (
                                    <p className="font-body text-xs text-ember mt-2">{errors.gender}</p>
                                )}
                            </div>

                            {/* Department */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Department *
                                </label>
                                <select
                                    value={formData.department}
                                    onChange={(e) => {
                                        handleInputChange("department", e.target.value);
                                        // Reset year of study when changing department
                                        if (e.target.value === "fy") {
                                            setFormData(prev => ({ ...prev, yearOfStudy: "" }));
                                        }
                                    }}
                                    className={`w-full bg-coal-light border ${errors.department ? "border-ember" : "border-cream/20"
                                        } text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors appearance-none cursor-pointer`}
                                >
                                    <option value="">Select your department</option>
                                    {departments.map((dept) => (
                                        <option key={dept.slug} value={dept.slug}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.department && (
                                    <p className="font-body text-xs text-ember mt-2">{errors.department}</p>
                                )}
                            </div>

                            {/* Year of Study - Hidden for First Year */}
                            {formData.department && formData.department !== "fy" && (
                                <div>
                                    <label className="block font-body text-sm text-cream mb-2">
                                        Year of Study *
                                    </label>
                                    <div className="flex gap-4">
                                        {[
                                            { value: "2nd", label: "2nd Year" },
                                            { value: "3rd", label: "3rd Year" },
                                            { value: "4th", label: "4th Year" },
                                        ].map((option) => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => handleInputChange("yearOfStudy", option.value)}
                                                className={`flex-1 px-4 py-3 border font-body text-sm transition-all duration-200 ${formData.yearOfStudy === option.value
                                                    ? "border-ember bg-ember/10 text-cream"
                                                    : "border-cream/20 text-cream-dim hover:border-cream/40"
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                    {errors.yearOfStudy && (
                                        <p className="font-body text-xs text-ember mt-2">{errors.yearOfStudy}</p>
                                    )}
                                </div>
                            )}


                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Sport *
                                </label>
                                <select
                                    value={formData.sport}
                                    onChange={(e) => handleInputChange("sport", e.target.value)}
                                    className={`w-full bg-coal-light border ${errors.sport ? "border-ember" : "border-cream/20"
                                        } text-cream font-body px-4 py-3 focus:outline-none focus:border-ember transition-colors appearance-none cursor-pointer`}
                                >
                                    <option value="">Select a sport</option>
                                    {sports.map((sport) => (
                                        <option key={sport.slug} value={sport.slug}>
                                            {sport.icon} {sport.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.sport && (
                                    <p className="font-body text-xs text-ember mt-2">{errors.sport}</p>
                                )}
                            </div>

                            {/* Role */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Role *
                                </label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => handleInputChange("role", "player")}
                                        className={`p-4 border text-left transition-all duration-200 ${formData.role === "player"
                                            ? "border-ember bg-ember/10"
                                            : "border-cream/20 hover:border-cream/40"
                                            }`}
                                    >
                                        <span className="block font-display text-lg text-cream">
                                            Regular Player
                                        </span>
                                        <span className="block font-body text-xs text-cream-dim mt-1">
                                            Join an existing team
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleInputChange("role", "captain")}
                                        className={`p-4 border text-left transition-all duration-200 ${formData.role === "captain"
                                            ? "border-gold bg-gold/10"
                                            : "border-cream/20 hover:border-cream/40"
                                            }`}
                                    >
                                        <span className="block font-display text-lg text-gold">
                                            Captain
                                        </span>
                                        <span className="block font-body text-xs text-cream-dim mt-1">
                                            Create & lead a team
                                        </span>
                                    </button>
                                </div>
                                {errors.role && (
                                    <p className="font-body text-xs text-ember mt-2">{errors.role}</p>
                                )}
                            </div>

                            {/* Captain Note */}
                            {formData.role === "captain" && (
                                <div className="bg-gold/5 border border-gold/20 p-4">
                                    <p className="font-body text-sm text-cream-dim">
                                        <span className="text-gold font-medium">As a captain</span>, you'll need to create your team after registration. You'll receive a Team ID to share with your squad.
                                    </p>
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full px-8 py-4 font-display tracking-wider transition-all duration-300 ${isSubmitting
                                    ? "bg-dust text-coal cursor-not-allowed"
                                    : "bg-ember hover:bg-ember-glow text-cream"
                                    }`}
                            >
                                {isSubmitting ? "Registering..." : "Register"}
                            </button>

                            <p className="font-body text-xs text-dust text-center">
                                By registering, you agree to the event rules and code of conduct.
                            </p>
                        </form>
                    )}
                </div>
            </main>
            <Footer />
        </>
    );
}
