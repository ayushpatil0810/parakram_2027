"use client";

import { useState, useRef } from "react";
import { validateParticipantId } from "@/app/data/sports";
import { submitJerseyOrder, validateParticipantExists } from "@/app/services";
import type { JerseySize } from "@/app/services";

/*
 * Jersey Purchase Page
 * --------------------
 * A trust-building page for manual UPI payment.
 * 
 * Flow:
 * 1. Show UPI ID + QR code
 * 2. User pays externally
 * 3. User fills form + uploads screenshot
 * 4. Calm confirmation message
 * 
 * Design: Clear, human, gentle. No flash.
 */

const JERSEY_PRICE = 599;
const UPI_ID = "parakram2026@okicici";

// Department and team data
const departments = [
    {
        name: "Computer Engineering",
        teams: ["Binary Blasters", "Code Crushers"],
    },
    {
        name: "Mechanical Engineering",
        teams: ["Iron Wolves", "Steel Spartans"],
    },
    {
        name: "Electronics & Communication",
        teams: ["Circuit Breakers", "Signal Strikers"],
    },
    {
        name: "Information Technology",
        teams: ["Data Dragons", "Cloud Commanders"],
    },
];

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

interface FormData {
    participantId: string;
    fullName: string;
    jerseyName: string;
    jerseyNumber: string;
    email: string;
    phone: string;
    department: string;
    team: string;
    size: string;
    screenshot: File | null;
}

interface FormErrors {
    participantId?: string;
    fullName?: string;
    jerseyName?: string;
    jerseyNumber?: string;
    email?: string;
    phone?: string;
    department?: string;
    team?: string;
    size?: string;
    screenshot?: string;
}

