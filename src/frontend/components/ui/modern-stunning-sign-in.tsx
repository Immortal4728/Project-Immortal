"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Eye, EyeOff, ArrowLeft, ArrowRight, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";
import { auth } from "@/frontend/lib/firebase";
import { Portal3DScene } from "@/frontend/components/ui/portal-3d-scene";

export const SignIn1 = () => {
    const router = useRouter();
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);
    const [error, setError] = React.useState("");
    const [loading, setLoading] = React.useState(false);

    // Interactive 3D tilt physics for the frosted glass card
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

    const validateEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleSignIn = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (loading) return;

        if (!email || !password) {
            setError("Please enter both email and password.");
            return;
        }
        if (!validateEmail(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            const userCredential = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            const ALLOWED_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "").split(",").map(e => e.trim()).filter(Boolean);

            if (!userCredential.user.email || !ALLOWED_EMAILS.includes(userCredential.user.email)) {
                await auth.signOut();
                setError("Unauthorized access. Internal staff only.");
                setLoading(false);
                router.push("/login");
                return;
            }

            const token = await userCredential.user.getIdToken();
            localStorage.setItem("token", token);
            document.cookie = `token=${token}; path=/; max-age=86400`;

            router.push("/admin/dashboard");
        } catch (err: unknown) {
            const firebaseErr = err as { code?: string; message?: string };
            console.error("Firebase Auth Error:", firebaseErr.code);
            switch (firebaseErr.code) {
                case "auth/user-not-found":
                    setError("No authorized account found with this email.");
                    break;
                case "auth/wrong-password":
                    setError("Incorrect password. Please try again.");
                    break;
                case "auth/invalid-email":
                    setError("The email address is improperly formatted.");
                    break;
                case "auth/invalid-credential":
                    setError("Invalid credentials. Access denied.");
                    break;
                case "auth/too-many-requests":
                    setError("Too many failed attempts. Try again later.");
                    break;
                default:
                    setError(firebaseErr.message || "An unexpected error occurred.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[100dvh] w-full relative overflow-x-hidden flex flex-col items-center justify-center px-4 py-10 sm:px-6 text-white font-[family-name:var(--font-heading)] selection:bg-emerald-400 selection:text-black">
            {/* Three.js Interactive 3D WebGL Scene */}
            <Portal3DScene accent="emerald" centered />

            {/* Subtle Top Back Button (useful on /admin-login where Navbar is hidden) */}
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

            {/* 3D Mouse-Tilting Centered Frosted Glass Card */}
            <div className="relative z-10 w-full flex justify-center" style={{ perspective: "1200px" }}>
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
                    className="relative w-full max-w-md rounded-3xl bg-[#080b0f]/78 backdrop-blur-2xl border border-white/15 shadow-[0_32px_80px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)] p-6 sm:p-9 flex flex-col overflow-hidden"
                >
                    {/* Top Emerald Specular Sheen */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/55 to-transparent" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-400/15 via-transparent to-teal-400/10 opacity-35" />

                    <div className="relative z-10 flex flex-col" style={{ transform: "translateZ(20px)" }}>
                        {/* Status Pill */}
                        <div className="flex justify-center mb-5">
                            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-3.5 py-1 text-[10px] font-mono uppercase tracking-[0.18em] text-emerald-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)] animate-pulse" />
                                Root Authority · Admin
                            </span>
                        </div>

                        {/* Floating 3D Emblem Logo */}
                        <motion.div
                            animate={{ y: [0, -4, 0] }}
                            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                            className="flex items-center justify-center w-16 h-16 rounded-2xl bg-black/60 border border-white/15 mb-6 mx-auto shadow-[0_0_30px_rgba(16,185,129,0.16)] overflow-hidden"
                        >
                            <Image
                                src="/company-logo.png"
                                alt="Project Immortal Logo"
                                width={64}
                                height={64}
                                className="object-cover scale-[1.1]"
                            />
                        </motion.div>

                        {/* Title */}
                        <div className="text-center mb-6 sm:mb-7">
                            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight">
                                Internal Access Portal
                            </h2>
                            <p className="text-xs sm:text-sm font-medium text-zinc-400 font-[family-name:var(--font-body)]">
                                Authorized personnel only.
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSignIn} className="flex flex-col w-full gap-5 font-[family-name:var(--font-body)]">
                            <div className="w-full flex flex-col gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono font-semibold text-zinc-400 uppercase tracking-wider pl-0.5 block">
                                        Email Address
                                    </label>
                                    <input
                                        placeholder="name@projectimmortal.in"
                                        type="email"
                                        value={email}
                                        autoComplete="email"
                                        className="w-full px-4 py-3.5 rounded-xl bg-black/50 border border-white/10 text-white placeholder-zinc-600 text-base md:text-sm focus:outline-none focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/15 transition-all"
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-mono font-semibold text-zinc-400 uppercase tracking-wider pl-0.5 block">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            placeholder="••••••••"
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            autoComplete="current-password"
                                            className="w-full px-4 py-3.5 pr-12 rounded-xl bg-black/50 border border-white/10 text-white placeholder-zinc-600 text-base md:text-sm focus:outline-none focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/15 transition-all"
                                            onChange={(e) => setPassword(e.target.value)}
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
                            </div>

                            <motion.button
                                type="submit"
                                disabled={loading}
                                whileHover={{ scale: 1.015, y: -1 }}
                                whileTap={{ scale: 0.985 }}
                                className="group relative overflow-hidden w-full bg-white text-black font-bold px-6 py-3.5 rounded-full hover:bg-zinc-100 transition-all shadow-[0_0_32px_rgba(52,211,153,0.22)] hover:shadow-[0_0_45px_rgba(52,211,153,0.38)] text-sm flex items-center justify-center gap-2 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-black/10 to-transparent" />
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Authenticating...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Access Portal</span>
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                    </>
                                )}
                            </motion.button>

                            <div className="w-full flex items-center justify-between gap-2 mt-1 border-t border-white/10 pt-4 text-[11px] font-mono text-zinc-500">
                                <span className="inline-flex items-center gap-1.5 shrink-0">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                                    Double Auth Guard
                                </span>
                                <span className="truncate">Contact administrator for access</span>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
