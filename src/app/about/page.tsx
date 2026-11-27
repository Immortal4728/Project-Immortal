"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Github, Linkedin, ExternalLink, ArrowRight, Sparkles } from "lucide-react";
import { WebGLShader } from "@/components/ui/web-gl-shader";

export default function AboutPage() {
    return (
        <div className="bg-transparent text-white min-h-screen pt-28 pb-16 px-4 md:px-8 font-sans relative overflow-hidden flex flex-col justify-center selection:bg-red-500 selection:text-white">
            <WebGLShader />

            {/* Ambient Dark Mode Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-purple-900/25 via-red-900/15 to-transparent blur-[140px] pointer-events-none" />
            <div className="absolute top-[40%] right-0 w-[450px] h-[450px] bg-gradient-to-l from-cyan-950/20 to-transparent blur-[120px] pointer-events-none" />

            {/* Dark Halftone Dot Matrix Pattern */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.05]"
                style={{
                    backgroundImage: "radial-gradient(#fff 1.5px, transparent 1.5px)",
                    backgroundSize: "14px 14px",
                }}
            />

            <div className="max-w-6xl mx-auto w-full relative z-10 lg:scale-90">

                {/* ════════════════ TOP STICKERS & BANNER ════════════════ */}
                <div className="flex items-center justify-between mb-2">
                    {/* Top Left Badge */}
                    <div className="bg-zinc-900 border-2 border-zinc-700 px-3.5 py-1 text-xs font-mono font-bold tracking-wider text-zinc-200 shadow-[3px_3px_0px_0px_rgba(220,38,38,1)] uppercase">
                        FOUNDER EDITION · CSE &apos;27 · IMMORTAL
                    </div>

                    {/* Top Right Yellow Sticker */}
                    <div className="bg-[#facc15] border-2 border-black text-black px-4 py-1 text-xs font-black tracking-widest uppercase shadow-[3px_3px_0px_0px_rgba(220,38,38,1)] rotate-[3deg] hover:rotate-0 transition-transform">
                        OPEN TO ENGINEERING OPPORTUNITIES!
                    </div>
                </div>

                {/* ════════════════ GIANT COMIC HEADER ════════════════ */}
                <div className="text-center my-2 relative select-none">
                    <h1 className="text-6xl sm:text-8xl md:text-9xl font-black tracking-tight text-white uppercase drop-shadow-[6px_6px_0px_#dc2626]">
                        RISHI
                    </h1>
                </div>

                {/* ════════════════ 3-COLUMN RETRO DARK LAYOUT ════════════════ */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mt-4">

                    {/* ── LEFT COLUMN: Headline & Buttons ── */}
                    <div className="lg:col-span-4 flex flex-col gap-4 order-2 lg:order-1">
                        {/* Red Starburst Container / Dark Box */}
                        <div className="relative">
                            <div className="bg-zinc-950 border-3 border-zinc-700 p-6 rounded-lg shadow-[6px_6px_0px_0px_rgba(220,38,38,1)] relative z-10">
                                <span className="text-xs font-mono font-bold uppercase tracking-widest text-red-500 mb-1 block">
                                    WELCOME TO...
                                </span>
                                <h2 className="text-3xl sm:text-4xl font-black uppercase leading-tight tracking-tight text-white mb-4">
                                    FOUNDER OF<br />
                                    PROJECT IMMORTAL.
                                </h2>
                                <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                                    Founder & Lead Full-Stack Developer building modern project workflow systems with Java, Spring Boot, Next.js & PostgreSQL.
                                </p>
                            </div>
                        </div>

                        {/* Retro Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Link
                                href="/projects"
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase px-5 py-3 border-2 border-zinc-700 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.15)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.15)] transition-all text-center flex items-center justify-center gap-2"
                            >
                                SEE PROJECTS <ArrowRight className="w-4 h-4" />
                            </Link>
                            <a
                                href="https://github.com/immortal4728"
                                target="_blank"
                                rel="noreferrer"
                                className="bg-zinc-900 hover:bg-zinc-800 text-white font-black text-sm uppercase px-5 py-3 border-2 border-zinc-700 shadow-[4px_4px_0px_0px_rgba(220,38,38,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(220,38,38,1)] transition-all text-center flex items-center justify-center gap-2"
                            >
                                GITHUB <Github className="w-4 h-4 text-purple-400" />
                            </a>
                        </div>
                    </div>

                    {/* ── CENTER COLUMN: Framed Middle Image ── */}
                    <div className="lg:col-span-4 flex justify-center order-1 lg:order-2 my-4 lg:my-0">
                        <div className="relative group max-w-[280px] sm:max-w-[320px] w-full">
                            {/* Offset Background Red Shadow */}
                            <div className="absolute inset-0 bg-red-600 rounded-sm translate-x-3 translate-y-3 border-3 border-zinc-700" />

                            {/* Dark Framed Polaroid Card */}
                            <div className="bg-zinc-950 border-3 border-zinc-700 p-3 pb-4 rounded-sm relative z-10 shadow-2xl rotate-[-1.5deg] group-hover:rotate-0 transition-transform duration-300">
                                <div className="relative aspect-[3/4] w-full overflow-hidden border-2 border-zinc-800 bg-zinc-900">
                                    <Image
                                        src="/04.jpeg"
                                        alt="Rishi Chowdary"
                                        fill
                                        sizes="(max-width: 768px) 100vw, 350px"
                                        className="object-cover grayscale hover:grayscale-0 transition-all duration-500"
                                        priority
                                    />
                                </div>
                                <div className="mt-3 text-center border-t-2 border-zinc-800 pt-2">
                                    <span className="text-[11px] font-mono font-black uppercase tracking-wider block text-zinc-300">
                                        FOUNDER & DEVELOPER — K RISHI CHOWDARY
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT COLUMN: Yellow Note & Dark Tags ── */}
                    <div className="lg:col-span-4 flex flex-col gap-4 order-3">
                        {/* Yellow Post-It Note Box */}
                        <div className="bg-[#facc15] border-3 border-black text-black p-5 rounded-lg shadow-[5px_5px_0px_0px_rgba(220,38,38,1)] rotate-[1.5deg] hover:rotate-0 transition-transform">
                            <span className="text-xs font-mono font-black uppercase tracking-widest text-black mb-1 block">
                                MEANWHILE, IN THE LAB...
                            </span>
                            <p className="text-xs font-mono font-bold text-black leading-relaxed">
                                Founder of Project Immortal. Building backend systems with Java, Spring Boot, Next.js & PostgreSQL.
                            </p>
                        </div>

                        {/* Dark Skill Pill Badges */}
                        <div className="grid grid-cols-2 gap-2">
                            {[
                                { label: "FOUNDER", bg: "bg-zinc-900 text-purple-400" },
                                { label: "JAVA & DSA", bg: "bg-zinc-900 text-zinc-200" },
                                { label: "SPRING BOOT", bg: "bg-zinc-900 text-zinc-200" },
                                { label: "FULL-STACK", bg: "bg-zinc-900 text-cyan-400" },
                            ].map((tag, idx) => (
                                <div
                                    key={idx}
                                    className={`${tag.bg} border-2 border-zinc-700 px-3 py-2 text-center text-xs font-black tracking-wider shadow-[3px_3px_0px_0px_rgba(220,38,38,1)]`}
                                >
                                    {tag.label}
                                </div>
                            ))}
                        </div>

                        {/* Bottom Status Log Box */}
                        <div className="bg-zinc-950 border-2 border-zinc-700 p-3 rounded-md shadow-[3px_3px_0px_0px_rgba(220,38,38,1)] rotate-[-1deg]">
                            <p className="text-[11px] font-mono leading-tight text-zinc-300">
                                <span className="text-red-500 font-bold uppercase">STATUS LOG:</span> Founder building & scaling Project Immortal.
                            </p>
                        </div>

                        {/* LinkedIn Quick Link */}
                        <a
                            href="https://www.linkedin.com/in/immortal4728/"
                            target="_blank"
                            rel="noreferrer"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-4 py-2.5 border-2 border-zinc-700 shadow-[3px_3px_0px_0px_rgba(255,255,255,0.15)] transition-all text-center flex items-center justify-center gap-2"
                        >
                            LINKEDIN PROFILE <Linkedin className="w-3.5 h-3.5 text-white" />
                        </a>
                    </div>

                </div>

            </div>
        </div>
    );
}