export default function JerseyPage() {
    const [formData, setFormData] = useState<FormData>({
        participantId: "",
        fullName: "",
        jerseyName: "",
        jerseyNumber: "",
        email: "",
        phone: "",
        department: "",
        team: "",
        size: "",
        screenshot: null,
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Get available teams based on selected department
    const availableTeams =
        departments.find((d) => d.name === formData.department)?.teams || [];

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Participant ID validation - most important check first
        if (!formData.participantId.trim()) {
            newErrors.participantId = "Please enter your Participant ID";
        } else if (!validateParticipantId(formData.participantId.trim().toUpperCase())) {
            newErrors.participantId = "This doesn't look like a valid Participant ID. It should be in the format PKM26-XXXXX";
        }

        if (!formData.fullName.trim()) {
            newErrors.fullName = "Please enter your full name";
        }

        if (!formData.jerseyName.trim()) {
            newErrors.jerseyName = "Please enter the name for your jersey";
        } else if (formData.jerseyName.length > 15) {
            newErrors.jerseyName = "Jersey name must be 15 characters or less";
        }

        if (!formData.jerseyNumber.trim()) {
            newErrors.jerseyNumber = "Please enter your jersey number";
        } else {
            const num = parseInt(formData.jerseyNumber);
            if (isNaN(num) || num < 1 || num > 99) {
                newErrors.jerseyNumber = "Jersey number must be between 1-99";
            }
        }

        if (!formData.email.trim()) {
            newErrors.email = "Please enter your email";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
        }

        if (!formData.phone.trim()) {
            newErrors.phone = "Please enter your phone number";
        } else if (!/^[6-9]\d{9}$/.test(formData.phone)) {
            newErrors.phone = "Please enter a valid 10-digit Indian phone number";
        }

        if (!formData.department) {
            newErrors.department = "Please select your department";
        }

        if (!formData.team) {
            newErrors.team = "Please select your team";
        }

        if (!formData.size) {
            newErrors.size = "Please select a jersey size";
        }

        if (!formData.screenshot) {
            newErrors.screenshot = "Please upload your payment screenshot";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
            // Reset team when department changes
            ...(name === "department" ? { team: "" } : {}),
        }));
        // Clear error when user starts typing
        if (errors[name as keyof FormErrors]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith("image/")) {
                setErrors((prev) => ({
                    ...prev,
                    screenshot: "Please upload an image file",
                }));
                return;
            }
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setErrors((prev) => ({
                    ...prev,
                    screenshot: "Image must be smaller than 5MB",
                }));
                return;
            }

            setFormData((prev) => ({ ...prev, screenshot: file }));
            setErrors((prev) => ({ ...prev, screenshot: undefined }));

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setScreenshotPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            // Scroll to first error
            const firstError = document.querySelector(".error-message");
            firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        setIsSubmitting(true);

        try {
            // Validate participant ID exists in database
            const participantExists = await validateParticipantExists(
                formData.participantId.trim().toUpperCase()
            );

            if (!participantExists) {
                setErrors({
                    participantId: "This Participant ID was not found. Please check and try again.",
                });
                setIsSubmitting(false);
                return;
            }

            // Submit order using service
            await submitJerseyOrder(
                {
                    participantId: formData.participantId.trim(),
                    fullName: formData.fullName,
                    jerseyName: formData.jerseyName,
                    jerseyNumber: formData.jerseyNumber,
                    email: formData.email,
                    phone: formData.phone,
                    department: formData.department,
                    team: formData.team,
                    size: formData.size as JerseySize,
                },
                formData.screenshot!
            );

            setIsSubmitted(true);
        } catch (error) {
            console.error("Order submission failed:", error);
            setErrors({
                screenshot: "Something went wrong. Please try again or contact us.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Success state
    if (isSubmitted) {
        return (
            <main className="min-h-screen bg-coal pt-24 pb-16">
                <div className="max-w-xl mx-auto px-6">
                    <div className="bg-coal-light p-8 md:p-12 text-center">
                        {/* Success icon */}
                        <div className="w-16 h-16 mx-auto mb-6 bg-turf/20 rounded-full flex items-center justify-center">
                            <svg
                                className="w-8 h-8 text-turf-light"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>

                        <h1 className="font-display text-3xl md:text-4xl text-cream mb-4">
                            We Got Your Order!
                        </h1>

                        <p className="font-body text-cream-dim leading-relaxed mb-6">
                            Thank you, <span className="text-cream">{formData.fullName}</span>.
                            We've received your payment screenshot and will verify it within
                            <span className="text-gold"> 24 hours</span>.
                        </p>

                        <div className="bg-coal p-6 text-left mb-8">
                            <h2 className="font-display text-lg text-cream mb-4">
                                Order Summary
                            </h2>
                            <div className="space-y-2 font-body text-sm">
                                <div className="flex justify-between">
                                    <span className="text-dust">Team</span>
                                    <span className="text-cream">{formData.team}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-dust">Size</span>
                                    <span className="text-cream">{formData.size}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-dust">Amount</span>
                                    <span className="text-gold">₹{JERSEY_PRICE}</span>
                                </div>
                            </div>
                        </div>

                        <p className="font-body text-sm text-dust mb-6">
                            You'll receive a confirmation email at{" "}
                            <span className="text-cream">{formData.email}</span> once verified.
                        </p>

                        <a
                            href="/"
                            className="inline-block font-display text-sm px-8 py-4 bg-ember text-cream hover:bg-ember-glow transition-colors tracking-wider"
                        >
                            BACK TO HOME
                        </a>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-coal pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-6">
                {/* Header */}
                <div className="mb-12">
                    <a
                        href="/"
                        className="inline-flex items-center gap-2 font-body text-sm text-dust hover:text-cream transition-colors mb-6"
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                        Back to Home
                    </a>

                    <h1 className="font-display text-4xl md:text-5xl text-cream">
                        Get Your Jersey
                    </h1>
                    <p className="font-body text-cream-dim mt-4 max-w-lg">
                        Wear your team's colors with pride. Follow the simple steps below
                        to complete your purchase.
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
                    {/* Left: Payment Instructions */}
                    <div>
                        {/* Step 1: Payment */}
                        <div className="mb-10">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="w-8 h-8 flex items-center justify-center font-display text-sm bg-ember text-cream">
                                    1
                                </span>
                                <h2 className="font-display text-xl text-cream">
                                    Make Payment
                                </h2>
                            </div>

                            <div className="bg-coal-light p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <p className="font-body text-sm text-dust mb-1">Amount</p>
                                        <p className="font-display text-3xl text-gold">
                                            ₹{JERSEY_PRICE}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-body text-sm text-dust mb-1">UPI ID</p>
                                        <p className="font-body text-base text-cream">
                                            {UPI_ID}
                                        </p>
                                    </div>
                                </div>

                                {/* QR Code placeholder */}
                                <div className="bg-cream p-4 w-48 h-48 mx-auto flex items-center justify-center">
                                    <div className="text-center">
                                        <svg
                                            className="w-12 h-12 text-coal mx-auto mb-2"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={1.5}
                                                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h2M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                                            />
                                        </svg>
                                        <p className="font-body text-xs text-coal">
                                            Scan with any UPI app
                                        </p>
                                    </div>
                                </div>

                                <p className="font-body text-sm text-dust text-center mt-4">
                                    GPay, PhonePe, Paytm, or any UPI app
                                </p>
                            </div>
                        </div>

                        {/* Step 2 indicator */}
                        <div className="flex items-center gap-3 mb-4">
                            <span className="w-8 h-8 flex items-center justify-center font-display text-sm bg-ember text-cream">
                                2
                            </span>
                            <h2 className="font-display text-xl text-cream">
                                Fill Details & Upload Screenshot
                            </h2>
                        </div>
                        <p className="font-body text-sm text-dust">
                            After payment, fill in the form and upload a screenshot of your
                            successful payment.
                        </p>
                    </div>

                    {/* Right: Form */}
                    <div>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Registration Info Banner */}
                            <div className="bg-turf/10 border border-turf/30 p-4 mb-2">
                                <div className="flex items-start gap-3">
                                    <svg className="w-5 h-5 text-turf-light flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <div>
                                        <p className="font-body text-sm text-cream">
                                            Jerseys are exclusively for registered participants.
                                        </p>
                                        <p className="font-body text-xs text-dust mt-1">
                                            Don't have a Participant ID? <a href="/register" className="text-gold hover:underline">Register for the event</a> first to get yours.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Participant ID */}
                            <div>
                                <label
                                    htmlFor="participantId"
                                    className="block font-body text-sm text-cream mb-2"
                                >
                                    Participant ID <span className="text-ember">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="participantId"
                                    name="participantId"
                                    value={formData.participantId}
                                    onChange={handleInputChange}
                                    placeholder="e.g. PKM26-A3B7C"
                                    className={`w-full bg-coal-light px-4 py-3 font-body text-cream placeholder:text-dust/50 border ${errors.participantId ? "border-ember" : "border-cream/10"
                                        } focus:border-gold focus:outline-none transition-colors uppercase tracking-wider`}
                                />
                                {errors.participantId && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.participantId}
                                    </p>
                                )}
                                <p className="font-body text-xs text-dust mt-2">
                                    You received this ID when you registered for Parakram 2026
                                </p>
                            </div>

                            {/* Full Name */}
                            <div>
                                <label
                                    htmlFor="fullName"
                                    className="block font-body text-sm text-cream mb-2"
                                >
                                    Full Name <span className="text-ember">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    placeholder="Your legal full name"
                                    className={`w-full bg-coal-light px-4 py-3 font-body text-cream placeholder:text-dust/50 border ${errors.fullName ? "border-ember" : "border-cream/10"
                                        } focus:border-gold focus:outline-none transition-colors`}
                                />
                                {errors.fullName && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.fullName}
                                    </p>
                                )}
                            </div>

                            {/* Jersey Name and Number - Side by Side */}
                            <div className="grid grid-cols-2 gap-4">
                                {/* Jersey Name */}
                                <div>
                                    <label
                                        htmlFor="jerseyName"
                                        className="block font-body text-sm text-cream mb-2"
                                    >
                                        Name on Jersey <span className="text-ember">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="jerseyName"
                                        name="jerseyName"
                                        value={formData.jerseyName}
                                        onChange={handleInputChange}
                                        placeholder="e.g. SHARMA"
                                        maxLength={15}
                                        className={`w-full bg-coal-light px-4 py-3 font-body text-cream placeholder:text-dust/50 border uppercase ${errors.jerseyName ? "border-ember" : "border-cream/10"
                                            } focus:border-gold focus:outline-none transition-colors`}
                                    />
                                    {errors.jerseyName && (
                                        <p className="error-message font-body text-sm text-ember mt-2">
                                            {errors.jerseyName}
                                        </p>
                                    )}
                                    <p className="font-body text-xs text-dust mt-1">
                                        Max 15 characters
                                    </p>
                                </div>

                                {/* Jersey Number */}
                                <div>
                                    <label
                                        htmlFor="jerseyNumber"
                                        className="block font-body text-sm text-cream mb-2"
                                    >
                                        Jersey Number <span className="text-ember">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="jerseyNumber"
                                        name="jerseyNumber"
                                        value={formData.jerseyNumber}
                                        onChange={handleInputChange}
                                        placeholder="e.g. 7"
                                        maxLength={2}
                                        className={`w-full bg-coal-light px-4 py-3 font-body text-cream placeholder:text-dust/50 border text-center ${errors.jerseyNumber ? "border-ember" : "border-cream/10"
                                            } focus:border-gold focus:outline-none transition-colors`}
                                    />
                                    {errors.jerseyNumber && (
                                        <p className="error-message font-body text-sm text-ember mt-2">
                                            {errors.jerseyNumber}
                                        </p>
                                    )}
                                    <p className="font-body text-xs text-dust mt-1">
                                        1-99
                                    </p>
                                </div>
                            </div>


                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block font-body text-sm text-cream mb-2"
                                >
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="your@email.com"
                                    className={`w-full bg-coal-light px-4 py-3 font-body text-cream placeholder:text-dust/50 border ${errors.email ? "border-ember" : "border-cream/10"
                                        } focus:border-gold focus:outline-none transition-colors`}
                                />
                                {errors.email && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label
                                    htmlFor="phone"
                                    className="block font-body text-sm text-cream mb-2"
                                >
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="10-digit mobile number"
                                    className={`w-full bg-coal-light px-4 py-3 font-body text-cream placeholder:text-dust/50 border ${errors.phone ? "border-ember" : "border-cream/10"
                                        } focus:border-gold focus:outline-none transition-colors`}
                                />
                                {errors.phone && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>

                            {/* Department */}
                            <div>
                                <label
                                    htmlFor="department"
                                    className="block font-body text-sm text-cream mb-2"
                                >
                                    Department
                                </label>
                                <select
                                    id="department"
                                    name="department"
                                    value={formData.department}
                                    onChange={handleInputChange}
                                    className={`w-full bg-coal-light px-4 py-3 font-body text-cream border ${errors.department ? "border-ember" : "border-cream/10"
                                        } focus:border-gold focus:outline-none transition-colors appearance-none cursor-pointer`}
                                    style={{
                                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23888'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                                        backgroundRepeat: "no-repeat",
                                        backgroundPosition: "right 12px center",
                                        backgroundSize: "20px",
                                    }}
                                >
                                    <option value="" className="bg-coal">
                                        Select your department
                                    </option>
                                    {departments.map((dept) => (
                                        <option key={dept.name} value={dept.name} className="bg-coal">
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.department && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.department}
                                    </p>
                                )}
                            </div>

                            {/* Team */}
                            <div>
                                <label
                                    htmlFor="team"
                                    className="block font-body text-sm text-cream mb-2"
                                >
                                    Team
                                </label>
                                <select
                                    id="team"
                                    name="team"
                                    value={formData.team}
                                    onChange={handleInputChange}
                                    disabled={!formData.department}
                                    className={`w-full bg-coal-light px-4 py-3 font-body text-cream border ${errors.team ? "border-ember" : "border-cream/10"
                                        } focus:border-gold focus:outline-none transition-colors appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                                    style={{
                                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23888'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                                        backgroundRepeat: "no-repeat",
                                        backgroundPosition: "right 12px center",
                                        backgroundSize: "20px",
                                    }}
                                >
                                    <option value="" className="bg-coal">
                                        {formData.department
                                            ? "Select your team"
                                            : "Select department first"}
                                    </option>
                                    {availableTeams.map((team) => (
                                        <option key={team} value={team} className="bg-coal">
                                            {team}
                                        </option>
                                    ))}
                                </select>
                                {errors.team && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.team}
                                    </p>
                                )}
                            </div>

                            {/* Size */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-3">
                                    Jersey Size
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {sizes.map((size) => (
                                        <button
                                            key={size}
                                            type="button"
                                            onClick={() => {
                                                setFormData((prev) => ({ ...prev, size }));
                                                setErrors((prev) => ({ ...prev, size: undefined }));
                                            }}
                                            className={`w-12 h-12 font-display text-sm transition-all ${formData.size === size
                                                ? "bg-gold text-coal"
                                                : "bg-coal-light text-cream-dim hover:bg-coal-light/80 hover:text-cream"
                                                }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                                {errors.size && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.size}
                                    </p>
                                )}
                            </div>

                            {/* Screenshot Upload */}
                            <div>
                                <label className="block font-body text-sm text-cream mb-2">
                                    Payment Screenshot
                                </label>
                                <div
                                    className={`relative bg-coal-light border-2 border-dashed ${errors.screenshot ? "border-ember" : "border-cream/20"
                                        } p-6 text-center cursor-pointer hover:border-cream/40 transition-colors`}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />

                                    {screenshotPreview ? (
                                        <div className="relative">
                                            <img
                                                src={screenshotPreview}
                                                alt="Payment screenshot preview"
                                                className="max-h-48 mx-auto object-contain"
                                            />
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setFormData((prev) => ({ ...prev, screenshot: null }));
                                                    setScreenshotPreview(null);
                                                }}
                                                className="absolute top-2 right-2 w-8 h-8 bg-coal/80 text-cream hover:bg-ember transition-colors flex items-center justify-center"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <svg
                                                className="w-10 h-10 text-dust mx-auto mb-3"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.5}
                                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                />
                                            </svg>
                                            <p className="font-body text-cream-dim">
                                                Click to upload or drag and drop
                                            </p>
                                            <p className="font-body text-sm text-dust mt-1">
                                                PNG, JPG up to 5MB
                                            </p>
                                        </>
                                    )}
                                </div>
                                {errors.screenshot && (
                                    <p className="error-message font-body text-sm text-ember mt-2">
                                        {errors.screenshot}
                                    </p>
                                )}
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full font-display text-base py-4 bg-ember text-cream hover:bg-ember-glow transition-colors tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                            >
                                {isSubmitting ? (
                                    <>
                                        <svg
                                            className="animate-spin w-5 h-5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                        >
                                            <circle
                                                className="opacity-25"
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                            />
                                            <path
                                                className="opacity-75"
                                                fill="currentColor"
                                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                            />
                                        </svg>
                                        SUBMITTING...
                                    </>
                                ) : (
                                    "CONFIRM ORDER"
                                )}
                            </button>

                            <p className="font-body text-xs text-dust text-center">
                                By submitting, you confirm that you've made the payment of ₹
                                {JERSEY_PRICE} to the UPI ID above.
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </main>
    );
}
