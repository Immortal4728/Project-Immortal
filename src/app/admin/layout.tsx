"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Sidebar } from "@/frontend/components/admin/Sidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen w-full bg-[#05060b] text-white font-[family-name:var(--font-heading)] overflow-hidden relative selection:bg-emerald-400/25">
            {/* Ambient Obsidian Background Depth */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
                <div className="absolute -top-40 left-1/4 w-[620px] h-[420px] rounded-full bg-indigo-500/[0.06] blur-[140px]" />
                <div className="absolute -bottom-32 right-1/6 w-[520px] h-[380px] rounded-full bg-emerald-500/[0.05] blur-[140px]" />
            </div>

            {/* Sidebar (Desktop = always visible, Mobile = drawer) */}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* Mobile Top Bar */}
            <div className="md:hidden flex flex-col fixed top-0 left-0 w-full z-40">
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-[#070910]/90 backdrop-blur-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-black/70 border border-white/15 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.12)] overflow-hidden">
                            <Image
                                src="/company-logo.png"
                                alt="Project Immortal"
                                width={24}
                                height={24}
                                className="object-contain"
                            />
                        </div>
                        <div>
                            <h1 className="text-sm font-bold tracking-tight text-white font-[family-name:var(--font-heading)] leading-none">
                                Project Immortal
                            </h1>
                            <p className="text-[9px] font-mono text-emerald-400/80 uppercase tracking-[0.18em] mt-1">
                                Admin Console
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="text-zinc-400 hover:text-white p-2 transition-colors rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] active:scale-95"
                        aria-label="Open menu"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="relative z-10 flex-1 flex flex-col h-screen overflow-y-auto bg-transparent pt-[62px] md:pt-0">
                <div className="w-full max-w-7xl mx-auto px-4 py-6 sm:px-6 md:p-10 lg:p-12 font-[family-name:var(--font-body)]">
                    {children}
                </div>
            </main>
        </div>
    );
}
