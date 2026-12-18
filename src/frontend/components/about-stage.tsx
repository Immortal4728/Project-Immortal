"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import html2canvas from "html2canvas-pro";
import {
    Github,
    Linkedin,
    ArrowRight,
    ArrowUpRight,
    Mail,
    Phone,
    GraduationCap,
    Briefcase,
    Award,
    Code2,
} from "lucide-react";
import { WebGLShader } from "@/frontend/components/ui/web-gl-shader";

const TOY_SPRING = {
    type: "spring" as const,
    stiffness: 230,
    damping: 14,
    mass: 1.05,
};

const POP_SPRING = {
    type: "spring" as const,
    stiffness: 320,
    damping: 16,
};

const EDUCATION = [
    {
        degree: "B.Tech — Computer Science & Engineering",
        institute: "Sai Tirumala NVR",
        year: "2023–2027",
        score: "6.95 CPI",
    },
    {
        degree: "Intermediate — Physics, Chemistry, & Mathematics",
        institute: "Chaitanya Junior College",
        year: "2021–2023",
        score: "7.05 CPI",
    },
    {
        degree: "SSC",
        institute: "Chaitanya Littles",
        year: "2021",
        score: "10.0 CPI",
    },
];

const EXPERIENCE = [
    {
        role: "Full Stack Web Development Intern",
        company: "Ripan Technologies",
        period: "Apr–May 2025",
        bullets: [
            "Contributed to real-world full-stack application development projects.",
            "Utilized modern web technologies to build and maintain scalable applications.",
            "Collaborated with development teams ensuring quality code contributions.",
        ],
    },
    {
        role: "Java Programming Intern",
        company: "VaultofCodes.in",
        period: "May–Jun 2025",
        bullets: [
            "Completed internship focused on Java programming and application development.",
            "Strengthened debugging and problem-solving skills through coding assignments.",
            "Delivered assigned modules within deadlines maintaining quality standards.",
        ],
    },
];

const SKILL_GROUPS = [
    { label: "Languages", items: "Java, JavaScript, TypeScript, SQL" },
    { label: "Frontend", items: "React, Next.js, Tailwind CSS" },
    { label: "Backend", items: "Node.js, Express.js, Spring, Spring Boot, JPA, JDBC, REST APIs" },
    { label: "Databases", items: "PostgreSQL, Supabase" },
    { label: "Build & Security", items: "Git, GitHub, Maven, JWT Authentication" },
    { label: "Core Concepts", items: "OOP, DSA, Java Collections, JVM Internals, Multithreading, Interfaces" },
];

