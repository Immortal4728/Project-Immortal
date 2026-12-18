"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import useSWR from "swr";
import {
    LogOut,
    Search,
    AlertCircle,
    FolderOpen,
    FileCheck,
    FileX,
    Sparkles,
    ArrowRight,
    ArrowUpRight,
    Layers,
    CheckCircle2,
    Clock,
    X,
} from "lucide-react";
import { LogoutModal } from "@/frontend/components/ui/logout-modal";
import { EmployeeDashboardSkeleton } from "@/frontend/components/ui/dashboard-skeletons";

interface ProjectFile {
    id: string;
    document_type: string;
}

interface ApprovedProject {
    id: string;
    name: string;
    email: string;
    project_title: string;
    domain: string;
    status: string;
    order_id: string;
    created_at: string;
    files?: ProjectFile[];
}

const DOC_TYPES = ["record", "ppt", "viva", "notes"];
const DOC_LABELS: Record<string, string> = {
    record: "Project Record",
    ppt: "PPT Slides",
    viva: "Viva Q&A",
    notes: "Internal Notes",
};

function getDocProgress(files: ProjectFile[] = []) {
    const uploaded = new Set(files.map((f) => f.document_type));
    return DOC_TYPES.map((type) => ({
        type,
        label: DOC_LABELS[type],
        done: uploaded.has(type),
    }));
}

function getDomainColor(domain: string) {
    const d = domain?.toLowerCase() || "";
    if (d.includes("ai") || d.includes("machine"))
        return { bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.28)", text: "#c4b5fd" };
    if (d.includes("web") || d.includes("full"))
        return { bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.28)", text: "#7dd3fc" };
    if (d.includes("mobile") || d.includes("app"))
        return { bg: "rgba(236,72,153,0.12)", border: "rgba(236,72,153,0.28)", text: "#f9a8d4" };
    if (d.includes("data") || d.includes("analy"))
        return { bg: "rgba(14,165,233,0.12)", border: "rgba(14,165,233,0.28)", text: "#38bdf8" };
    if (d.includes("cyber") || d.includes("secur"))
        return { bg: "rgba(234,179,8,0.12)", border: "rgba(234,179,8,0.28)", text: "#fde047" };
    return { bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.28)", text: "#c4b5fd" };
}

function getStatusColor(status: string) {
    const s = status?.toLowerCase() || "";
    if (s === "approved") return { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.28)", text: "#34d399", dot: "#34d399" };
    if (s === "in_progress" || s === "in progress") return { bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.28)", text: "#38bdf8", dot: "#38bdf8" };
    if (s === "completed") return { bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.28)", text: "#a78bfa", dot: "#a78bfa" };
    return { bg: "rgba(161,161,170,0.1)", border: "rgba(161,161,170,0.25)", text: "#a1a1aa", dot: "#a1a1aa" };
}

const fetcher = (url: string) =>
    fetch(url).then(async (res) => {
        const data = await res.json();
        if (res.status === 401) throw new Error("UNAUTHORIZED");
        if (!data.success) throw new Error(data.error || "Failed to fetch");
        return data.data as ApprovedProject[];
    });

