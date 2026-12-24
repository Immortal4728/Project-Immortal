"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Space_Grotesk } from "next/font/google";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import { WebGLShader } from "@/frontend/components/ui/web-gl-shader";

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    weight: "700",
});

export interface NotableProject {
    index: string;
    title: string;
    category: string;
    description: string;
    tech: string[];
    image?: string;
    liveUrl?: string;
    githubUrl?: string;
    dev?: string;
    devGithub?: string;
    devProfileUrl?: string;
}

export const ourWorks: NotableProject[] = [
    {
        index: "01",
        title: "ECLIPSE",
        category: "ANDROID MUSIC APP",
        description:
            "A sleek Android music streaming and discovery app featuring Top Charts, session history, offline downloads, and a modern dark-mode Now Playing experience.",
        tech: ["ANDROID", "KOTLIN", "MUSIC STREAMING", "MOBILE APP"],
        image: "/projects/eclipse.jpg",
        liveUrl: "https://github.com/Immortal4728/ECLIPSE",
        dev: "K.Rishi Chowdary",
        devGithub: "Immortal4728",
        devProfileUrl: "/about",
    },
    {
        index: "02",
        title: "CVFolioX",
        category: "CAREER & PORTFOLIO PLATFORM",
        description:
            "Online career platform featuring an ATS-friendly Resume Builder and a React theme-based Portfolio Builder to help students, job seekers, and developers launch recruiter-ready profiles.",
        tech: ["REACT", "TYPESCRIPT", "TAILWINDCSS", "ATS RESUME"],
        image: "/projects/cvfoliox.jpg",
        liveUrl: "https://cvfoliox.in/",
        dev: "Bharath Thommandru",
        devGithub: "bharath-dev8668",
        devProfileUrl: "/team/bharath",
    },
    {
        index: "03",
        title: "Hush Chatrooms",
        category: "REAL-TIME MESSAGING",
        description:
            "Real-time anonymous and room-based chat application built for instant, low-latency conversations with clean ephemeral rooms.",
        tech: ["NEXT.JS", "WEBSOCKETS", "REALTIME", "TAILWINDCSS"],
        image: "/projects/hush.jpg",
        liveUrl: "https://hush-chatrooms.vercel.app/",
        dev: "K.Rishi Chowdary",
        devGithub: "Immortal4728",
        devProfileUrl: "/about",
    },
    {
        index: "04",
        title: "JNTUK Student Library",
        category: "WEB PORTAL & RESOURCE ENGINE",
        description:
            "A digital library workspace and catalog directory designed for JNTUK students. Enables searchable book index lookups, booking requests, and administrative asset auditing.",
        tech: ["NEXT.JS", "REACT", "TAILWINDCSS", "FIREBASE", "DBMS"],
        image: "/projects/jntuk-library.jpg",
        liveUrl: "https://jntuk-student-library.vercel.app/",
        dev: "K.Rishi Chowdary",
        devGithub: "Immortal4728",
        devProfileUrl: "/about",
    },
    {
        index: "05",
        title: "SmartCalc",
        category: "JNTUK SGPA & CGPA CALCULATOR",
        description:
            "Instant academic grade calculator supporting JNTUK R18, R19, R20, and R23 regulations to track SGPA, CGPA, and overall performance.",
        tech: ["REACT", "JAVASCRIPT", "TAILWINDCSS", "JNTUK"],
        image: "/projects/smartcalc.jpg",
        liveUrl: "https://jntuk-smartcalc.vercel.app/",
        dev: "Bharath Thommandru",
        devGithub: "bharath-dev8668",
        devProfileUrl: "/team/bharath",
    },
];

