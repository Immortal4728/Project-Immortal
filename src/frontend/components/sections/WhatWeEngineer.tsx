"use client";

import * as React from "react";
import { Card, CardContent } from "@/frontend/components/ui/card";
import { Badge } from "@/frontend/components/ui/badge";
import { motion } from "framer-motion";
import {
    Server,
    Key,
    Layers,
    Database,
    Terminal,
    Activity,
} from "lucide-react";

const tasks = [
    {
        title: "Microservices Architecture",
        subtitle: "Isolated, fault-tolerant services",
        icon: <Server className="w-6 h-6 text-indigo-300/85" />,
    },
    {
        title: "API Gateway & Identity",
        subtitle: "JWT auth & one entry point",
        icon: <Key className="w-6 h-6 text-indigo-300/85" />,
    },
    {
        title: "Full Stack Engineering",
        subtitle: "Next.js, Tailwind, React Query",
        icon: <Layers className="w-6 h-6 text-indigo-300/85" />,
    },
    {
        title: "Database Architecture",
        subtitle: "PostgreSQL, MongoDB, Redis",
        icon: <Database className="w-6 h-6 text-indigo-300/85" />,
    },
    {
        title: "DevOps & Deployment",
        subtitle: "Docker & GitHub Actions CI/CD",
        icon: <Terminal className="w-6 h-6 text-indigo-300/85" />,
    },
    {
        title: "Build Tracking",
        subtitle: "Commit-level visibility & logs",
        icon: <Activity className="w-6 h-6 text-indigo-300/85" />,
    },
];

export default function GrowthStory() {
    return (
        <section className="relative w-full py-16 md:py-32 px-4 sm:px-6 md:px-12 bg-[#06070c]/80 backdrop-blur-sm text-white font-[family-name:var(--font-heading)] overflow-hidden border-t border-white/5">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.04] via-transparent to-transparent pointer-events-none" />
            <div className="relative mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 items-center gap-10 md:gap-16 lg:gap-24">

                {/* LEFT SIDE - Task Loop with Vertical Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.65 }}
                    className="relative w-full max-w-lg mx-auto lg:mx-0"
                >
                    <Card className="relative overflow-hidden border-white/15 bg-white/[0.04] backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] rounded-2xl sm:rounded-3xl">
                        {/* Subtle Glass Specular Sheen */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-indigo-400/[0.04]" />
                        <CardContent className="relative h-[265px] sm:h-[420px] md:h-[480px] p-0 overflow-hidden">
                            {/* Scrollable Container with transparent edge fade mask */}
                            <div
                                className="relative h-full overflow-hidden"
                                style={{
                                    WebkitMaskImage:
                                        "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
                                    maskImage:
                                        "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
                                }}
                            >
                                {/* Motion list */}
                                <motion.div
                                    className="flex flex-col gap-0 absolute w-full"
                                    animate={{ y: ["0%", "-50%"] }}
                                    transition={{
                                        repeat: Infinity,
                                        repeatType: "loop",
                                        duration: 24,
                                        ease: "linear",
                                    }}
                                >
                                    {[...tasks, ...tasks].map((task, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center gap-3.5 sm:gap-5 px-4 sm:px-8 py-4 sm:py-6 border-b border-white/5 relative hover:bg-white/[0.02] transition-colors"
                                        >
                                            {/* Icon + Content */}
                                            <div className="flex items-center justify-between flex-1 min-w-0">
                                                <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
                                                    <div className="bg-[#0e1017] border border-white/10 flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl shadow-lg shrink-0">
                                                        {task.icon}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-base sm:text-lg md:text-xl font-bold text-zinc-100 leading-snug">{task.title}</p>
                                                        <p className="text-xs sm:text-sm text-zinc-400 mt-0.5 sm:mt-1 font-[family-name:var(--font-body)]">{task.subtitle}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </motion.div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* RIGHT SIDE - Content */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.65, delay: 0.1 }}
                    className="space-y-5 md:space-y-10 lg:pl-10"
                >
                    <div className="inline-flex">
                        <Badge variant="outline" className="px-4 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] sm:tracking-[0.25em] text-indigo-300 border-indigo-400/25 bg-indigo-400/[0.06]">
                            Capabilities
                        </Badge>
                    </div>

                    <h3 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5rem] font-bold tracking-[-0.02em] leading-[1.18] sm:leading-[1.15] pb-2 bg-gradient-to-br from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                        What we engineer.
                        <span className="block mt-4 md:mt-6 text-zinc-400 text-[15px] sm:text-lg lg:text-2xl font-normal leading-relaxed max-w-xl font-[family-name:var(--font-body)]">
                            Each capability is a precision instrument — not a feature list, but a craft we have refined through real projects. From microservices to seamless deployments, we build for immortal scale.
                        </span>
                    </h3>

                    <div className="flex gap-2.5 sm:gap-4 flex-wrap pt-2 md:pt-6 font-[family-name:var(--font-body)]">
                        <Badge className="px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-medium bg-[#0b0c14] border border-white/10 text-zinc-200 hover:border-indigo-400/35 hover:bg-[#111320] transition-colors">Production Ready</Badge>
                        <Badge className="px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-medium bg-[#0b0c14] border border-white/10 text-zinc-200 hover:border-indigo-400/35 hover:bg-[#111320] transition-colors">Secure Architecture</Badge>
                        <Badge className="px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-medium bg-[#0b0c14] border border-white/10 text-zinc-200 hover:border-indigo-400/35 hover:bg-[#111320] transition-colors">Zero-downtime</Badge>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}