export default function EmployeeDashboard() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");
    const [filterMode, setFilterMode] = useState<"all" | "pending" | "complete">("all");
    const [showLogout, setShowLogout] = useState(false);

    const { data: projects, error, isLoading } = useSWR("/api/employee/projects", fetcher, {
        keepPreviousData: true,
        revalidateOnFocus: false,
        onError: (err) => {
            if (err.message === "UNAUTHORIZED") {
                router.push("/employee/login");
            }
        },
    });

    const handleConfirmLogout = async () => {
        await fetch("/api/logout", { method: "POST" });
        window.location.href = "/";
    };

    const stats = useMemo(() => {
        const list = projects || [];
        let completeCount = 0;
        let pendingDocsCount = 0;
        for (const p of list) {
            const done = getDocProgress(p.files).filter((d) => d.done).length;
            if (done === DOC_TYPES.length) completeCount++;
            pendingDocsCount += DOC_TYPES.length - done;
        }
        return {
            total: list.length,
            complete: completeCount,
            pendingDocs: pendingDocsCount,
        };
    }, [projects]);

    const filteredProjects = useMemo(() => {
        return (projects || []).filter((p) => {
            const q = searchTerm.toLowerCase();
            const matchesSearch =
                p.name?.toLowerCase().includes(q) ||
                p.project_title?.toLowerCase().includes(q) ||
                p.order_id?.toLowerCase().includes(q) ||
                p.domain?.toLowerCase().includes(q);

            if (!matchesSearch) return false;
            const done = getDocProgress(p.files).filter((d) => d.done).length;
            if (filterMode === "complete") return done === DOC_TYPES.length;
            if (filterMode === "pending") return done < DOC_TYPES.length;
            return true;
        });
    }, [projects, searchTerm, filterMode]);

    if (isLoading && !projects) {
        return <EmployeeDashboardSkeleton />;
    }

    return (
        <div className="min-h-screen bg-[#05060b] text-white font-[family-name:var(--font-heading)] relative overflow-x-hidden selection:bg-violet-400/25">
            {/* Ambient Background Depth */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute -top-36 left-1/5 w-[560px] h-[380px] rounded-full bg-violet-500/[0.08] blur-[140px]" />
                <div className="absolute -bottom-32 right-1/6 w-[480px] h-[360px] rounded-full bg-indigo-500/[0.06] blur-[140px]" />
            </div>

            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070910]/85 backdrop-blur-2xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-black/70 border border-white/15 flex items-center justify-center shadow-[0_0_24px_rgba(139,92,246,0.16)] overflow-hidden shrink-0">
                            <Image
                                src="/company-logo.png"
                                alt="Project Immortal"
                                width={26}
                                height={26}
                                className="object-contain"
                            />
                        </div>
                        <div>
                            <span className="text-sm font-bold tracking-tight text-white block leading-none">
                                Project Immortal
                            </span>
                            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-violet-400/85 inline-flex items-center gap-1.5 mt-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
                                Staff Console
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 font-[family-name:var(--font-body)]">
                        <Link
                            href="/"
                            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] transition-all"
                        >
                            <span>Studio</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                        <button
                            onClick={() => setShowLogout(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/25 transition-all text-xs font-semibold tracking-wide cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="relative z-10 w-full max-w-7xl mx-auto px-4 py-6 sm:px-6 md:p-10 lg:p-12 space-y-7">
                {/* Editorial Page Header */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-6 border-b border-white/[0.06]"
                >
                    <div className="flex items-start gap-3.5">
                        <div className="w-1 h-11 rounded-full bg-gradient-to-b from-violet-400 to-indigo-500 mt-0.5 shrink-0" />
                        <div className="space-y-1">
                            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-violet-400/85 block">
                                Documentation Workspace
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                Assigned Projects
                            </h1>
                            <p className="text-zinc-400 text-xs sm:text-sm font-[family-name:var(--font-body)]">
                                Upload, verify, and manage project documentation deliverables for approved students.
                            </p>
                        </div>
                    </div>

                    {/* Mini KPI Strip */}
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3 font-[family-name:var(--font-body)]">
                        <div className="rounded-xl bg-[#090b12]/80 border border-white/[0.08] px-3.5 py-2.5 backdrop-blur-xl">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                                <Layers className="w-3 h-3 text-violet-400" />
                                <span className="truncate">Assigned</span>
                            </div>
                            <p className="text-lg sm:text-xl font-bold text-white mt-0.5 font-[family-name:var(--font-heading)] tabular-nums">
                                {stats.total}
                            </p>
                        </div>
                        <div className="rounded-xl bg-[#090b12]/80 border border-white/[0.08] px-3.5 py-2.5 backdrop-blur-xl">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                <span className="truncate">Complete</span>
                            </div>
                            <p className="text-lg sm:text-xl font-bold text-emerald-400 mt-0.5 font-[family-name:var(--font-heading)] tabular-nums">
                                {stats.complete}
                            </p>
                        </div>
                        <div className="rounded-xl bg-[#090b12]/80 border border-white/[0.08] px-3.5 py-2.5 backdrop-blur-xl">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                                <Clock className="w-3 h-3 text-amber-400" />
                                <span className="truncate">Pending Docs</span>
                            </div>
                            <p className="text-lg sm:text-xl font-bold text-amber-400 mt-0.5 font-[family-name:var(--font-heading)] tabular-nums">
                                {stats.pendingDocs}
                            </p>
                        </div>
                    </div>
                </motion.div>

                {error && error.message !== "UNAUTHORIZED" && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 backdrop-blur-sm">
                        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        <span className="text-rose-400 text-sm font-medium font-[family-name:var(--font-body)]">
                            {error.message}
                        </span>
                    </div>
                )}

                {/* Frosted Search + Quick Filter Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-3 sm:p-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.4)] font-[family-name:var(--font-body)]">
                    <div className="relative flex-1 group">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-zinc-500 group-focus-within:text-violet-400 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by student name, project title, domain, or order ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-black/45 border border-white/[0.08] text-white text-base md:text-sm rounded-xl focus:ring-2 focus:ring-violet-400/15 focus:border-violet-400/50 block pl-10 pr-9 py-2.5 outline-none transition-all placeholder-zinc-500"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 bg-black/40 border border-white/[0.06] rounded-xl p-1 shrink-0">
                        {[
                            { id: "all", label: "All" },
                            { id: "pending", label: "Needs Docs" },
                            { id: "complete", label: "Ready 4/4" },
                        ].map((tab) => {
                            const active = filterMode === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setFilterMode(tab.id as typeof filterMode)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                                        active
                                            ? "bg-violet-500/20 text-violet-200 border border-violet-400/30 shadow-sm"
                                            : "text-zinc-400 hover:text-white border border-transparent"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Count indicator */}
                <div className="flex items-center gap-2 font-[family-name:var(--font-body)]">
                    <Sparkles className="w-3.5 h-3.5 text-violet-400/80" />
                    <span className="text-xs font-mono text-zinc-400">
                        Showing {filteredProjects.length} of {(projects || []).length} assigned project
                        {(projects || []).length !== 1 ? "s" : ""}
                    </span>
                </div>

                {/* Project Cards Grid */}
                {filteredProjects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredProjects.map((project, index) => {
                            const domainColor = getDomainColor(project.domain);
                            const statusColor = getStatusColor(project.status);
                            const docProgress = getDocProgress(project.files);
                            const completedDocs = docProgress.filter((d) => d.done).length;
                            const pct = Math.round((completedDocs / DOC_TYPES.length) * 100);

                            return (
                                <motion.div
                                    key={project.id}
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.35) }}
                                    className="group relative rounded-2xl border border-white/[0.08] bg-[#090b12]/80 backdrop-blur-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-violet-400/35 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
                                >
                                    {/* Specular Top Rim */}
                                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-500" />

                                    <div>
                                        {/* Top Identity Section */}
                                        <div className="p-5 pb-4 space-y-3.5">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.16em]">
                                                            Student
                                                        </span>
                                                        {project.order_id && (
                                                            <span className="text-[10px] font-mono text-zinc-400 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded">
                                                                {project.order_id}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h3 className="text-base font-bold text-white truncate">
                                                        {project.name}
                                                    </h3>
                                                </div>
                                                <span
                                                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
                                                    style={{
                                                        background: statusColor.bg,
                                                        border: `1px solid ${statusColor.border}`,
                                                        color: statusColor.text,
                                                    }}
                                                >
                                                    <span
                                                        className="w-1.5 h-1.5 rounded-full"
                                                        style={{ backgroundColor: statusColor.dot }}
                                                    />
                                                    {project.status}
                                                </span>
                                            </div>

                                            <p className="text-sm text-zinc-300 font-medium leading-snug line-clamp-2 font-[family-name:var(--font-body)]">
                                                {project.project_title || "Untitled Project"}
                                            </p>

                                            <div>
                                                <span
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold font-[family-name:var(--font-body)]"
                                                    style={{
                                                        background: domainColor.bg,
                                                        border: `1px solid ${domainColor.border}`,
                                                        color: domainColor.text,
                                                    }}
                                                >
                                                    {project.domain || "General"}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Middle Section — Progress Bar + 2x2 Slot Chips */}
                                        <div className="px-5 py-4 border-t border-white/[0.06] bg-black/25 space-y-3 font-[family-name:var(--font-body)]">
                                            <div className="flex items-center justify-between text-[11px]">
                                                <span className="font-mono uppercase tracking-wider text-zinc-400">
                                                    Documents Progress
                                                </span>
                                                <span className="font-mono font-semibold text-zinc-200 tabular-nums">
                                                    {completedDocs}/{DOC_TYPES.length} ({pct}%)
                                                </span>
                                            </div>
                                            <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${
                                                        completedDocs === DOC_TYPES.length
                                                            ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]"
                                                            : "bg-gradient-to-r from-violet-400 to-indigo-400"
                                                    }`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 pt-1">
                                                {docProgress.map((doc) => (
                                                    <div
                                                        key={doc.type}
                                                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium ${
                                                            doc.done
                                                                ? "bg-emerald-500/[0.08] border-emerald-500/20 text-emerald-300"
                                                                : "bg-white/[0.02] border-white/[0.05] text-zinc-500"
                                                        }`}
                                                    >
                                                        {doc.done ? (
                                                            <FileCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                                        ) : (
                                                            <FileX className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                                                        )}
                                                        <span className="truncate">{doc.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom CTA */}
                                    <div className="p-4 border-t border-white/[0.06]">
                                        <button
                                            onClick={() => router.push(`/employee/project/${project.id}`)}
                                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-violet-500/20 border border-white/[0.08] hover:border-violet-400/40 text-zinc-200 hover:text-white transition-all duration-200 text-xs font-semibold tracking-wide font-[family-name:var(--font-body)] group/btn cursor-pointer"
                                        >
                                            <FolderOpen className="w-3.5 h-3.5 text-violet-400" />
                                            <span>Open Workspace</span>
                                            <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover/btn:text-white group-hover/btn:translate-x-0.5 transition-all" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-2xl bg-[#090b12]/80 border border-white/[0.08] backdrop-blur-xl">
                        <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                            <FolderOpen className="w-7 h-7 text-zinc-600" />
                        </div>
                        <p className="text-zinc-400 text-sm font-medium font-[family-name:var(--font-body)]">
                            {searchTerm || filterMode !== "all"
                                ? "No projects match your current filter."
                                : "No assigned projects yet."}
                        </p>
                    </div>
                )}
            </main>

            <LogoutModal
                isOpen={showLogout}
                onClose={() => setShowLogout(false)}
                onConfirm={handleConfirmLogout}
            />
        </div>
    );
}