export const clientWorks: NotableProject[] = [
    {
        index: "01",
        title: "LoginKeep",
        category: "AUTH & SESSION UTILITY",
        description:
            "Lightweight authentication and credential-keeping web app designed for fast, secure access and clean session management.",
        tech: ["NEXT.JS", "AUTH", "TYPESCRIPT", "TAILWINDCSS"],
        image: "/projects/loginkeep.jpg",
        liveUrl: "https://login-keep.vercel.app/",
        githubUrl: "https://github.com/servicorex/login-keep",
    },
    {
        index: "02",
        title: "Rishi Chowdary Portfolio",
        category: "PERSONAL PORTFOLIO",
        description:
            "Personal developer portfolio showcasing engineering architecture, skills, experience, and featured full-stack systems.",
        tech: ["NEXT.JS", "FRAMER MOTION", "TAILWINDCSS"],
        image: "/projects/rishi-portfolio.jpg",
        liveUrl: "https://rishi-chowdary.vercel.app/",
    },
    {
        index: "03",
        title: "Bharath Thommandru Portfolio",
        category: "DEVELOPER PORTFOLIO",
        description:
            "Full-stack developer portfolio featuring AI-powered SaaS products, CVFolioX highlight, education, skills, and interactive 3D-inspired visuals.",
        tech: ["REACT", "FULL-STACK", "AI SAAS", "PORTFOLIO"],
        image: "/projects/bharath-portfolio.jpg",
        liveUrl: "https://bharaththommandru.is-a.dev/",
    },
    {
        index: "04",
        title: "Dr. Kuppani Sathish Portfolio",
        category: "ACADEMIC PORTFOLIO",
        description:
            "Editorial academic portfolio for Dr. Kuppani Sathish, Professor & Head of CSE at Tirumala Engineering College, showcasing 20+ years of teaching, 40+ scholarly papers, 9+ patents, and monographs.",
        tech: ["NEXT.JS", "REACT", "TAILWINDCSS", "PORTFOLIO"],
        image: "/projects/kuppani-sathish.jpg",
        liveUrl: "https://drkuppani-sathish.vercel.app/",
    },
    {
        index: "05",
        title: "Dr. Koppula China Busi Portfolio",
        category: "ACADEMIC PORTFOLIO",
        description:
            "Personal academic portfolio for Dr. Koppula China Busi, Professor of Computer Science & Engineering, showcasing research, publications, education, and teaching experience.",
        tech: ["NEXT.JS", "REACT", "TAILWINDCSS", "PORTFOLIO"],
        image: "/projects/kcb-portfolio.jpg",
        liveUrl: "https://kcb-portifolio.vercel.app/",
    },
    {
        index: "06",
        title: "KORDEX AI",
        category: "AI CODING ASSISTANT",
        description:
            "AI-powered coding assistant built with Llama 3.3 to write, debug, refactor code, generate UI components, and streamline developer workflows.",
        tech: ["NEXT.JS", "LLAMA 3.3", "AI", "TAILWINDCSS"],
        image: "/projects/kordex-ai.jpg",
        liveUrl: "https://kordex-ai.vercel.app/",
    },
    {
        index: "07",
        title: "AnimeOn",
        category: "MEDIA & STREAMING UI",
        description:
            "Sleek anime discovery and streaming interface featuring curated lists, fast search, and responsive dark-mode layouts.",
        tech: ["REACT", "NEXT.JS", "REST APIS", "TAILWINDCSS"],
        image: "/projects/animeon.jpg",
        liveUrl: "https://anime-on-kappa.vercel.app/",
        githubUrl: "https://github.com/Immortal4728/AnimeOn",
    },
    {
        index: "08",
        title: "AtlasKV",
        category: "DISTRIBUTED KEY-VALUE STORE",
        description:
            "High-performance key-value storage engine with clean architecture, fast in-memory/persistent lookups, and a modern interactive web interface.",
        tech: ["TYPESCRIPT", "NEXT.JS", "SYSTEMS", "STORAGE"],
        image: "/projects/atlaskv.jpg",
        liveUrl: "https://atlas-kv.vercel.app/",
        githubUrl: "https://github.com/Immortal4728/AtlasKV",
    },
    {
        index: "09",
        title: "FarmLink Supply Chain",
        category: "B2B AGRI-TECH PLATFORM",
        description:
            "A supply chain listing directory connecting farmers with wholesale agricultural buyers. Integrates real-time crop pricing trackers, secure catalogs, and direct inquiry channels.",
        tech: ["REACT.JS", "TAILWINDCSS", "NODE.JS", "REST APIS", "POSTGRESQL"],
        image: "/projects/farmlink.jpg",
        liveUrl: "https://farmlink-portfolio.vercel.app/",
        githubUrl: "https://github.com/Immortal4728/farmlink-portfolio",
    },
    {
        index: "10",
        title: "DSA Sheet by Conan",
        category: "ALGORITHMS & SDE-1 PREP",
        description:
            "Curated LeetCode DSA sheet from basic to advanced patterns, structured specifically to crack SDE-1 coding interviews.",
        tech: ["JAVA", "LEETCODE", "DSA", "SDE-1"],
        image: "/projects/dsa-sheet.jpg",
        githubUrl: "https://github.com/Immortal4728/DSA-Sheet-by-conan",
    },
    {
        index: "11",
        title: "Noir Café",
        category: "PREMIUM CAFÉ WEBSITE",
        description:
            "Modern hospitality website featuring handcrafted espresso and artisan dessert menus, brand storytelling, and table booking experience.",
        tech: ["REACT", "TAILWINDCSS", "RESPONSIVE UI", "NETLIFY"],
        image: "/projects/noir-cafe.jpg",
        liveUrl: "https://bharath-premium-cafe.netlify.app/",
    },
    {
        index: "12",
        title: "Portfolio Site (GH Pages)",
        category: "WEB PORTFOLIO",
        description:
            "Static developer portfolio hosted on GitHub Pages highlighting foundational web projects and UI experiments.",
        tech: ["HTML5", "CSS3", "JAVASCRIPT", "GH PAGES"],
        image: "/projects/gh-portfolio.jpg",
        liveUrl: "https://immortal4728.github.io/portfolio_site/",
    },
];

