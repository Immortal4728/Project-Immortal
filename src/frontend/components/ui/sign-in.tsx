"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Eye, EyeOff, ArrowLeft, ArrowRight, ShieldCheck, Sparkles, AlertCircle, Loader2 } from "lucide-react";
import { Portal3DScene, PortalAccent } from "@/frontend/components/ui/portal-3d-scene";

export interface Testimonial {
    avatarSrc: string;
    name: string;
    handle: string;
    text: string;
}

interface SignInPageProps {
    title?: React.ReactNode;
    description?: React.ReactNode;
    heroImageSrc?: string;
    testimonials?: Testimonial[];
    onSignIn?: (event: React.FormEvent<HTMLFormElement>) => void;
    onGoogleSignIn?: () => void;
    onResetPassword?: () => void;
    onCreateAccount?: () => void;
    submitLabel?: string;
    bottomNote?: React.ReactNode;
    showOrderId?: boolean;
    accent?: PortalAccent;
    badge?: string;
    error?: string;
    isSubmitting?: boolean;
}

const ACCENT_UI: Record<
    PortalAccent,
    {
        pill: string;
        dot: string;
        focusBorder: string;
        sheen: string;
        rim: string;
        btnGlow: string;
        tagText: string;
    }
> = {
    indigo: {
        pill: "text-indigo-300 border-indigo-400/25 bg-indigo-400/[0.08]",
        dot: "bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.9)]",
        focusBorder: "focus-within:border-indigo-400/60 focus-within:ring-2 focus-within:ring-indigo-400/15",
        sheen: "from-indigo-400/20 via-transparent to-sky-400/15",
        rim: "via-indigo-400/50",
        btnGlow: "shadow-[0_0_32px_rgba(129,140,248,0.22)] hover:shadow-[0_0_45px_rgba(129,140,248,0.38)]",
        tagText: "text-indigo-300",
    },
    violet: {
        pill: "text-violet-300 border-violet-400/25 bg-violet-400/[0.08]",
        dot: "bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.9)]",
        focusBorder: "focus-within:border-violet-400/60 focus-within:ring-2 focus-within:ring-violet-400/15",
        sheen: "from-violet-400/20 via-transparent to-fuchsia-400/15",
        rim: "via-violet-400/50",
        btnGlow: "shadow-[0_0_32px_rgba(167,139,250,0.22)] hover:shadow-[0_0_45px_rgba(167,139,250,0.38)]",
        tagText: "text-violet-300",
    },
    emerald: {
        pill: "text-emerald-300 border-emerald-400/25 bg-emerald-400/[0.08]",
        dot: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]",
        focusBorder: "focus-within:border-emerald-400/60 focus-within:ring-2 focus-within:ring-emerald-400/15",
        sheen: "from-emerald-400/20 via-transparent to-teal-400/15",
        rim: "via-emerald-400/50",
        btnGlow: "shadow-[0_0_32px_rgba(52,211,153,0.22)] hover:shadow-[0_0_45px_rgba(52,211,153,0.38)]",
        tagText: "text-emerald-300",
    },
};

