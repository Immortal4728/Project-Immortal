"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Github, Globe, Linkedin } from "lucide-react";
import { WebGLShader } from "@/frontend/components/ui/web-gl-shader";

const pills = ["PYTHON & JAVA", "REACT & NEXT.JS", "SPRING & NODE", "AI & SAAS"];

export default function BharathStage({
    editorialFontClass,
    autographFontClass,
}: {
    editorialFontClass: string;
    autographFontClass: string;
}) {
    return (
        <div className="bg-transparent text-white min-h-screen pt-24 sm:pt-28 pb-14 sm:pb-16 px-4 md:px-8 font-sans relative overflow-x-hidden flex items-center">
            <WebGLShader />

            <div className="max-w-7xl mx-auto w-full relative z-10 space-y-5 sm:space-y-6">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                >
                    <Link
                        href="/team"
                        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to Team
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 lg:gap-12 items-center">
                    {/* Left — Framed Portrait Card with Falling Entrance */}
                    <motion.div
                        initial={{ opacity: 0, y: -28, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="md:col-span-5 max-w-[360px] sm:max-w-[440px] w-full mx-auto md:mx-0"
                    >
                        <div className="rounded-[22px] sm:rounded-[24px] border border-white/10 bg-[#08090e]/90 backdrop-blur-md p-3 sm:p-3.5 pb-3.5 sm:pb-4 shadow-2xl">
                            <div className="relative w-full aspect-[4/4.6] rounded-[14px] sm:rounded-[16px] overflow-hidden bg-zinc-900">
                                <Image
                                    src="/bharath.jpg"
                                    alt="Bharath Thommandru"
                                    fill
                                    priority
                                    sizes="(max-width: 640px) 360px, 440px"
                                    className="object-cover object-[50%_15%]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                                <motion.span
                                    aria-hidden="true"
                                    initial={{ opacity: 0, clipPath: "inset(-30% 100% -30% -20%)" }}
                                    animate={{ opacity: 1, clipPath: "inset(-30% -30% -30% -20%)" }}
                                    transition={{ duration: 1.0, delay: 0.45, ease: "easeInOut" }}
                                    className={`${autographFontClass} absolute right-4 sm:right-6 bottom-3 px-2 text-4xl sm:text-5xl text-[#e8cf7a] leading-none pointer-events-none select-none drop-shadow-[0_2px_12px_rgba(232,207,122,0.45)]`}
                                >
                                    Bharath
                                </motion.span>
                            </div>

                            <div className="pt-3.5 sm:pt-4 px-1.5 flex items-center justify-between text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-300">
                                <span>AI &amp; Automation</span>
                                <span>CSE &apos;27</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right — Falling Name, Animated Signature Draw & Details Box */}
                    <div className="md:col-span-7 space-y-5 min-w-0">
                        <div className="text-center md:text-left">
                            <motion.span
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45, delay: 0.1 }}
                                className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-[#e8cf7a] block mb-2"
                            >
                                AI &amp; Automation Engineer · Project Immortal
                            </motion.span>

                            <div className="relative inline-block pb-7 sm:pb-8 max-w-full">
                                <motion.h1
                                    initial={{ opacity: 0, y: -22 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                                    className={`${editorialFontClass} text-[2rem] min-[380px]:text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-white leading-none break-words`}
                                >
                                    Bharath Thommandru
                                </motion.h1>
                                <motion.span
                                    aria-hidden="true"
                                    initial={{ opacity: 0, clipPath: "inset(-30% 100% -30% -20%)" }}
                                    animate={{ opacity: 1, clipPath: "inset(-30% -30% -30% -20%)" }}
                                    transition={{ duration: 1.1, delay: 0.55, ease: "easeInOut" }}
                                    className={`${autographFontClass} absolute right-0 sm:right-2 -bottom-3 sm:-bottom-5 px-2 text-5xl sm:text-7xl text-[#e8cf7a] leading-none pointer-events-none select-none drop-shadow-[0_2px_14px_rgba(232,207,122,0.35)]`}
                                >
                                    Bharath
                                </motion.span>
                            </div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: -18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="rounded-[22px] sm:rounded-[24px] border border-white/10 bg-[#08090e]/90 backdrop-blur-md p-5 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl"
                        >
                            <div className="space-y-2.5 sm:space-y-3">
                                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-500 block">
                                    01 / Engineering Focus
                                </span>
                                <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
                                    Building practical SaaS platforms, local-first Windows desktop tools, and AI-powered full-stack web applications.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 sm:gap-3">
                                {pills.map((label, i) => (
                                    <motion.div
                                        key={label}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: 0.4 + i * 0.06 }}
                                        className="rounded-full border border-white/10 bg-black/40 px-3 sm:px-4 py-2.5 text-center text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-white"
                                    >
                                        {label}
                                    </motion.div>
                                ))}
                            </div>

                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45, delay: 0.6 }}
                                className="rounded-2xl border border-[#e8cf7a]/25 bg-[#e8cf7a]/[0.06] px-4 py-3.5 text-xs sm:text-sm font-mono text-zinc-300 leading-relaxed"
                            >
                                <span className="text-[#e8cf7a] font-semibold">NOW:</span>{" "}
                                Building CVFolioX, ClipoTxt &amp; AI-powered workflows.
                            </motion.div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.65 }}
                            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3"
                        >
                            <a
                                href="https://github.com/bharath-dev8668"
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 min-h-[46px] sm:min-h-[48px] px-4 rounded-full border border-white/10 bg-[#08090e]/90 hover:bg-white/[0.08] text-sm font-semibold text-white transition-colors"
                            >
                                <Github className="w-4 h-4 shrink-0" />
                                GitHub
                                <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0" />
                            </a>
                            <a
                                href="https://bharaththommandru.is-a.dev/"
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 min-h-[46px] sm:min-h-[48px] px-4 rounded-full border border-white/10 bg-[#08090e]/90 hover:bg-white/[0.08] text-sm font-semibold text-white transition-colors"
                            >
                                <Globe className="w-4 h-4 shrink-0" />
                                Portfolio
                                <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0" />
                            </a>
                            <a
                                href="https://www.linkedin.com/search/results/people/?keywords=Bharath%20Thommandru"
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 min-h-[46px] sm:min-h-[48px] px-4 rounded-full border border-white/10 bg-[#08090e]/90 hover:bg-white/[0.08] text-sm font-semibold text-white transition-colors"
                            >
                                <Linkedin className="w-4 h-4 shrink-0" />
                                LinkedIn
                                <ArrowUpRight className="w-4 h-4 text-zinc-400 shrink-0" />
                            </a>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}

