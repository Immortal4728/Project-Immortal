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

interface NotableProject {
    index: string;
    title: string;
    category: string;
    description: string;
    tech: string[];
    image?: string;
    liveUrl?: string;
    githubUrl?: string;
}

const notableProjects: NotableProject[] = [
    {
        index: "01",
        title: "JNTUK Student Library",
        category: "WEB PORTAL & RESOURCE ENGINE",
        description:
            "A digital library workspace and catalog directory designed for JNTUK students. Enables searchable book index lookups, booking requests, and administrative asset auditing.",
        tech: ["NEXT.JS", "REACT", "TAILWINDCSS", "FIREBASE", "DBMS"],
        image: "/projects/jntuk-library.jpg",
        liveUrl: "https://jntuk-student-library.vercel.app/",
    },
    {
        index: "02",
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
        index: "03",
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
        index: "04",
        title: "Hush Chatrooms",
        category: "REAL-TIME MESSAGING",
        description:
            "Real-time anonymous and room-based chat application built for instant, low-latency conversations with clean ephemeral rooms.",
        tech: ["NEXT.JS", "WEBSOCKETS", "REALTIME", "TAILWINDCSS"],
        image: "/projects/hush.jpg",
        liveUrl: "https://hush-chatrooms.vercel.app/",
        githubUrl: "https://github.com/Immortal4728/Hush",
    },
    {
        index: "05",
        title: "LoginKeep",
        category: "AUTH & SESSION UTILITY",
        description:
            "Lightweight authentication and credential-keeping web app designed for fast, secure access and clean session management.",
        tech: ["NEXT.JS", "AUTH", "TYPESCRIPT", "TAILWINDCSS"],
        image: "/projects/loginkeep.jpg",
        liveUrl: "https://loginkeep.vercel.app/",
        githubUrl: "https://github.com/servicorex/login-keep",
    },
    {
        index: "06",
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
        index: "07",
        title: "DSA Sheet by Conan",
        category: "ALGORITHMS & SDE-1 PREP",
        description:
            "Curated LeetCode DSA sheet from basic to advanced patterns, structured specifically to crack SDE-1 coding interviews.",
        tech: ["JAVA", "LEETCODE", "DSA", "SDE-1"],
        image: "/projects/dsa-sheet.jpg",
        githubUrl: "https://github.com/Immortal4728/DSA-Sheet-by-conan",
    },
    {
        index: "08",
        title: "Rishi Chowdary Portfolio",
        category: "PERSONAL PORTFOLIO",
        description:
            "Personal developer portfolio showcasing engineering architecture, skills, experience, and featured full-stack systems.",
        tech: ["NEXT.JS", "FRAMER MOTION", "TAILWINDCSS"],
        image: "/projects/rishi-portfolio.jpg",
        liveUrl: "https://rishi-chowdary.vercel.app/",
    },
    {
        index: "09",
        title: "Portfolio Site (GH Pages)",
        category: "WEB PORTFOLIO",
        description:
            "Static developer portfolio hosted on GitHub Pages highlighting foundational web projects and UI experiments.",
        tech: ["HTML5", "CSS3", "JAVASCRIPT", "GH PAGES"],
        image: "/projects/gh-portfolio.jpg",
        liveUrl: "https://immortal4728.github.io/portfolio_site/",
    },
];

export default function ProjectsPage() {
    return (
        <div className="bg-transparent text-white min-h-screen pt-24 sm:pt-28 pb-16 sm:pb-24 px-4 md:px-8 font-sans relative overflow-hidden selection:bg-indigo-400 selection:text-black">
            <WebGLShader />

            <div className="max-w-6xl mx-auto w-full relative z-10">
                {/* Back Link */}
                <div className="mb-5 sm:mb-8">
                    <Link
                        href="/about"
                        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to About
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
                            <span className="text-white block">Featured</span>
                            <span className="text-zinc-500 block">Architectures.</span>
                        </h1>
                    </div>
                    <p className="max-w-md text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        An overview of production-grade systems, digital dashboards, and responsive web products engineered with modern stacks.
                    </p>
                </motion.div>

                {/* ═══════════════ PROJECTS GRID ═══════════════ */}
                <div>
                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500 block mb-4 sm:mb-6">
                        OTHER NOTABLE CREATIONS
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {notableProjects.map((project, idx) => (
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
                                    {/* Card Preview Header */}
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

                                    {/* Card Body */}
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
                                    </div>
                                </div>

                                {/* Card Footer */}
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
            </div>
        </div>
    );
}