export const SignInPage: React.FC<SignInPageProps> = ({
    title = "Portal Access",
    description = "Access your workspace and track project architecture in real time.",
    testimonials = [],
    onSignIn,
    onResetPassword,
    onCreateAccount,
    submitLabel = "Sign In",
    bottomNote,
    showOrderId = false,
    accent = "indigo",
    badge = "Project Immortal Portal",
    error,
    isSubmitting = false,
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const theme = ACCENT_UI[accent];

    // Interactive 3D tilt springs for the frosted auth card
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springConfig = { stiffness: 140, damping: 20, mass: 0.5 };
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), springConfig);
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), springConfig);

    const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
        mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handleCardMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    return (
        <div className="min-h-[100dvh] w-full relative overflow-x-hidden flex items-center justify-center px-4 py-8 sm:px-6 lg:px-12 text-white font-[family-name:var(--font-body)] selection:bg-white selection:text-black">
            {/* Three.js Interactive 3D Scene */}
            <Portal3DScene accent={accent} />

            {/* Top Studio Return Bar */}
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="fixed top-4 left-4 sm:top-7 sm:left-8 z-30"
            >
                <Link
                    href="/"
                    className="group inline-flex items-center gap-2 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-xl px-3.5 py-2 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-white hover:bg-white/[0.08] hover:border-white/25 transition-all"
                >
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                    <span>Studio</span>
                </Link>
            </motion.div>

            <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-10 sm:pt-6">
                {/* ── LEFT COLUMN: 3D Interactive Frosted Glass Auth Card ── */}
                <div
                    className="lg:col-span-6 flex justify-center lg:justify-start"
                    style={{ perspective: "1200px" }}
                >
                    <motion.div
                        onMouseMove={handleCardMouseMove}
                        onMouseLeave={handleCardMouseLeave}
                        style={{
                            rotateX,
                            rotateY,
                            transformStyle: "preserve-3d",
                        }}
                        initial={{ opacity: 0, y: 28, rotateX: 10, scale: 0.96, filter: "blur(8px)" }}
                        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1, filter: "blur(0px)" }}
                        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                        className="relative w-full max-w-[460px] rounded-3xl bg-[#090b12]/75 backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-[0_32px_80px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)] overflow-hidden"
                    >
                        {/* Top Specular Rim */}
                        <div className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${theme.rim} to-transparent`} />
                        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.sheen} opacity-35`} />

                        <div className="relative z-10 space-y-6" style={{ transform: "translateZ(20px)" }}>
                            {/* Brand + Live Portal Pill */}
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="relative w-9 h-9 rounded-xl bg-black/60 border border-white/15 flex items-center justify-center overflow-hidden shadow-inner">
                                        <Image
                                            src="/company-logo.png"
                                            alt="Project Immortal"
                                            width={28}
                                            height={28}
                                            className="object-contain"
                                        />
                                    </div>
                                    <span className="text-sm font-bold tracking-tight text-white font-[family-name:var(--font-heading)]">
                                        Project Immortal
                                    </span>
                                </div>

                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-mono uppercase tracking-[0.16em] ${theme.pill}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${theme.dot}`} />
                                    {badge}
                                </span>
                            </div>

                            {/* Title & Subtitle */}
                            <div className="space-y-2">
                                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-[family-name:var(--font-heading)]">
                                    {title}
                                </h1>
                                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                                    {description}
                                </p>
                            </div>

                            {/* Error Banner */}
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    className="flex items-start gap-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-3 text-xs text-rose-300"
                                >
                                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                                    <span>{error}</span>
                                </motion.div>
                            )}

                            {/* Auth Form */}
                            <form className="space-y-4" onSubmit={onSignIn}>
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 pl-0.5 block">
                                        Email Address
                                    </label>
                                    <div className={`rounded-xl border border-white/10 bg-black/50 transition-all duration-200 ${theme.focusBorder}`}>
                                        <input
                                            name="email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            placeholder="you@example.com"
                                            className="w-full bg-transparent text-base md:text-sm text-white placeholder-zinc-600 px-4 py-3.5 rounded-xl focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 pl-0.5 block">
                                        Password
                                    </label>
                                    <div className={`rounded-xl border border-white/10 bg-black/50 transition-all duration-200 ${theme.focusBorder}`}>
                                        <div className="relative">
                                            <input
                                                name="password"
                                                type={showPassword ? "text" : "password"}
                                                required
                                                autoComplete="current-password"
                                                placeholder="Enter your password"
                                                className="w-full bg-transparent text-base md:text-sm text-white placeholder-zinc-600 px-4 py-3.5 pr-12 rounded-xl focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute inset-y-0 right-3.5 flex items-center text-zinc-500 hover:text-white transition-colors cursor-pointer"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {showOrderId && (
                                    <div className="space-y-1.5">
                                        <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 pl-0.5 block">
                                            Order ID
                                        </label>
                                        <div className={`rounded-xl border border-white/10 bg-black/50 transition-all duration-200 ${theme.focusBorder}`}>
                                            <input
                                                name="orderId"
                                                type="text"
                                                placeholder="e.g. IMM-48392011"
                                                className="w-full bg-transparent text-base md:text-sm text-white placeholder-zinc-600 px-4 py-3.5 rounded-xl focus:outline-none tracking-wider font-mono"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-xs pt-0.5">
                                    <label className="flex items-center gap-2.5 cursor-pointer select-none text-zinc-400 hover:text-zinc-200 transition-colors">
                                        <input
                                            type="checkbox"
                                            name="rememberMe"
                                            className="w-4 h-4 rounded border-white/20 bg-black/50 accent-white cursor-pointer"
                                        />
                                        <span>Keep me signed in</span>
                                    </label>
                                    {onResetPassword && (
                                        <button
                                            type="button"
                                            onClick={onResetPassword}
                                            className={`hover:underline ${theme.tagText} transition-colors cursor-pointer`}
                                        >
                                            Reset password
                                        </button>
                                    )}
                                </div>

                                {/* 3D Shimmer Submit Button */}
                                <motion.button
                                    type="submit"
                                    disabled={isSubmitting}
                                    whileHover={{ scale: 1.015, y: -1 }}
                                    whileTap={{ scale: 0.985 }}
                                    className={`group relative overflow-hidden w-full rounded-full bg-white hover:bg-zinc-100 text-black font-bold text-sm py-3.5 px-6 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${theme.btnGlow}`}
                                >
                                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-black/10 to-transparent" />
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span>{submitLabel}</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>{submitLabel}</span>
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                        </>
                                    )}
                                </motion.button>
                            </form>

                            {onCreateAccount && (
                                <p className="text-center text-xs text-zinc-400">
                                    New to our platform?{" "}
                                    <button
                                        type="button"
                                        onClick={onCreateAccount}
                                        className={`${theme.tagText} hover:underline cursor-pointer`}
                                    >
                                        Create Account
                                    </button>
                                </p>
                            )}

                            {/* Footer Note */}
                            <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-500">
                                <span className="inline-flex items-center gap-1.5">
                                    <ShieldCheck className={`w-3.5 h-3.5 ${theme.tagText}`} />
                                    Encrypted Session
                                </span>
                                <span className="truncate">{bottomNote}</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ── RIGHT COLUMN: Floating 3D Architectural Showcase & Testimonial (Desktop) ── */}
                <div className="hidden lg:flex lg:col-span-6 flex-col items-end justify-between min-h-[540px] pointer-events-none select-none">
                    {/* Top Floating Spatial Telemetry Chip */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.75, delay: 0.25 }}
                        className="rounded-full bg-white/[0.04] border border-white/12 backdrop-blur-xl px-4 py-2 flex items-center gap-2.5 shadow-xl"
                    >
                        <Sparkles className={`w-3.5 h-3.5 ${theme.tagText}`} />
                        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-300">
                            3D Workspace Core · Active
                        </span>
                    </motion.div>

                    {/* Center Open Space lets the Three.js 3D Icosahedron & Rings breathe */}
                    <div className="flex-1" />

                    {/* Bottom Floating 3D Glass Testimonial Card */}
                    {testimonials.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 30, rotateY: -8 }}
                            animate={{
                                opacity: 1,
                                y: [0, -8, 0],
                                rotateY: -4,
                            }}
                            transition={{
                                opacity: { duration: 0.8, delay: 0.35 },
                                y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
                            }}
                            style={{ transformPerspective: 1000 }}
                            className="pointer-events-auto max-w-sm rounded-2xl bg-[#090b12]/70 backdrop-blur-2xl border border-white/15 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.14)]"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <img
                                    src={testimonials[0].avatarSrc}
                                    alt={testimonials[0].name}
                                    className="w-10 h-10 rounded-xl object-cover border border-white/15"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-white leading-tight">
                                        {testimonials[0].name}
                                    </p>
                                    <p className={`text-xs font-mono ${theme.tagText}`}>
                                        {testimonials[0].handle}
                                    </p>
                                </div>
                            </div>
                            <p className="text-xs text-zinc-300 leading-relaxed">
                                &ldquo;{testimonials[0].text}&rdquo;
                            </p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};
