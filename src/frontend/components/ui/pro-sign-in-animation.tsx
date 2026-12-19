"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { EyeOff, AlertCircle, Loader2, CheckCircle2, Sun, Moon } from "lucide-react";
import { useStudentTheme } from "@/frontend/hooks/use-student-theme";

const ringSizes = [300, 372, 452, 542, 644, 758, 884, 1000];

function Icon({ name, className = "" }: { name: string; className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
            <use href={`#floo-${name}`} />
        </svg>
    );
}

export interface ProSignInAnimationProps {
    onSignIn?: (email: string, password: string) => Promise<void> | void;
    isSubmitting?: boolean;
    error?: string;
    initialEmail?: string;
    initialPassword?: string;
    prefillNotice?: boolean;
}

export const ProSignInAnimation: React.FC<ProSignInAnimationProps> = ({
    onSignIn,
    isSubmitting = false,
    error,
    initialEmail = "",
    initialPassword = "",
    prefillNotice = false,
}) => {
    const portalRef = useRef<HTMLDivElement>(null);
    const { isLight, toggleTheme } = useStudentTheme({ resetOnMount: true });
    const [hovering, setHovering] = useState(false);
    const [email, setEmail] = useState(initialEmail);
    const [password, setPassword] = useState(initialPassword);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (initialEmail) setEmail(initialEmail);
    }, [initialEmail]);

    useEffect(() => {
        if (initialPassword) setPassword(initialPassword);
    }, [initialPassword]);

    useEffect(() => {
        const portal = portalRef.current;
        if (!portal) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        const isMobileOrTouch = window.matchMedia(
            "(max-width: 767px), (pointer: coarse)"
        ).matches;

        if (reducedMotion || isMobileOrTouch) return;

        let frame = 0;
        let px = 0;
        let py = 0;
        let targetX = 0;
        let targetY = 0;

        const handlePointerMove = (event: PointerEvent) => {
            targetX = (event.clientX / window.innerWidth) * 2 - 1;
            targetY = (event.clientY / window.innerHeight) * 2 - 1;
        };

        const animate = () => {
            px += (targetX - px) * 0.05;
            py += (targetY - py) * 0.05;

            portal.style.setProperty("--tx", `${px * -14}px`);
            portal.style.setProperty("--ty", `${py * -10}px`);

            frame = requestAnimationFrame(animate);
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        frame = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            cancelAnimationFrame(frame);
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (onSignIn) {
            await onSignIn(email, password);
        }
    };

    return (
        <div
            ref={portalRef}
            className={`floo-signin ${hovering ? "is-hovering" : ""} ${isLight ? "student-theme-light" : ""}`}
        >
            {/* SVG icon definitions */}
            <svg className="floo-defs" aria-hidden="true">
                <symbol id="floo-mail" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                        <path d="M10 20H14C17.7712 20 19.6569 20 20.8284 18.8284C22 17.6569 22 15.7712 22 12C22 8.22876 22 6.34315 20.8284 5.17157C19.6569 4 17.7712 4 14 4H10C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20Z" />
                        <path d="M6 8L8.1589 9.79908C9.99553 11.3296 10.9139 12.0949 12 12.0949C13.0861 12.0949 14.0045 11.3296 15.8411 9.79908L18 8" />
                    </g>
                </symbol>

                <symbol id="floo-lock" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                        <path d="M8 22H16C18.8284 22 20.2426 22 21.1213 21.1213C22 20.2426 22 18.8284 22 16C22 13.1716 22 11.7574 21.1213 10.8787C20.2426 10 18.8284 10 16 10H8C5.17157 10 3.75736 10 2.87868 10.8787C2 11.7574 2 13.1716 2 16C2 18.8284 2 20.2426 2.87868 21.1213C3.75736 22 5.17157 22 8 22Z" />
                        <path d="M12 14V18M6 10V8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8V10" />
                    </g>
                </symbol>

                <symbol id="floo-eye" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                        <path d="M12 4C7.81811 4 4.97196 6.49956 3.27489 8.70433C2.42496 9.80853 2 10.3606 2 12C2 13.6394 2.42496 14.1915 3.27489 15.2957C4.97196 17.5004 7.81811 20 12 20C16.1819 20 19.028 17.5004 20.7251 15.2957C21.575 14.1915 22 13.6394 22 12C22 10.3606 21.575 9.80853 20.7251 8.70433C19.028 6.49956 16.1819 4 12 4Z" />
                        <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" />
                    </g>
                </symbol>

                <symbol id="floo-arrow" viewBox="0 0 24 24">
                    <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M4 12H20M14 18L20 12L14 6"
                    />
                </symbol>
            </svg>

            {/* Background portal */}
            <div className="glow" />

            <svg className="rings" viewBox="0 0 2000 2000" aria-hidden="true">
                <defs>
                    <linearGradient
                        id="floo-arc-gradient"
                        gradientUnits="userSpaceOnUse"
                        x1="300"
                        y1="300"
                        x2="1700"
                        y2="1700"
                    >
                        <stop stopColor={isLight ? "#A67C52" : "#02EEFF"} />
                        <stop offset=".55" stopColor={isLight ? "#DCC6A0" : "#818CF8"} />
                        <stop offset="1" stopColor={isLight ? "#8F6842" : "#4B64BF"} />
                    </linearGradient>
                </defs>

                <circle className="wave" cx="1000" cy="1000" r="300" />
                <circle className="wave wave-b" cx="1000" cy="1000" r="300" />

                {ringSizes.map((radius, index) => {
                    const length = 9 + (index % 3) * 5;
                    const ringStyle: React.CSSProperties & { "--duration"?: string } = {
                        "--duration": `${38 + index * 12}s`,
                        animationDelay: `${-index * 7.3}s`,
                    };

                    return (
                        <React.Fragment key={radius}>
                            <circle className="base" cx="1000" cy="1000" r={radius} />
                            <circle
                                className={`arc ${index % 2 ? "reverse" : ""}`}
                                cx="1000"
                                cy="1000"
                                r={radius}
                                pathLength="100"
                                strokeDasharray={`${length} ${100 - length}`}
                                style={ringStyle}
                            />
                        </React.Fragment>
                    );
                })}
            </svg>

            {/* Header */}
            <header className="top">
                <Link href="/" className="inline-flex items-center gap-2.5 group">
                    <div className="student-brand-logo relative w-9 h-9 rounded-full bg-[#05070d] border border-white/15 overflow-hidden shrink-0">
                        <Image
                            src="/company-logo.png"
                            alt="Project Immortal"
                            fill
                            sizes="36px"
                            className="object-cover scale-[1.22]"
                        />
                    </div>
                    <span className="student-brand-name text-sm font-bold tracking-tight text-white">
                        Project Immortal
                    </span>
                </Link>

                <div className="join">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="student-theme-toggle whitespace-nowrap"
                        aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
                        title={isLight ? "Switch to dark theme" : "Switch to light theme"}
                    >
                        {isLight ? (
                            <Moon className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                            <Sun className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="hidden min-[420px]:inline">
                            {isLight ? "Dark" : "Light"}
                        </span>
                    </button>
                    <Link href="/" className="whitespace-nowrap">
                        <span className="hidden min-[380px]:inline">Back to Studio</span>
                        <span className="min-[380px]:hidden">Back</span>
                        <Icon name="arrow" />
                    </Link>
                </div>
            </header>

            {/* Sign-in form (Email & Password only) */}
            <main className="col">
                <div className="auth-panel rise">
                    <div className="mark-wrap rise" style={{ animationDelay: "0.05s" }}>
                        <Image
                            src="/company-logo.png"
                            alt="Project Immortal"
                            fill
                            sizes="68px"
                            className="object-cover scale-[1.22]"
                            priority
                        />
                    </div>

                    <h1 className="rise" style={{ animationDelay: "0.1s" }}>
                        Student Portal
                    </h1>
                    <p className="sub rise" style={{ animationDelay: "0.15s" }}>
                        Sign in with the email and password sent after your project approval.
                    </p>

                    {prefillNotice && !error && (
                        <div className="student-prefill-banner rise mb-4 flex items-start gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-3 text-xs text-emerald-300 backdrop-blur-md">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>Credentials pre-filled from your approval email — click <strong>Sign in</strong> to continue.</span>
                        </div>
                    )}

                    {error && (
                        <div
                            role="alert"
                            className="student-error-banner rise mb-4 flex items-start gap-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-3 text-xs text-rose-300 backdrop-blur-md"
                        >
                            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5 rise" style={{ animationDelay: "0.2s" }}>
                            <span className="student-field-label block text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400 pl-1">
                                Email Address
                            </span>
                            <label className="field">
                                <Icon name="mail" className="ic" />
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                />
                            </label>
                        </div>

                        <div className="space-y-1.5 rise" style={{ animationDelay: "0.25s" }}>
                            <span className="student-field-label block text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400 pl-1">
                                Password
                            </span>
                            <label className="field">
                                <Icon name="lock" className="ic" />
                                <input
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="student-eye-toggle text-zinc-500 hover:text-cyan-300 transition-colors shrink-0 cursor-pointer flex items-center"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-[18px] h-[18px]" />
                                    ) : (
                                        <Icon name="eye" className="ic" />
                                    )}
                                </button>
                            </label>
                        </div>

                        <button
                            className="primary rise"
                            style={{ animationDelay: "0.3s" }}
                            type="submit"
                            disabled={isSubmitting}
                            onPointerEnter={() => setHovering(true)}
                            onPointerLeave={() => setHovering(false)}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Signing In...</span>
                                </>
                            ) : (
                                <>
                                    <span>Sign in</span>
                                    <Icon name="arrow" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </main>

            {/* Footer */}
            <footer className="foot">
                <span>Use the credentials from your approval email.</span>
                <nav>
                    <Link href="/terms">Terms</Link>
                    <Link href="/privacy-policy">Privacy</Link>
                </nav>
            </footer>
        </div>
    );
};

export const Component = ProSignInAnimation;