async function vanishElement(el: HTMLElement | null): Promise<void> {
    if (!el) return;
    try {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const srcCanvas = await html2canvas(el, {
            backgroundColor: null,
            scale: 1,
            logging: false,
            useCORS: true,
        });

        const srcCtx = srcCanvas.getContext("2d");
        if (!srcCtx) {
            el.style.visibility = "hidden";
            return;
        }

        const w = srcCanvas.width;
        const h = srcCanvas.height;
        const imgData = srcCtx.getImageData(0, 0, w, h).data;

        const padTop = 140;
        const padRight = 180;
        const padLeft = 40;
        const padBottom = 40;

        const overlay = document.createElement("canvas");
        overlay.width = Math.ceil(rect.width + padLeft + padRight);
        overlay.height = Math.ceil(rect.height + padTop + padBottom);
        Object.assign(overlay.style, {
            position: "fixed",
            left: `${rect.left - padLeft}px`,
            top: `${rect.top - padTop}px`,
            width: `${overlay.width}px`,
            height: `${overlay.height}px`,
            pointerEvents: "none",
            zIndex: "9999",
        });

        const outCtx = overlay.getContext("2d");
        if (!outCtx) {
            el.style.visibility = "hidden";
            return;
        }

        interface DustPixel {
            x: number;
            y: number;
            r: number;
            g: number;
            b: number;
            a: number;
            vx: number;
            vy: number;
            ax: number;
            ay: number;
            size: number;
            startAt: number;
            life: number;
        }

        const particles: DustPixel[] = [];
        const step = w * h > 160000 ? 4 : 3;

        for (let py = 0; py < h; py += step) {
            for (let px = 0; px < w; px += step) {
                const idx = (py * w + px) * 4;
                const a = imgData[idx + 3];
                if (a < 24) continue;

                const normX = px / w;
                particles.push({
                    x: px + padLeft,
                    y: py + padTop,
                    r: imgData[idx],
                    g: imgData[idx + 1],
                    b: imgData[idx + 2],
                    a: a / 255,
                    vx: (Math.random() - 0.15) * 1.6 + 0.6,
                    vy: -(0.5 + Math.random() * 1.8),
                    ax: 0.03 + Math.random() * 0.04,
                    ay: -(0.02 + Math.random() * 0.03),
                    size: step === 4 ? 2.4 : 2.0,
                    startAt: normX * 520 + Math.random() * 240,
                    life: 850 + Math.random() * 650,
                });
            }
        }

        document.body.appendChild(overlay);
        el.style.visibility = "hidden";

        const startTime = performance.now();

        const renderFrame = (now: number) => {
            const elapsed = now - startTime;
            outCtx.clearRect(0, 0, overlay.width, overlay.height);
            let alive = 0;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                const dt = elapsed - p.startAt;

                if (dt < 0) {
                    outCtx.fillStyle = `rgba(${p.r},${p.g},${p.b},${p.a})`;
                    outCtx.fillRect(p.x, p.y, p.size, p.size);
                    alive++;
                    continue;
                }

                if (dt < p.life) {
                    const progress = dt / p.life;
                    const t = dt / 16.67;
                    const x = p.x + p.vx * t + 0.5 * p.ax * t * t * 0.15;
                    const y = p.y + p.vy * t + 0.5 * p.ay * t * t * 0.15;
                    const alpha = p.a * (1 - progress * progress);
                    const sz = Math.max(0.8, p.size * (1 - progress * 0.45));

                    outCtx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha.toFixed(3)})`;
                    outCtx.fillRect(x, y, sz, sz);
                    alive++;
                }
            }

            if (alive > 0) {
                requestAnimationFrame(renderFrame);
            } else {
                overlay.remove();
            }
        };

        requestAnimationFrame(renderFrame);
    } catch (err) {
        console.warn("Vanish effect skipped:", err);
        el.style.opacity = "0";
    }
}

function TypewriterText({
    text,
    delay = 0,
    speed = 18,
    className = "",
    showCursor = false,
}: {
    text: string;
    delay?: number;
    speed?: number;
    className?: string;
    showCursor?: boolean;
}) {
    const [count, setCount] = useState(0);
    const [started, setStarted] = useState(false);

    useEffect(() => {
        setCount(0);
        setStarted(false);
        let interval: ReturnType<typeof setInterval>;

        const timer = setTimeout(() => {
            setStarted(true);
            let i = 0;
            interval = setInterval(() => {
                i++;
                setCount(i);
                if (i >= text.length) clearInterval(interval);
            }, speed);
        }, delay);

        return () => {
            clearTimeout(timer);
            if (interval) clearInterval(interval);
        };
    }, [text, delay, speed]);

    const done = count >= text.length;

    return (
        <span className={className}>
            {text.slice(0, count)}
            {showCursor && started && !done && (
                <span className="inline-block w-[2px] h-[0.9em] bg-white align-middle ml-0.5 animate-pulse" />
            )}
        </span>
    );
}

export default function AboutStage({
    editorialFontClass,
    autographFontClass,
}: {
    editorialFontClass: string;
    autographFontClass: string;
}) {
    const [dossierOpen, setDossierOpen] = useState(false);
    const [isSnapping, setIsSnapping] = useState(false);

    const topPillRef = useRef<HTMLDivElement>(null);
    const headerRef = useRef<HTMLDivElement>(null);
    const leftColRef = useRef<HTMLDivElement>(null);
    const rightColRef = useRef<HTMLDivElement>(null);

    const skills = ["Founder", "Java & DSA", "Spring Boot", "Full-Stack"];

    const handleToggleDossier = async () => {
        if (isSnapping) return;

        if (!dossierOpen) {
            setIsSnapping(true);
            await Promise.all([
                vanishElement(topPillRef.current),
                vanishElement(headerRef.current),
                vanishElement(leftColRef.current),
                vanishElement(rightColRef.current),
            ]);
            setTimeout(() => {
                setDossierOpen(true);
                setIsSnapping(false);
            }, 850);
        } else {
            setDossierOpen(false);
        }
    };

    const PortraitCard = ({ large = false }: { large?: boolean }) => (
        <motion.div
            layoutId="founder-portrait"
            onClick={handleToggleDossier}
            whileHover={{ y: -6, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 90, damping: 20, mass: 1.3 }}
            className={`relative group cursor-pointer w-full ${large ? "max-w-[235px] sm:max-w-[360px] lg:max-w-[430px]" : "max-w-[235px] sm:max-w-[330px]"}`}
        >
            {/* Hover & Ambient Rim Glow */}
            <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-tr from-white/25 via-white/10 to-white/25 blur-md opacity-45 sm:opacity-35 animate-pulse sm:animate-none group-hover:opacity-80 transition-opacity duration-500 pointer-events-none" />

            <div className="relative h-full rounded-2xl bg-zinc-950/90 border border-white/15 group-hover:border-white/40 p-2.5 sm:p-3 pb-3 sm:pb-4 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.85)] flex flex-col transition-colors duration-300">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                    <Image
                        src="/04.jpeg"
                        alt="Rishi Chowdary"
                        fill
                        sizes="(max-width: 768px) 100vw, 440px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        priority
                    />

                    <motion.span
                        initial={{ clipPath: "inset(-35% 100% -25% -10%)", opacity: 0.2 }}
                        animate={{ clipPath: "inset(-35% -10% -25% -10%)", opacity: 1 }}
                        transition={{ duration: 2.1, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className={`${autographFontClass} absolute bottom-1 right-2 sm:right-3 text-3xl sm:text-4xl text-amber-200/95 -rotate-3 pointer-events-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] px-2 py-1.5 sm:py-2`}
                    >
                        Rishi Chowdary
                    </motion.span>
                </div>

                <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between px-1">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                        Founder &amp; Developer
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                        CSE &apos;27
                    </span>
                </div>
            </div>
        </motion.div>
    );

    return (
        <div className="bg-transparent text-white min-h-screen pt-24 sm:pt-28 pb-12 sm:pb-16 px-4 md:px-8 font-sans relative overflow-x-clip flex flex-col justify-center selection:bg-white selection:text-black">
            <WebGLShader />

            {/* Deep Obsidian Vignette for High Contrast */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_50%,rgba(5,5,7,0.45)_0%,rgba(3,3,5,0.88)_100%)]" />

            <div className={`mx-auto w-full relative z-10 transition-all duration-500 ${dossierOpen ? "max-w-[1400px] px-0 sm:px-2" : "max-w-6xl lg:scale-95"}`}>
                <AnimatePresence mode="wait">
                    {!dossierOpen ? (
                        <div key="overview-stage">
                            {/* ════════════════ TOP META ROW ════════════════ */}
                            <motion.div
                                ref={topPillRef}
                                initial={{ opacity: 0, y: -140, rotate: -6 }}
                                animate={{ opacity: 1, y: 0, rotate: 0 }}
                                transition={{ ...TOY_SPRING, delay: 0.08 }}
                                className="flex justify-center mb-5 sm:mb-6"
                            >
                                <span className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-xl px-3 sm:px-4 py-1 sm:py-1.5 text-[9px] sm:text-[11px] font-mono tracking-[0.12em] sm:tracking-[0.18em] text-zinc-300 uppercase whitespace-nowrap">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/80 shrink-0" />
                                    Founder Edition · CSE &apos;27 · Immortal
                                </span>
                            </motion.div>

                            {/* ════════════════ EDITORIAL HEADER + AUTOGRAPH SIGNATURE ════════════════ */}
                            <div
                                ref={headerRef}
                                className="text-center mb-7 sm:mb-10 relative select-none"
                            >
                                <div className="inline-block relative max-w-full">
                                    <motion.h1
                                        initial={{ opacity: 0, y: -180, scale: 1.08, rotate: -2 }}
                                        animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                                        transition={{ ...TOY_SPRING, delay: 0.78 }}
                                        className={`${editorialFontClass} text-[2.6rem] sm:text-7xl md:text-8xl font-bold tracking-tight leading-none text-white whitespace-nowrap`}
                                    >
                                        Rishi Chowdary
                                    </motion.h1>

                                    <div className="relative -mt-2.5 sm:-mt-6 flex flex-col items-end pr-1 sm:pr-4">
                                        <motion.span
                                            initial={{ clipPath: "inset(-35% 100% -25% -10%)", opacity: 0.2 }}
                                            animate={{ clipPath: "inset(-35% -10% -25% -10%)", opacity: 1 }}
                                            transition={{ duration: 2.4, delay: 1.0, ease: [0.22, 1, 0.36, 1] }}
                                            className={`${autographFontClass} text-3xl sm:text-6xl text-amber-200/95 -rotate-3 tracking-wide drop-shadow-[0_4px_24px_rgba(251,191,36,0.22)] px-2 sm:px-3 py-1.5 sm:py-2`}
                                        >
                                            K. Rishi Chowdary
                                        </motion.span>
                                        <svg
                                            viewBox="0 0 260 18"
                                            fill="none"
                                            className="w-36 sm:w-60 -mt-3 sm:-mt-4 text-amber-300/55"
                                            aria-hidden="true"
                                        >
                                            <motion.path
                                                d="M4 13 C 65 4, 155 3, 256 9"
                                                stroke="currentColor"
                                                strokeWidth="1.4"
                                                strokeLinecap="round"
                                                initial={{ pathLength: 0, opacity: 0 }}
                                                animate={{ pathLength: 1, opacity: 1 }}
                                                transition={{ duration: 1.0, delay: 2.85, ease: "easeOut" }}
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* ════════════════ 3-COLUMN MONOCHROME EDITORIAL LAYOUT ════════════════ */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
                                {/* ── LEFT COLUMN ── */}
                                <div
                                    ref={leftColRef}
                                    className="lg:col-span-4 flex flex-col justify-between gap-3.5 sm:gap-4 order-2 lg:order-1"
                                >
                                    <motion.div
                                        initial={{ opacity: 0, y: -260, rotate: -6 }}
                                        animate={{ opacity: 1, y: 0, rotate: 0 }}
                                        transition={{ ...TOY_SPRING, delay: 0.34 }}
                                        className="flex-1 rounded-xl sm:rounded-2xl bg-[#08090e]/80 border border-white/10 backdrop-blur-xl p-4 sm:p-7 flex flex-col justify-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                                    >
                                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-400 mb-2 sm:mb-3 block">
                                            01 / Founder
                                        </span>
                                        <h2 className="text-xl sm:text-3xl font-bold tracking-tight leading-[1.15] text-white mb-2 sm:mb-4 font-[family-name:var(--font-heading)]">
                                            Architecting
                                            <span className="block text-zinc-400">
                                                Project Immortal.
                                            </span>
                                        </h2>
                                        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-[family-name:var(--font-body)]">
                                            Founder &amp; Lead Full-Stack Developer building modern project workflow systems with Java, Spring Boot, Next.js &amp; PostgreSQL.
                                        </p>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, y: -120, rotate: 4 }}
                                        animate={{ opacity: 1, y: 0, rotate: 0 }}
                                        transition={{ ...TOY_SPRING, delay: 0.54 }}
                                        className="flex flex-wrap sm:flex-nowrap gap-2.5 sm:gap-3"
                                    >
                                        <Link
                                            href="/projects"
                                            className="flex-1 min-w-[140px] min-h-[44px] sm:min-h-0 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs sm:text-sm px-4 sm:px-6 py-3 sm:py-3.5 shadow-[0_0_30px_rgba(255,255,255,0.16)] transition-all flex items-center justify-center gap-2 group"
                                        >
                                            <span>See Projects</span>
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                        </Link>
                                        <a
                                            href="https://github.com/immortal4728"
                                            target="_blank"
                                            rel="noreferrer"
                                            className="min-h-[44px] sm:min-h-0 flex-1 sm:flex-none rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 hover:border-white/30 backdrop-blur-xl text-white font-semibold text-xs sm:text-sm px-5 sm:px-6 py-3 sm:py-3.5 transition-all flex items-center justify-center gap-2 shrink-0"
                                        >
                                            <Github className="w-4 h-4 text-zinc-300" />
                                            <span>GitHub</span>
                                        </a>
                                    </motion.div>
                                </div>

                                {/* ── CENTER COLUMN: Interactive Portrait ── */}
                                <motion.div
                                    initial={{ opacity: 0, y: -340, rotate: 7, scale: 0.92 }}
                                    animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                                    transition={{ ...TOY_SPRING, delay: 0.18 }}
                                    className="lg:col-span-4 flex justify-center order-1 lg:order-2"
                                >
                                    <PortraitCard />
                                </motion.div>

                                {/* ── RIGHT COLUMN ── */}
                                <div
                                    ref={rightColRef}
                                    className="lg:col-span-4 flex flex-col justify-between gap-3.5 sm:gap-4 order-3"
                                >
                                    <motion.div
                                        initial={{ opacity: 0, y: -260, rotate: 6 }}
                                        animate={{ opacity: 1, y: 0, rotate: 0 }}
                                        transition={{ ...TOY_SPRING, delay: 0.44 }}
                                        className="flex-1 rounded-xl sm:rounded-2xl bg-[#08090e]/80 border border-white/10 backdrop-blur-xl p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                                    >
                                        <div>
                                            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-zinc-400 mb-1.5 sm:mb-2.5 block">
                                                02 / Engineering Focus
                                            </span>
                                            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-[family-name:var(--font-body)]">
                                                Designing production backend architectures, multi-portal student &amp; developer systems, and resilient cloud platforms.
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                                            {skills.map((label, idx) => (
                                                <motion.div
                                                    key={label}
                                                    initial={{ opacity: 0, y: -40, scale: 0.85, rotate: idx % 2 === 0 ? -5 : 5 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                                                    transition={{ ...POP_SPRING, delay: 0.6 + idx * 0.06 }}
                                                    className="border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl px-2.5 sm:px-3 py-2 sm:py-2.5 text-center text-[10px] sm:text-[11px] font-mono font-medium uppercase tracking-wider text-zinc-200 transition-colors"
                                                >
                                                    {label}
                                                </motion.div>
                                            ))}
                                        </div>

                                        <div className="rounded-xl bg-amber-300/[0.04] border border-amber-300/15 px-3.5 sm:px-4 py-2.5 sm:py-3">
                                            <p className="text-xs font-mono leading-relaxed text-zinc-300">
                                                <span className="text-amber-200 font-semibold uppercase mr-1.5">Now:</span>
                                                Scaling Project Immortal &amp; backend microservices.
                                            </p>
                                        </div>
                                    </motion.div>

                                    <motion.a
                                        initial={{ opacity: 0, y: -120, rotate: -4 }}
                                        animate={{ opacity: 1, y: 0, rotate: 0 }}
                                        transition={{ ...TOY_SPRING, delay: 0.66 }}
                                        href="https://www.linkedin.com/in/immortal4728/"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="rounded-full bg-white/[0.05] hover:bg-white/[0.11] border border-white/15 hover:border-white/30 backdrop-blur-xl text-white font-semibold text-xs sm:text-sm px-5 sm:px-6 py-3 sm:py-3.5 transition-all flex items-center justify-center gap-2 group"
                                    >
                                        <Linkedin className="w-4 h-4 text-zinc-300" />
                                        <span>LinkedIn Profile</span>
                                        <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                                    </motion.a>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* ════════════════ SNAP EXPANDED RESUME DOSSIER VIEW ════════════════ */
                        <motion.div
                            key="dossier-stage"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6 }}
                            className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start"
                        >
                            {/* Left: Big Portrait Fixed/Sticky on Screen While Right Side Scrolls */}
                            <div className="lg:col-span-4 flex flex-col items-center lg:items-start lg:sticky lg:top-24 self-start">
                                <PortraitCard large />
                            </div>

                            {/* Right: Wide Scrolling Resume Details with Typing Effect */}
                            <div className="lg:col-span-8 space-y-4 sm:space-y-5">
                                {/* Header & Contact */}
                                <motion.div
                                    initial={{ opacity: 0, x: 50, filter: "blur(8px)" }}
                                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                                    transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                                    className="rounded-2xl bg-[#08090e]/85 border border-white/10 backdrop-blur-xl p-4 sm:p-6"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-4">
                                        <div>
                                            <span className="text-[10px] font-mono uppercase tracking-[0.18em] sm:tracking-[0.22em] text-zinc-400 block mb-1">
                                                <TypewriterText
                                                    text="Final Year CSE Student · Sai Tirumala NVR"
                                                    delay={550}
                                                    speed={22}
                                                    showCursor
                                                />
                                            </span>
                                            <h2 className={`${editorialFontClass} text-3xl sm:text-5xl font-bold text-white tracking-tight`}>
                                                <TypewriterText text="K Rishi Chowdary" delay={750} speed={35} showCursor />
                                            </h2>
                                        </div>
                                        <motion.span
                                            initial={{ clipPath: "inset(-35% 100% -25% -10%)", opacity: 0.2 }}
                                            animate={{ clipPath: "inset(-35% -10% -25% -10%)", opacity: 1 }}
                                            transition={{ duration: 2.1, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
                                            className={`${autographFontClass} text-2xl sm:text-3xl text-amber-200/90 -rotate-2 px-2 sm:px-3 py-1 sm:py-2`}
                                        >
                                            K. Rishi Chowdary
                                        </motion.span>
                                    </div>

                                    <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-white/10 flex flex-wrap gap-x-4 sm:gap-x-5 gap-y-2 text-[11px] sm:text-xs font-mono text-zinc-300">
                                        <a href="mailto:rishichowdary2099@gmail.com" className="inline-flex items-center gap-1.5 hover:text-white transition-colors break-all sm:break-normal">
                                            <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                            <TypewriterText text="rishichowdary2099@gmail.com" delay={1100} speed={18} />
                                        </a>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                            <TypewriterText text="+91-8328465473" delay={1350} speed={20} />
                                        </span>
                                        <a
                                            href="https://github.com/Immortal4728"
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                                        >
                                            <Github className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                            <TypewriterText text="github.com/Immortal4728" delay={1550} speed={18} />
                                        </a>
                                    </div>
                                </motion.div>

                                {/* Work Experience */}
                                <motion.div
                                    initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                                    className="rounded-xl sm:rounded-2xl bg-[#08090e]/85 border border-white/10 backdrop-blur-xl p-4 sm:p-6 space-y-3 sm:space-y-4"
                                >
                                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-zinc-300">
                                        <Briefcase className="w-4 h-4 text-zinc-400" /> Work Experience
                                    </div>
                                    <div className="grid grid-cols-1 gap-4">
                                        {EXPERIENCE.map((exp, expIdx) => (
                                            <div key={exp.company} className="rounded-xl bg-white/[0.03] border border-white/10 p-4 space-y-2">
                                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-2">
                                                    <div>
                                                        <h3 className="text-sm font-bold text-white">
                                                            <TypewriterText text={exp.role} delay={1100 + expIdx * 350} speed={20} />
                                                        </h3>
                                                        <p className="text-xs font-mono text-zinc-300">{exp.company}</p>
                                                    </div>
                                                    <span className="text-[10px] font-mono text-zinc-400 shrink-0">{exp.period}</span>
                                                </div>
                                                <ul className="space-y-1 text-xs text-zinc-400 list-disc list-inside leading-relaxed">
                                                    {exp.bullets.map((b, bIdx) => (
                                                        <li key={b}>
                                                            <TypewriterText
                                                                text={b}
                                                                delay={1350 + expIdx * 350 + bIdx * 180}
                                                                speed={10}
                                                            />
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>

                                {/* Education */}
                                <motion.div
                                    initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                                    className="rounded-xl sm:rounded-2xl bg-[#08090e]/85 border border-white/10 backdrop-blur-xl p-4 sm:p-6 space-y-3"
                                >
                                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-zinc-300">
                                        <GraduationCap className="w-4 h-4 text-zinc-400" /> Education
                                    </div>
                                    <div className="space-y-2.5">
                                        {EDUCATION.map((edu, eduIdx) => (
                                            <div key={edu.degree} className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3 border-b border-white/5 pb-2.5 last:border-0 last:pb-0">
                                                <div>
                                                    <p className="text-xs font-semibold text-white">
                                                        <TypewriterText text={edu.degree} delay={1500 + eduIdx * 200} speed={16} />
                                                    </p>
                                                    <p className="text-[11px] text-zinc-400">{edu.institute} · {edu.year}</p>
                                                </div>
                                                <span className="text-[11px] font-mono text-zinc-200 shrink-0">{edu.score}</span>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>

                                {/* Certifications */}
                                <motion.div
                                    initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                                    className="rounded-xl sm:rounded-2xl bg-[#08090e]/85 border border-white/10 backdrop-blur-xl p-4 sm:p-6 space-y-3"
                                >
                                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-zinc-300">
                                        <Award className="w-4 h-4 text-zinc-400" /> Certifications
                                    </div>
                                    <ul className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                                        <li className="rounded-lg bg-white/[0.03] border border-white/10 p-3">
                                            <TypewriterText
                                                text="Full Stack Web Development Internship Certificate – Ripan Technologies"
                                                delay={1750}
                                                speed={14}
                                            />
                                        </li>
                                        <li className="rounded-lg bg-white/[0.03] border border-white/10 p-3">
                                            <TypewriterText
                                                text="Java Programming Internship Certificate – VaultofCodes"
                                                delay={1950}
                                                speed={14}
                                            />
                                        </li>
                                    </ul>
                                </motion.div>

                                {/* Technical Skills */}
                                <motion.div
                                    initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                                    className="rounded-xl sm:rounded-2xl bg-[#08090e]/85 border border-white/10 backdrop-blur-xl p-4 sm:p-6 space-y-3"
                                >
                                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-zinc-300">
                                        <Code2 className="w-4 h-4 text-zinc-400" /> Technical Skills
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                        {SKILL_GROUPS.map((g, gIdx) => (
                                            <div key={g.label} className="rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3">
                                                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 block mb-1">
                                                    {g.label}
                                                </span>
                                                <TypewriterText
                                                    text={g.items}
                                                    delay={2050 + gIdx * 150}
                                                    speed={12}
                                                    className="text-zinc-300 leading-relaxed"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
