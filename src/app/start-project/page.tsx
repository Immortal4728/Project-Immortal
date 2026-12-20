"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Clock } from "lucide-react";
import Alert from "@/frontend/components/ui/alert";
import { WebGLShader } from "@/frontend/components/ui/web-gl-shader";

const DOMAINS = [
    "AI / Machine Learning",
    "Fullstack Web Application",
    "Mobile Application",
    "Blockchain",
    "IoT System",
    "Cloud Platform",
    "Other",
];

export default function StartProjectPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [projectTitle, setProjectTitle] = useState("");
    const [domain, setDomain] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: Record<string, string> = {};

        if (!name.trim() || name.trim().length < 2) {
            newErrors.name = "Full name must be at least 2 characters";
        }
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = "Please enter a valid email address";
        }
        if (!phone.trim() || phone.replace(/\D/g, "").length < 10) {
            newErrors.phone = "Phone number must contain at least 10 digits";
        }
        if (!projectTitle.trim()) {
            newErrors.projectTitle = "Project title is required";
        }
        if (!domain) {
            newErrors.domain = "Please select a project domain";
        }
        if (!description.trim() || description.trim().length < 20) {
            newErrors.description = "Project description must be at least 20 characters";
        }

        setValidationErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            return;
        }

        setLoading(true);
        setError("");
        setSuccess(false);

        try {
            const res = await fetch("/api/project-request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    email,
                    phone,
                    project_title: projectTitle,
                    domain,
                    description,
                }),
            });

            const data = await res.json();

            if (res.ok || data.success) {
                setSuccess(true);
                setName("");
                setEmail("");
                setPhone("");
                setProjectTitle("");
                setDomain("");
                setDescription("");
                setValidationErrors({});
            } else {
                setError(data.message || "Something went wrong. Please try again.");
            }
        } catch {
            setError("Network error. Please check your connection and try again.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full bg-black/45 border border-white/10 rounded-xl px-4 py-3 text-base md:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/15 transition-all duration-200";

    return (
        <div className="bg-transparent text-white min-h-screen relative overflow-x-clip pt-24 md:pt-28 pb-12 sm:pb-16 px-4 sm:px-6 md:px-10 selection:bg-indigo-400 selection:text-black">
            <WebGLShader />

            {/* Subtle Obsidian Scrim */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_40%,rgba(6,7,12,0.55)_0%,rgba(6,7,12,0.92)_100%)]" />

            <main className="relative z-10 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                    {/* ── LEFT COLUMN: Editorial Brief ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.65 }}
                        className="lg:col-span-4 space-y-4 sm:space-y-6 lg:sticky lg:top-28"
                    >
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-indigo-300 border border-indigo-400/25 bg-indigo-400/[0.06] rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                            Project Intake
                        </span>

                        <div>
                            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.15] pb-1 bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                                Start Your Project
                            </h1>
                            <p className="mt-2.5 sm:mt-4 text-sm sm:text-base text-zinc-400 leading-relaxed">
                                Share your idea, scope, or final-year build requirements. Our engineering team reviews every submission and reaches out with an architecture plan.
                            </p>
                        </div>

                        <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-1 gap-2.5 lg:gap-3 pt-2">
                            {[
                                {
                                    icon: Layers,
                                    title: "Custom Architecture",
                                    desc: "Tailored stack across Next.js, Java/Spring Boot, AI, or IoT.",
                                },
                                {
                                    icon: ShieldCheck,
                                    title: "Tracked Delivery",
                                    desc: "Live student portal milestones, reports, and documentation.",
                                },
                                {
                                    icon: Clock,
                                    title: "Fast Response",
                                    desc: "Approval credentials & kickoff schedule sent directly by email.",
                                },
                            ].map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <motion.div
                                        key={item.title}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.45, delay: idx * 0.08 }}
                                        className="flex items-start gap-3 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl p-3 sm:p-4"
                                    >
                                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#0b0c14] border border-white/10 flex items-center justify-center shrink-0">
                                            <Icon className="w-4 h-4 text-indigo-300" />
                                        </div>
                                        <div>
                                            <p className="text-xs sm:text-sm font-semibold text-white">{item.title}</p>
                                            <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5 leading-relaxed">{item.desc}</p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>

                    {/* ── RIGHT COLUMN: Frosted Glass Form Card ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="lg:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/15 p-4 sm:p-7 lg:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)]"
                    >
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-indigo-400/[0.04]" />

                        <div className="relative z-10">
                            {success ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.96 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.45 }}
                                    className="py-14 px-4 text-center flex flex-col items-center justify-center space-y-5"
                                >
                                    <div className="w-14 h-14 rounded-2xl bg-indigo-400/15 border border-indigo-400/35 flex items-center justify-center shadow-[0_0_30px_rgba(129,140,248,0.2)]">
                                        <CheckCircle2 className="w-7 h-7 text-indigo-300" />
                                    </div>
                                    <div className="space-y-2 max-w-md">
                                        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-indigo-300 block">
                                            Submission Confirmed
                                        </span>
                                        <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                            Request Received Successfully
                                        </h2>
                                        <p className="text-sm text-zinc-400 leading-relaxed">
                                            Your project request has been saved. Our engineering team will review it and email your portal credentials soon.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSuccess(false)}
                                        className="mt-2 px-6 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-mono uppercase tracking-wider text-white transition-all cursor-pointer"
                                    >
                                        Submit Another Request
                                    </button>
                                </motion.div>
                            ) : (
                                <>
                                    {error && <Alert type="error" message={error} className="mb-8" />}

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                {/* 01 / Contact Information */}
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                        <h2 className="text-xs sm:text-sm font-mono uppercase tracking-[0.14em] sm:tracking-[0.18em] text-indigo-300">
                                            01 / Contact Information
                                        </h2>
                                        <span className="text-[11px] font-mono text-zinc-500">Required</span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label htmlFor="name" className="block text-xs font-medium text-zinc-300">
                                                Full Name *
                                            </label>
                                            <input
                                                id="name"
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                className={inputClass}
                                                placeholder="Conan"
                                            />
                                            {validationErrors.name && (
                                                <p className="text-xs text-rose-400 mt-1">{validationErrors.name}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="phone" className="block text-xs font-medium text-zinc-300">
                                                Phone / WhatsApp *
                                            </label>
                                            <input
                                                id="phone"
                                                type="tel"
                                                inputMode="numeric"
                                                pattern="[0-9]{10}"
                                                maxLength={10}
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                                className={inputClass}
                                                placeholder="+91 9876X XXXXX"
                                            />
                                            {validationErrors.phone && (
                                                <p className="text-xs text-rose-400 mt-1">{validationErrors.phone}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5 md:col-span-2">
                                            <label htmlFor="email" className="block text-xs font-medium text-zinc-300">
                                                Email Address *
                                            </label>
                                            <input
                                                id="email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className={inputClass}
                                                placeholder="you@example.com"
                                            />
                                            {validationErrors.email && (
                                                <p className="text-xs text-rose-400 mt-1">{validationErrors.email}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* 02 / Project Overview */}
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                        <h2 className="text-xs sm:text-sm font-mono uppercase tracking-[0.14em] sm:tracking-[0.18em] text-indigo-300">
                                            02 / Project Overview
                                        </h2>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <label htmlFor="projectTitle" className="block text-xs font-medium text-zinc-300">
                                                Project Title *
                                            </label>
                                            <input
                                                id="projectTitle"
                                                type="text"
                                                value={projectTitle}
                                                onChange={(e) => setProjectTitle(e.target.value)}
                                                className={inputClass}
                                                placeholder="AI-Powered Project Workflow System"
                                            />
                                            {validationErrors.projectTitle && (
                                                <p className="text-xs text-rose-400 mt-1">{validationErrors.projectTitle}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-xs font-medium text-zinc-300">
                                                Project Domain *
                                            </label>
                                            <div className="flex flex-wrap gap-2">
                                                {DOMAINS.map((item) => {
                                                    const selected = domain === item;
                                                    return (
                                                        <button
                                                            key={item}
                                                            type="button"
                                                            onClick={() => setDomain(item)}
                                                            className={`px-3 sm:px-3.5 py-2.5 sm:py-2 min-h-[40px] sm:min-h-0 rounded-xl text-[11px] sm:text-xs font-medium border transition-all cursor-pointer ${
                                                                selected
                                                                    ? "bg-indigo-400/15 border-indigo-400/60 text-white shadow-[0_0_20px_rgba(129,140,248,0.2)]"
                                                                    : "bg-black/40 border-white/10 text-zinc-400 hover:text-white hover:border-white/25"
                                                            }`}
                                                        >
                                                            {item}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            {validationErrors.domain && (
                                                <p className="text-xs text-rose-400 mt-1">{validationErrors.domain}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* 03 / Project Description */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                        <h2 className="text-xs sm:text-sm font-mono uppercase tracking-[0.14em] sm:tracking-[0.18em] text-indigo-300">
                                            03 / Project Brief
                                        </h2>
                                        <span className="text-[11px] font-mono text-zinc-500">
                                            {description.trim().length} / 20 min chars
                                        </span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="description" className="block text-xs font-medium text-zinc-300">
                                            Describe Your Project *
                                        </label>
                                        <textarea
                                            id="description"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            rows={4}
                                            placeholder="Describe your project idea, core features, target users, tech stack preferences, and timeline..."
                                            className={`${inputClass} resize-y min-h-[110px]`}
                                        />
                                        {validationErrors.description && (
                                            <p className="text-xs text-rose-400 mt-1">{validationErrors.description}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Submit */}
                                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <p className="text-xs text-zinc-500 font-mono">
                                        Reviewed directly by our engineering team.
                                    </p>

                                    <motion.button
                                        type="submit"
                                        disabled={loading}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full sm:w-auto min-h-[48px] sm:min-h-0 px-6 sm:px-8 py-3.5 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-sm shadow-[0_0_30px_rgba(255,255,255,0.18)] transition-all disabled:opacity-55 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="animate-spin h-4 w-4 border-2 border-black/30 border-t-black rounded-full" />
                                                Submitting...
                                            </>
                                        ) : (
                                            <>
                                                <span>Submit Project Request</span>
                                                <ArrowRight className="w-4 h-4" />
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </form>
                                </>
                            )}
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
