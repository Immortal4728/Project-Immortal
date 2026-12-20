"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/* ================= MAGNETIC BUTTON ================= */

const MagneticButton = ({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouse = (e: React.MouseEvent) => {
        if (!ref.current) return;
        const { clientX, clientY } = e;
        const { width, height, left, top } = ref.current.getBoundingClientRect();
        const x = clientX - (left + width / 2);
        const y = clientY - (top + height / 2);
        setPosition({ x: x * 0.3, y: y * 0.3 });
    };

    const reset = () => setPosition({ x: 0, y: 0 });

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouse}
            onMouseLeave={reset}
            animate={{ x: position.x, y: position.y }}
            transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

/* ================= HERO ================= */

export function Web3HeroAnimated() {
    const typeText = "We engineer software that survives reality.";
    const [displayText, setDisplayText] = useState("");

    useEffect(() => {
        let i = 0;
        let interval: ReturnType<typeof setInterval>;

        const startTimeout = setTimeout(() => {
            interval = setInterval(() => {
                setDisplayText(typeText.slice(0, i + 1));
                i++;
                if (i === typeText.length) clearInterval(interval);
            }, 80);
        }, 400);

        return () => {
            clearTimeout(startTimeout);
            if (interval) clearInterval(interval);
        };
    }, []);

    const pillars = [92, 84, 78, 70, 62, 54, 46, 34, 18, 34, 46, 54, 62, 70, 78, 84, 92];
    const [isMounted, setIsMounted] = useState(false);
    const heroRef = useRef<HTMLElement>(null);

    const mouseX = useSpring(0, { stiffness: 50, damping: 20 });
    const mouseY = useSpring(0, { stiffness: 50, damping: 20 });

    const { scrollY } = useScroll();
    const yParallax = useTransform(scrollY, [0, 800], [0, 250]);
    const opacityParallax = useTransform(scrollY, [0, 500], [1, 0]);

    useEffect(() => {
        const timer = setTimeout(() => setIsMounted(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!heroRef.current) return;
            const { width, height } = heroRef.current.getBoundingClientRect();
            const x = (e.clientX - width / 2) / width;
            const y = (e.clientY - height / 2) / height;
            mouseX.set(x * 12);
            mouseY.set(y * 12);
        };
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [mouseX, mouseY]);

    return (
        <section
            ref={heroRef}
            className="relative min-h-[100dvh] md:h-screen overflow-hidden bg-transparent text-white font-[family-name:var(--font-heading)]"
        >
            {/* ================= HERO CONTENT ================= */}
            <motion.div
                style={{ y: yParallax, opacity: opacityParallax }}
                className="relative z-10 mx-auto max-w-5xl text-center px-4 sm:px-6 pt-24 pb-24 sm:pt-32 sm:pb-48 min-h-[100dvh] md:h-full flex flex-col justify-center"
            >
                <motion.div
                    style={{ x: mouseX, y: mouseY }}
                    className="flex flex-col items-center gap-4 sm:gap-6"
                >
                    {/* Live Dot Tag + Meet the Founder */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-full"
                    >
                        <Link
                            href="/about"
                            className="group relative inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-2 gap-y-1 sm:gap-3 rounded-full bg-white/[0.05] px-3 sm:px-4 py-1.5 text-[10px] min-[360px]:text-[11px] sm:text-xs font-medium tracking-wide text-zinc-200 ring-1 ring-white/15 backdrop-blur-xl hover:bg-white/[0.09] hover:ring-white/25 transition-all duration-300 font-[family-name:var(--font-body)] sm:whitespace-nowrap max-w-full"
                        >
                            <span className="relative flex h-2 w-2 shrink-0">
                                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                            </span>
                            <span>Project Immortal Studio</span>
                            <span className="h-3 w-px bg-white/15 shrink-0" />
                            <span className="text-zinc-400 group-hover:text-white transition-colors inline-flex items-center gap-1">
                                Meet the Founder
                                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                            </span>
                        </Link>
                    </motion.div>

                    <h1 className="text-[1.68rem] min-[360px]:text-[1.9rem] sm:text-5xl md:text-7xl lg:text-8xl font-bold tracking-[-0.02em] leading-[1.08] sm:leading-[1.02] bg-gradient-to-br from-white via-gray-100 to-gray-300 bg-clip-text text-transparent min-h-[72px] sm:min-h-[120px] md:min-h-[144px] lg:min-h-[196px]">
                        {displayText.substring(0, 20)}
                        <br />
                        <span className="bg-gradient-to-r from-gray-400 via-gray-300 to-gray-500 bg-clip-text text-transparent">
                            {displayText.substring(21)}
                        </span>
                    </h1>

                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 1.4 }}
                        className="mx-auto max-w-2xl text-white/60 text-[15px] sm:text-lg md:text-xl font-[family-name:var(--font-body)] leading-relaxed px-1 sm:px-0"
                    >
                        Turning capstones into production systems, demonstrating deep technical architecture, and shipping scalable foundations for serious founders.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 1.6 }}
                        className="mt-3 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-5 w-full max-w-[270px] sm:max-w-none sm:w-auto px-2 sm:px-0"
                    >
                        <MagneticButton className="w-full sm:w-auto">
                            <Link
                                href="/start-project"
                                className="group relative w-full sm:w-auto text-center rounded-full sm:rounded-[2rem] bg-white px-5 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-bold text-black hover:bg-zinc-200 transition shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_50px_rgba(255,255,255,0.35)] active:scale-95 inline-flex items-center justify-center sm:inline-block transform transition-all duration-300 whitespace-nowrap"
                            >
                                Start Your Project
                            </Link>
                        </MagneticButton>

                        <MagneticButton className="w-full sm:w-auto">
                            <Link
                                href="/our-works"
                                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full sm:rounded-[2rem] border border-white/15 bg-white/[0.04] px-5 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-bold text-white hover:bg-white/[0.09] hover:border-white/30 backdrop-blur-xl active:scale-95 transition-all duration-300 shadow-xl shadow-transparent hover:shadow-white/5 whitespace-nowrap"
                            >
                                <span>Our Works</span>
                                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                            </Link>
                        </MagneticButton>

                        <MagneticButton className="w-full sm:w-auto">
                            <Link
                                href="/client-works"
                                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full sm:rounded-[2rem] border border-white/15 bg-white/[0.04] px-5 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base font-bold text-white hover:bg-white/[0.09] hover:border-white/30 backdrop-blur-xl active:scale-95 transition-all duration-300 shadow-xl shadow-transparent hover:shadow-white/5 whitespace-nowrap"
                            >
                                <span>Client Works</span>
                                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                            </Link>
                        </MagneticButton>
                    </motion.div>
                </motion.div>
            </motion.div>

            {/* ================= SCROLL INDICATOR ================= */}
            <motion.div
                style={{ opacity: opacityParallax }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0, duration: 0.8 }}
                className="pointer-events-none absolute bottom-4 sm:bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
            >
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-500">
                    Scroll
                </span>
                <div className="w-px h-7 bg-white/10 overflow-hidden relative">
                    <motion.div
                        animate={{ y: ["-100%", "200%"] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                        className="w-full h-1/2 bg-gradient-to-b from-transparent via-white/80 to-transparent"
                    />
                </div>
            </motion.div>

            {/* ================= PILLARS ================= */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38vh] sm:h-[54vh]">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/90 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex h-full items-end gap-[1px]">
                    {pillars.map((h, i) => (
                        <div
                            key={i}
                            className="flex-1 bg-gradient-to-t from-white/10 to-transparent transition-all duration-1000"
                            style={{
                                height: isMounted ? `${h}%` : "0%",
                                transitionDelay: `${Math.abs(i - 8) * 60}ms`,
                            }}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
