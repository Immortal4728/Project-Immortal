"use client";

import React from "react";
import { motion } from "framer-motion";
import {
    BrainCircuit,
    Layers,
    LineChart,
    ShieldCheck,
    Cpu,
    Smartphone,
} from "lucide-react";

const domains = [
    {
        icon: BrainCircuit,
        title: "Artificial Intelligence & Machine Learning",
        description:
            "Building intelligent systems including predictive models, computer vision, and real-world AI applications.",
        span: "md:col-span-3",
    },
    {
        icon: Layers,
        title: "Full Stack Development",
        description:
            "Designing scalable web applications with modern frontend frameworks, backend APIs, and database systems.",
        span: "md:col-span-3",
    },
    {
        icon: LineChart,
        title: "Data Science",
        description:
            "Creating data pipelines, statistical models, and analytical systems that transform data into insights.",
        span: "md:col-span-2",
    },
    {
        icon: ShieldCheck,
        title: "Cybersecurity",
        description:
            "Implementing secure authentication, vulnerability protection, and modern security architectures.",
        span: "md:col-span-2",
    },
    {
        icon: Cpu,
        title: "Internet of Things (IoT)",
        description:
            "Developing connected systems using sensors, embedded devices, and cloud integration.",
        span: "md:col-span-2",
    },
    {
        icon: Smartphone,
        title: "Android App Development",
        description:
            "Building high-performance Android applications with modern UI, APIs, and scalable mobile architecture.",
        span: "md:col-span-6",
    },
];

export default function Services() {
    return (
        <section className="relative w-full py-16 sm:py-28 md:py-36 px-4 sm:px-6 md:px-12 lg:px-16 bg-[#06070c]/80 backdrop-blur-sm font-[family-name:var(--font-heading)] border-t border-white/5 overflow-hidden">
            {/* Subtle Ambient Indigo Spotlight */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[340px] bg-indigo-500/[0.06] blur-[140px] rounded-full" />

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Split Editorial Header */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.7 }}
                    className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 md:gap-8 pb-8 md:pb-12 mb-8 md:mb-12 border-b border-white/10"
                >
                    <div>
                        <span className="inline-block px-4 py-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-indigo-300 border border-indigo-400/25 bg-indigo-400/[0.06] rounded-full mb-4 sm:mb-5">
                            Technical Expertise
                        </span>
                        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.06] sm:leading-[1.04]">
                            <span className="text-white block">Core Engineering</span>
                            <span className="text-zinc-500 block">Domains</span>
                        </h2>
                    </div>

                    <p className="max-w-md text-sm sm:text-base text-zinc-400 leading-relaxed font-[family-name:var(--font-body)]">
                        We specialize in advanced technical disciplines, delivering production-ready solutions across the software and hardware spectrum.
                    </p>
                </motion.div>

                {/* Architectural Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
                    {domains.map((domain, idx) => {
                        const Icon = domain.icon;

                        return (
                            <motion.div
                                key={domain.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-40px" }}
                                whileTap={{ scale: 0.985 }}
                                transition={{ duration: 0.5, delay: idx * 0.05 }}
                                className={`${domain.span} group relative rounded-xl sm:rounded-2xl bg-white/[0.04] border border-white/15 backdrop-blur-2xl p-4 sm:p-7 lg:p-8 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] hover:border-indigo-400/35 hover:bg-white/[0.06] transition-all duration-400`}
                            >
                                {/* Subtle Glass Specular Sheen */}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-indigo-400/[0.04]" />

                                {/* Top hairline reveal on hover */}
                                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                {/* Subtle corner glow */}
                                <div className="pointer-events-none absolute -right-12 -top-12 w-36 h-36 rounded-full bg-indigo-400/[0.04] blur-2xl group-hover:bg-indigo-400/[0.09] transition-colors duration-500" />

                                <div className="relative z-10 flex flex-col gap-2.5 sm:gap-5">
                                    <div className="flex items-center gap-3 sm:block">
                                        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-[#0b0c14] border border-white/10 flex items-center justify-center shrink-0 group-hover:border-indigo-400/35 group-hover:bg-indigo-400/10 transition-all duration-300">
                                            <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-300/85 group-hover:text-indigo-200 transition-colors" />
                                        </div>
                                        <h3 className="sm:hidden text-base font-bold text-white tracking-tight leading-snug">
                                            {domain.title}
                                        </h3>
                                    </div>

                                    <div>
                                        <h3 className="hidden sm:block text-xl lg:text-2xl font-bold text-white tracking-tight mb-2.5">
                                            {domain.title}
                                        </h3>

                                        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-[family-name:var(--font-body)]">
                                            {domain.description}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