interface WorksShowcaseProps {
    headingTop: string;
    headingAccent: string;
    subtitle: string;
    eyebrow: string;
    projects: NotableProject[];
    showTeam?: boolean;
}

export function WorksShowcase({
    headingTop,
    headingAccent,
    subtitle,
    eyebrow,
    projects,
    showTeam = false,
}: WorksShowcaseProps) {
    return (
        <div className="bg-transparent text-white min-h-screen pt-24 sm:pt-28 pb-16 sm:pb-24 px-4 md:px-8 font-sans relative overflow-hidden selection:bg-indigo-400 selection:text-black">
            <WebGLShader />

            <div className="max-w-6xl mx-auto w-full relative z-10">
                {/* Back Link */}
                <div className="mb-5 sm:mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
                    </Link>
                </div>

                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55 }}
                    className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-9 sm:mb-14"
                >
                    <div>
                        <h1 className={`${spaceGrotesk.className} text-3xl sm:text-6xl font-bold tracking-tight leading-none`}>
                            <span className="text-white block">{headingTop}</span>
                            <span className="text-zinc-500 block">{headingAccent}</span>
                        </h1>
                    </div>
                    <p className="max-w-md text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        {subtitle}
                    </p>
                </motion.div>

                {/* Projects Grid */}
                <div>
                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500 block mb-4 sm:mb-6">
                        {eyebrow}
                    </span>

                    <div className={`grid grid-cols-1 md:grid-cols-2 ${projects.length >= 3 ? "lg:grid-cols-3" : ""} gap-4 sm:gap-6`}>
                        {projects.map((project, idx) => (
                            <motion.div
                                key={project.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.12 }}
                                whileTap={{ scale: 0.985 }}
                                transition={{ duration: 0.45, delay: (idx % 3) * 0.06 }}
                                className="group rounded-xl border border-white/10 bg-[#08090e]/85 backdrop-blur-md overflow-hidden flex flex-col justify-between hover:border-indigo-400/35 transition-colors"
                            >
                                <div>
                                    <div className="relative h-36 sm:h-44 bg-gradient-to-br from-zinc-900 via-[#111118] to-black border-b border-white/10 p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden">
                                        {project.image && (
                                            <Image
                                                src={project.image}
                                                alt={project.title}
                                                fill
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                                className="object-cover object-top opacity-75 group-hover:opacity-95 group-hover:scale-105 transition-all duration-500"
                                            />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b10] via-[#0b0b10]/30 to-transparent pointer-events-none" />

                                        <div className="relative z-10 flex items-center justify-between gap-2">
                                            <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-[9px] font-mono uppercase tracking-wider text-zinc-200 backdrop-blur-sm truncate max-w-[82%]">
                                                {project.category}
                                            </span>
                                            <span className="text-base sm:text-lg font-mono font-bold text-white/30 shrink-0">
                                                {project.index}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-4 sm:p-5">
                                        <h3 className="text-base sm:text-lg font-bold text-white mb-2.5 sm:mb-3">
                                            {project.title}
                                        </h3>

                                        <div className="flex flex-wrap gap-1.5 mb-3.5 sm:mb-4">
                                            {project.tech.map((t) => (
                                                <span
                                                    key={t}
                                                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] font-mono text-zinc-400 uppercase"
                                                >
                                                    {t}
                                                </span>
                                            ))}
                                        </div>

                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            {project.description}
                                        </p>

                                        {project.dev && (
                                            <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    {project.devGithub && (
                                                        <img
                                                            src={`https://github.com/${project.devGithub}.png?size=64`}
                                                            alt={project.dev}
                                                            width={22}
                                                            height={22}
                                                            className="w-[22px] h-[22px] rounded-full object-cover border border-white/15 shrink-0"
                                                        />
                                                    )}
                                                    <span className="text-zinc-400 truncate">
                                                        Dev:{" "}
                                                        {project.devProfileUrl ? (
                                                            <Link
                                                                href={project.devProfileUrl}
                                                                className="text-zinc-200 hover:text-indigo-300 font-medium underline underline-offset-4 decoration-white/20 hover:decoration-indigo-300 transition-colors"
                                                            >
                                                                {project.dev}
                                                            </Link>
                                                        ) : (
                                                            <span className="text-zinc-200 font-medium">{project.dev}</span>
                                                        )}
                                                    </span>
                                                </div>
                                                {project.devGithub && (
                                                    <a
                                                        href={`https://github.com/${project.devGithub}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="font-mono text-indigo-300 hover:text-indigo-200 transition-colors shrink-0"
                                                    >
                                                        @{project.devGithub}
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-2.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider">
                                    {project.githubUrl ? (
                                        <a
                                            href={project.githubUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 text-zinc-400 hover:text-white transition-colors"
                                        >
                                            <Github className="w-3.5 h-3.5" /> GITHUB REPO
                                        </a>
                                    ) : (
                                        <span className="text-zinc-600">PRIVATE / LIVE</span>
                                    )}

                                    {project.liveUrl && (
                                        <a
                                            href={project.liveUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 text-indigo-300 hover:text-indigo-200 font-semibold transition-colors"
                                        >
                                            LAUNCH APP <ArrowUpRight className="w-3.5 h-3.5" />
                                        </a>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Sample Option 2: Compact Our Team Section */}
                {showTeam && (
                    <section className="mt-16 pt-10 border-t border-white/10">
                        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500 block mb-5">
                            OUR TEAM
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <Link
                                href="/about"
                                className="group rounded-xl border border-white/10 bg-[#08090e]/85 hover:border-indigo-400/40 backdrop-blur-md p-5 flex items-center justify-between gap-4 transition-colors"
                            >
                                <div className="flex items-center gap-4 min-w-0">
                                    <img
                                        src="/rishi.jpg"
                                        alt="K.Rishi Chowdary"
                                        width={56}
                                        height={56}
                                        className="w-14 h-14 rounded-full object-cover object-top border border-white/15 shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <h3 className="text-base font-bold text-white truncate group-hover:text-indigo-200 transition-colors">
                                            K.Rishi Chowdary
                                        </h3>
                                        <p className="text-xs text-zinc-400">Founder &amp; Lead Developer</p>
                                        <span className="text-[11px] font-mono text-indigo-300">
                                            @Immortal4728
                                        </span>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-300 transition-colors shrink-0" />
                            </Link>

                            <Link
                                href="/team/bharath"
                                className="group rounded-xl border border-white/10 bg-[#08090e]/85 hover:border-indigo-400/40 backdrop-blur-md p-5 flex items-center justify-between gap-4 transition-colors"
                            >
                                <div className="flex items-center gap-4 min-w-0">
                                    <img
                                        src="https://github.com/bharath-dev8668.png?size=160"
                                        alt="Bharath Thommandru"
                                        width={56}
                                        height={56}
                                        className="w-14 h-14 rounded-full object-cover border border-white/15 shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <h3 className="text-base font-bold text-white truncate group-hover:text-indigo-200 transition-colors">
                                            Bharath Thommandru
                                        </h3>
                                        <p className="text-xs text-zinc-400">AI &amp; Automation Engineer</p>
                                        <span className="text-[11px] font-mono text-indigo-300">
                                            @bharath-dev8668
                                        </span>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-300 transition-colors shrink-0" />
                            </Link>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

