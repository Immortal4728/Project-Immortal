"use client";

import React from "react";

const items = [
    "Production Systems",
    "Microservices Architecture",
    "API Engineering",
    "Full Stack Development",
    "System Design",
    "DevOps & Deployment",
    "Auth & Identity Systems",
    "Project Immortal"
];

// Duplicate items to ensure seamless scrolling
const marqueeItems = [...items, ...items, ...items, ...items];

export default function TextMarquee() {
    return (
        <div className="relative overflow-hidden border-y border-white/15 py-3.5 md:py-[1.4rem] bg-white/[0.04] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/[0.03] via-transparent to-indigo-400/[0.04]" />
            <div className="flex w-max animate-[mq_30s_linear_infinite]">
                {marqueeItems.map((item, index) => (
                    <div
                        key={index}
                        className="flex items-center gap-3 md:gap-[0.7rem] px-5 md:px-8 font-mono text-[11px] md:text-xs tracking-[0.18em] uppercase text-zinc-400 whitespace-nowrap"
                    >
                        {item}
                        <span className="text-indigo-300/70 text-[0.5rem] ml-1">✦</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
