"use client";

import React, { useState, useEffect, useRef, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { supabase } from "@/database/supabase";
import {
    ArrowLeft,
    FolderKanban,
    FileText,
    AlertCircle,
    XCircle,
    CheckCircle,
    Loader2,
    Shield,
    Check,
    X,
    UploadCloud,
    ExternalLink,
    Trash2,
    Github,
} from "lucide-react";

interface ProjectFile {
    id: string;
    project_id: string;
    file_name: string;
    file_url: string;
    document_type: string;
    uploaded_at: string;
}

interface Project {
    id: string;
    name: string;
    email: string;
    project_title: string;
    domain: string;
    status: string;
    order_id: string;
    github_username?: string;
    github_repo_url?: string;
    github_handover_status?: string;
    created_at: string;
    files: ProjectFile[];
}

const DOC_SLOTS = [
    { id: "record", label: "Project Record", desc: "Final record book document" },
    { id: "ppt", label: "PPT Presentation", desc: "Project presentation slides" },
    { id: "viva", label: "Viva Questions", desc: "List of expected questions" },
    { id: "notes", label: "Project ZIP", desc: "Complete source code archive (.zip)" },
];

const DOC_TYPE_LABELS = DOC_SLOTS.reduce((acc, slot) => {
    acc[slot.id] = slot.label;
    return acc;
}, {} as Record<string, string>);

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".ppt", ".pptx", ".txt", ".zip"];

function isAllowedFile(fileName: string): boolean {
    const lower = fileName.toLowerCase();
    return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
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
    return { bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.28)", text: "#c4b5fd" };
}

function getStatusColor(status: string) {
    const s = status?.toLowerCase() || "";
    if (s === "approved") return { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.28)", text: "#34d399" };
    if (s === "in_progress" || s === "in progress") return { bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.28)", text: "#38bdf8" };
    if (s === "completed") return { bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.28)", text: "#a78bfa" };
    return { bg: "rgba(161,161,170,0.1)", border: "rgba(161,161,170,0.25)", text: "#a1a1aa" };
}

export function WorkspaceContent({ id }: { id: string }) {
    const router = useRouter();

    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [globalError, setGlobalError] = useState<string | null>(null);
    const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);

    const [uploadingSlots, setUploadingSlots] = useState<Record<string, boolean>>({});
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [dragSlot, setDragSlot] = useState<string | null>(null);
    const [repoUrlInput, setRepoUrlInput] = useState("");
    const [handoverStatus, setHandoverStatus] = useState("pending");
    const [savingHandover, setSavingHandover] = useState(false);

    const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

    const fetchProject = useCallback(async () => {
        try {
            const res = await fetch(`/api/employee/project/${id}`);
            const data = await res.json();

            if (data.success) {
                const proj = data.data;
                proj.files = proj.files || [];
                setProject(proj);
                setRepoUrlInput(proj.github_repo_url || "");
                setHandoverStatus(proj.github_handover_status || "pending");
            } else if (res.status === 401) {
                router.push("/employee/login");
            } else {
                setError(data.error || "Failed to fetch project");
            }
        } catch (err) {
            console.error("Fetch project error:", err);
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    }, [id, router]);

    useEffect(() => {
        fetchProject();
    }, [fetchProject]);

    useEffect(() => {
        if (globalSuccess) {
            const t = setTimeout(() => setGlobalSuccess(null), 4000);
            return () => clearTimeout(t);
        }
    }, [globalSuccess]);

    useEffect(() => {
        if (globalError) {
            const t = setTimeout(() => setGlobalError(null), 6000);
            return () => clearTimeout(t);
        }
    }, [globalError]);

    const handleUploadFile = async (file: File, docType: string) => {
        if (!isAllowedFile(file.name)) {
            setGlobalError(`File type not allowed. Please upload pdf, docx, ppt, pptx, txt, or zip files.`);
            return;
        }

        if (file.size > 20 * 1024 * 1024) {
            setGlobalError(`File size exceeds the 20MB limit.`);
            return;
        }

        setGlobalError(null);
        setGlobalSuccess(null);
        setUploadingSlots((prev) => ({ ...prev, [docType]: true }));

        try {
            const signRes = await fetch("/api/files/sign", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    projectId: String(id),
                    documentType: docType,
                    fileName: file.name,
                    fileSize: file.size,
                }),
            });
            const signJson = await signRes.json();
            if (!signRes.ok || !signJson.success) {
                throw new Error(signJson.error || "Failed to prepare upload.");
            }

            const { path, token, publicUrl } = signJson.data;
            const { error: uploadError } = await supabase.storage
                .from("project_files")
                .uploadToSignedUrl(path, token, file);

            if (uploadError) {
                throw new Error(`Failed to upload to storage: ${uploadError.message}`);
            }

            const saveRes = await fetch("/api/files", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    projectId: String(id),
                    documentType: docType,
                    fileName: file.name,
                    fileUrl: publicUrl,
                }),
            });
            const saveJson = await saveRes.json();
            if (!saveRes.ok || !saveJson.success) {
                throw new Error(saveJson.error || "Failed to save file metadata.");
            }

            setGlobalSuccess(`${DOC_TYPE_LABELS[docType]} uploaded successfully!`);
            await fetchProject();
        } catch (err: unknown) {
            console.error("=== Upload Process Failed ===", err);
            const errMsg = err instanceof Error ? err.message : String(err);
            setGlobalError(errMsg || "An error occurred during upload.");
        } finally {
            setUploadingSlots((prev) => ({ ...prev, [docType]: false }));
            if (fileInputRefs.current[docType]) {
                fileInputRefs.current[docType]!.value = "";
            }
        }
    };

    const handleDelete = async (file: ProjectFile) => {
        if (deletingId) return;
        setDeletingId(file.id);
        setGlobalError(null);
        setGlobalSuccess(null);

        try {
            const params = new URLSearchParams({
                projectId: file.project_id,
                documentType: file.document_type,
                fileName: file.file_name,
            });
            const res = await fetch(`/api/files?${params.toString()}`, {
                method: "DELETE",
            });
            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to delete file.");
            }

            setProject((prev) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    files: prev.files.filter(
                        (f) => !(f.project_id === file.project_id && f.document_type === file.document_type)
                    ),
                };
            });
            setGlobalSuccess(`${DOC_TYPE_LABELS[file.document_type] || "Document"} deleted successfully.`);
        } catch {
            setGlobalError("Failed to delete file.");
        } finally {
            setDeletingId(null);
        }
    };

    const handleSaveHandover = async (nextStatus?: string) => {
        if (!project) return;
        const targetStatus = nextStatus || handoverStatus;
        setSavingHandover(true);
        setGlobalError(null);
        try {
            const res = await fetch(`/api/employee/project/${project.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    github_repo_url: repoUrlInput,
                    github_handover_status: targetStatus,
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setHandoverStatus(data.data.github_handover_status || targetStatus);
                setRepoUrlInput(data.data.github_repo_url || "");
                setProject((prev) =>
                    prev
                        ? {
                              ...prev,
                              github_repo_url: data.data.github_repo_url,
                              github_handover_status: data.data.github_handover_status,
                          }
                        : prev
                );
                setGlobalSuccess("GitHub handover details updated.");
            } else {
                setGlobalError(data?.error || "Failed to update GitHub handover.");
            }
        } catch {
            setGlobalError("Network error updating GitHub handover.");
        } finally {
            setSavingHandover(false);
        }
    };

    const formatDate = (dateStr: string) => {
        try {
            return new Date(dateStr).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
            });
        } catch {
            return dateStr;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#05060b] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative w-10 h-10">
                        <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
                        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-400 animate-spin" />
                    </div>
                    <p className="text-zinc-400 font-medium text-sm font-[family-name:var(--font-body)]">
                        Loading workspace...
                    </p>
                </div>
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className="min-h-screen bg-[#05060b] flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-[#090b12]/85 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-8 text-center space-y-4">
                    <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
                    <p className="text-rose-400 font-semibold text-sm">{error || "Project not found"}</p>
                    <button
                        onClick={() => router.push("/employee/dashboard")}
                        className="text-violet-400 hover:text-violet-300 hover:underline text-sm transition-colors font-[family-name:var(--font-body)] cursor-pointer"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const domainColor = getDomainColor(project.domain);
    const statusColor = getStatusColor(project.status);

    const filesByType = project.files.reduce((acc, file) => {
        if (!acc[file.document_type]) {
            acc[file.document_type] = file;
        }
        return acc;
    }, {} as Record<string, ProjectFile>);

    const uploadedCount = DOC_SLOTS.filter((s) => Boolean(filesByType[s.id])).length;

    return (
        <div className="min-h-screen bg-[#05060b] text-white font-[family-name:var(--font-heading)] relative overflow-x-hidden selection:bg-violet-400/25">
            {/* Ambient Background Depth */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute -top-24 right-[8%] w-[520px] h-[380px] rounded-full bg-violet-500/[0.08] blur-[140px]" />
                <div className="absolute -bottom-24 left-[8%] w-[460px] h-[360px] rounded-full bg-indigo-500/[0.06] blur-[140px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 w-full max-w-7xl mx-auto p-4 sm:p-6 md:p-10 lg:p-12 space-y-6 md:space-y-8"
            >
                {/* Top Breadcrumb Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                        onClick={() => router.push("/employee/dashboard")}
                        className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-all text-xs font-mono uppercase tracking-wider cursor-pointer"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                        <span>Back to Dashboard</span>
                    </button>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-400/25 text-[11px] font-mono text-violet-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                        <span>
                            {uploadedCount} / {DOC_SLOTS.length} Deliverables Uploaded
                        </span>
                    </div>
                </div>

                {/* Editorial Header */}
                <div className="flex items-start gap-3.5 pb-6 border-b border-white/[0.06]">
                    <div className="w-1 h-11 rounded-full bg-gradient-to-b from-violet-400 to-indigo-500 mt-0.5 shrink-0" />
                    <div className="space-y-1 min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-violet-400/85 block">
                            Documentation Workspace
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white break-words">
                            {project.project_title || "Untitled Project"}
                        </h1>
                    </div>
                </div>

                {/* Global Messages */}
                {globalError && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl flex items-center gap-3 backdrop-blur-md">
                        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        <span className="text-rose-300 text-sm font-medium font-[family-name:var(--font-body)]">
                            {globalError}
                        </span>
                    </div>
                )}
                {globalSuccess && (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl flex items-center gap-3 backdrop-blur-md">
                        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                        <span className="text-emerald-300 text-sm font-medium font-[family-name:var(--font-body)]">
                            {globalSuccess}
                        </span>
                    </div>
                )}

                {/* Main Split Layout */}
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                    {/* LEFT PANEL — Frosted Project Info */}
                    <div className="lg:w-[300px] shrink-0 space-y-4">
                        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090b12]/80 backdrop-blur-xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/45 to-transparent" />

                            <div className="flex items-center gap-2.5 mb-5 pb-3.5 border-b border-white/[0.06]">
                                <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                                    <FolderKanban className="w-4 h-4 text-violet-400" />
                                </div>
                                <h2 className="text-xs font-mono font-bold text-white uppercase tracking-[0.16em]">
                                    Project Info
                                </h2>
                            </div>

                            <div className="space-y-3 font-[family-name:var(--font-body)] text-sm">
                                <div className="rounded-xl bg-black/45 border border-white/[0.06] p-3">
                                    <span className="text-zinc-500 font-mono uppercase text-[9px] font-bold tracking-[0.16em] block mb-1">
                                        Student Name
                                    </span>
                                    <p className="text-white font-medium">{project.name}</p>
                                </div>
                                <div className="rounded-xl bg-black/45 border border-white/[0.06] p-3">
                                    <span className="text-zinc-500 font-mono uppercase text-[9px] font-bold tracking-[0.16em] block mb-1">
                                        Project Title
                                    </span>
                                    <p className="text-zinc-200 font-medium leading-snug">
                                        {project.project_title || "—"}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-black/45 border border-white/[0.06] p-3 space-y-2.5">
                                    <span className="text-zinc-500 font-mono uppercase text-[9px] font-bold tracking-[0.16em] block">
                                        GitHub Handover
                                    </span>
                                    {project.github_username ? (
                                        <a
                                            href={`https://github.com/${project.github_username}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-violet-300 hover:text-violet-200 hover:underline"
                                        >
                                            <Github className="w-3.5 h-3.5 shrink-0" />
                                            @{project.github_username}
                                            <ExternalLink className="w-3 h-3 shrink-0" />
                                        </a>
                                    ) : (
                                        <p className="text-xs text-amber-300/80">Awaiting student ID</p>
                                    )}
                                    <input
                                        type="url"
                                        value={repoUrlInput}
                                        onChange={(e) => setRepoUrlInput(e.target.value)}
                                        placeholder="Repo URL (https://github.com/...)"
                                        className="w-full h-8 px-2.5 rounded-lg bg-black/50 border border-white/[0.08] text-[11px] font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-400/50"
                                    />
                                    <div className="grid grid-cols-3 gap-1">
                                        {[
                                            { key: "pending", label: "Pending" },
                                            { key: "sent", label: "Sent" },
                                            { key: "accepted", label: "Done" },
                                        ].map((st) => (
                                            <button
                                                key={st.key}
                                                type="button"
                                                disabled={savingHandover}
                                                onClick={() => handleSaveHandover(st.key)}
                                                className={`py-1 rounded-md text-[10px] font-semibold border cursor-pointer ${
                                                    handoverStatus === st.key
                                                        ? st.key === "accepted"
                                                            ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
                                                            : st.key === "sent"
                                                            ? "bg-violet-500/20 border-violet-400/40 text-violet-200"
                                                            : "bg-amber-500/15 border-amber-400/35 text-amber-300"
                                                        : "bg-white/[0.03] border-white/[0.06] text-zinc-400 hover:text-white"
                                                }`}
                                            >
                                                {st.label}
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        disabled={savingHandover}
                                        onClick={() => handleSaveHandover()}
                                        className="w-full py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/30 text-[11px] font-semibold text-violet-200 cursor-pointer disabled:opacity-50"
                                    >
                                        {savingHandover ? "Saving..." : "Save Repo URL"}
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <div className="rounded-xl bg-black/45 border border-white/[0.06] p-3">
                                        <span className="text-zinc-500 font-mono uppercase text-[9px] font-bold tracking-[0.16em] block mb-1.5">
                                            Domain
                                        </span>
                                        <span
                                            className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold truncate max-w-full"
                                            style={{
                                                background: domainColor.bg,
                                                border: `1px solid ${domainColor.border}`,
                                                color: domainColor.text,
                                            }}
                                        >
                                            {project.domain || "—"}
                                        </span>
                                    </div>
                                    <div className="rounded-xl bg-black/45 border border-white/[0.06] p-3">
                                        <span className="text-zinc-500 font-mono uppercase text-[9px] font-bold tracking-[0.16em] block mb-1.5">
                                            Status
                                        </span>
                                        <span
                                            className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize"
                                            style={{
                                                background: statusColor.bg,
                                                border: `1px solid ${statusColor.border}`,
                                                color: statusColor.text,
                                            }}
                                        >
                                            {project.status}
                                        </span>
                                    </div>
                                </div>
                                <div className="rounded-xl bg-black/45 border border-white/[0.06] p-3">
                                    <span className="text-zinc-500 font-mono uppercase text-[9px] font-bold tracking-[0.16em] block mb-1">
                                        Order ID
                                    </span>
                                    <span className="font-mono text-zinc-300 text-xs">{project.order_id}</span>
                                </div>
                            </div>
                        </div>

                        {/* Guardrail Card */}
                        <div className="p-4 rounded-2xl border border-white/[0.08] bg-[#090b12]/70 backdrop-blur-xl flex items-start gap-3">
                            <Shield className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                            <p className="text-[11px] text-zinc-400 leading-relaxed font-[family-name:var(--font-body)]">
                                You are restricted strictly to documentation (.pdf, .docx, .ppt, .pptx, .txt, .zip up to 20MB). Source code files will be automatically blocked.
                            </p>
                        </div>
                    </div>

                    {/* RIGHT PANEL — Frosted Document Slots (Supports Drag & Drop) */}
                    <div className="flex-1 space-y-4">
                        {/* Hidden file inputs */}
                        {DOC_SLOTS.map((slot) => (
                            <input
                                key={slot.id}
                                type="file"
                                ref={(el) => {
                                    fileInputRefs.current[slot.id] = el;
                                }}
                                className="hidden"
                                onChange={(e) => {
                                    const selected = e.target.files?.[0];
                                    if (selected) handleUploadFile(selected, slot.id);
                                }}
                            />
                        ))}

                        {/* Mobile Card Layout */}
                        <div className="md:hidden space-y-3 font-[family-name:var(--font-body)]">
                            {DOC_SLOTS.map((slot) => {
                                const file = filesByType[slot.id];
                                const isUploading = uploadingSlots[slot.id];
                                const isDeleting = deletingId === file?.id;

                                return (
                                    <div
                                        key={slot.id}
                                        className="bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 space-y-3"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                                                    <FileText className="w-4 h-4 text-violet-400" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[13px] font-bold text-white truncate">{slot.label}</p>
                                                    <p className="text-[11px] text-zinc-500">{slot.desc}</p>
                                                </div>
                                            </div>
                                            {file ? (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full uppercase shrink-0">
                                                    <Check className="w-3 h-3" /> Ready
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-zinc-500 bg-white/[0.04] border border-white/[0.06] px-2.5 py-1 rounded-full uppercase shrink-0">
                                                    <X className="w-3 h-3" /> Empty
                                                </span>
                                            )}
                                        </div>

                                        {isUploading ? (
                                            <div className="flex items-center gap-2 text-violet-400 py-1">
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                <span className="text-xs font-medium">Uploading...</span>
                                            </div>
                                        ) : file ? (
                                            <div className="rounded-xl bg-black/40 border border-white/[0.05] px-3 py-2">
                                                <p className="text-xs text-zinc-200 font-medium truncate">{file.file_name}</p>
                                                <p className="text-[10px] font-mono text-zinc-500 mt-0.5">{formatDate(file.uploaded_at)}</p>
                                            </div>
                                        ) : null}

                                        <div className="flex items-center gap-2 pt-1">
                                            {file ? (
                                                <>
                                                    <a
                                                        href={file.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex-1 text-center text-xs font-semibold py-2.5 rounded-xl text-zinc-200 bg-white/[0.05] hover:bg-white/[0.1] transition-colors border border-white/[0.08]"
                                                    >
                                                        Open
                                                    </a>
                                                    <button
                                                        onClick={() => fileInputRefs.current[slot.id]?.click()}
                                                        className="flex-1 text-center text-xs font-semibold py-2.5 rounded-xl text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 transition-colors border border-violet-500/25 cursor-pointer"
                                                        disabled={isUploading || isDeleting}
                                                    >
                                                        Replace
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(file)}
                                                        className="flex-1 text-center text-xs font-semibold py-2.5 rounded-xl text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 transition-colors border border-rose-500/25 flex items-center justify-center cursor-pointer"
                                                        disabled={isUploading || isDeleting}
                                                    >
                                                        {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Delete"}
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    onClick={() => fileInputRefs.current[slot.id]?.click()}
                                                    className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-violet-200 py-2.5 rounded-xl bg-violet-500/15 border border-violet-400/30 hover:bg-violet-500/25 transition-all cursor-pointer"
                                                    disabled={isUploading}
                                                >
                                                    <UploadCloud className="w-3.5 h-3.5" />
                                                    <span>Upload File</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop Frosted Glass Table */}
                        <div className="hidden md:block relative overflow-hidden bg-[#090b12]/80 border border-white/[0.08] rounded-2xl backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/45 to-transparent" />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm whitespace-nowrap">
                                    <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-500 text-[10px] font-mono uppercase tracking-[0.16em] font-semibold">
                                        <tr>
                                            <th className="px-6 py-4">Document Type</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">File Name</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.05] font-[family-name:var(--font-body)]">
                                        {DOC_SLOTS.map((slot) => {
                                            const file = filesByType[slot.id];
                                            const isUploading = uploadingSlots[slot.id];
                                            const isDeleting = deletingId === file?.id;
                                            const isDragOver = dragSlot === slot.id;

                                            return (
                                                <tr
                                                    key={slot.id}
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        setDragSlot(slot.id);
                                                    }}
                                                    onDragLeave={() => setDragSlot((prev) => (prev === slot.id ? null : prev))}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        setDragSlot(null);
                                                        const dropped = e.dataTransfer.files?.[0];
                                                        if (dropped && !isUploading) handleUploadFile(dropped, slot.id);
                                                    }}
                                                    className={`transition-colors group ${
                                                        isDragOver ? "bg-violet-500/15" : "hover:bg-white/[0.025]"
                                                    }`}
                                                >
                                                    {/* Document Type */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3.5">
                                                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                                                                <FileText className="w-4 h-4 text-violet-400" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold text-white">{slot.label}</p>
                                                                <p className="text-xs text-zinc-500">{slot.desc}</p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Status Badge */}
                                                    <td className="px-6 py-4">
                                                        {file ? (
                                                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-full uppercase tracking-wider">
                                                                <Check className="w-3 h-3" />
                                                                Uploaded
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-zinc-500 bg-white/[0.04] border border-white/[0.06] px-3 py-1 rounded-full uppercase tracking-wider">
                                                                <X className="w-3 h-3" />
                                                                Pending
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* File Name */}
                                                    <td className="px-6 py-4 max-w-[220px] truncate">
                                                        {isUploading ? (
                                                            <div className="flex items-center gap-2 text-violet-400">
                                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                <span className="text-xs font-medium">Uploading...</span>
                                                            </div>
                                                        ) : file ? (
                                                            <div className="flex flex-col">
                                                                <span className="text-[13px] text-zinc-200 font-medium truncate" title={file.file_name}>
                                                                    {file.file_name}
                                                                </span>
                                                                <span className="text-[11px] font-mono text-zinc-500 mt-0.5">
                                                                    {formatDate(file.uploaded_at)}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-zinc-600 text-xs font-mono">Drop file or click Upload</span>
                                                        )}
                                                    </td>

                                                    {/* Actions */}
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            {file ? (
                                                                <>
                                                                    <a
                                                                        href={file.file_url}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] transition-colors border border-white/[0.08]"
                                                                    >
                                                                        <ExternalLink className="w-3 h-3" />
                                                                        Open
                                                                    </a>
                                                                    <button
                                                                        onClick={() => fileInputRefs.current[slot.id]?.click()}
                                                                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-violet-300 hover:text-white bg-violet-500/10 hover:bg-violet-500/20 transition-colors border border-violet-500/25 cursor-pointer"
                                                                        disabled={isUploading || isDeleting}
                                                                    >
                                                                        <UploadCloud className="w-3 h-3" />
                                                                        Replace
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(file)}
                                                                        className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 transition-colors border border-rose-500/20 min-w-[74px] cursor-pointer"
                                                                        disabled={isUploading || isDeleting}
                                                                    >
                                                                        {isDeleting ? (
                                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                        ) : (
                                                                            <>
                                                                                <Trash2 className="w-3 h-3" />
                                                                                Delete
                                                                            </>
                                                                        )}
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <button
                                                                    onClick={() => fileInputRefs.current[slot.id]?.click()}
                                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200 hover:text-white px-4 py-2 rounded-xl bg-violet-500/15 border border-violet-400/30 hover:bg-violet-500/25 transition-all cursor-pointer"
                                                                    disabled={isUploading}
                                                                >
                                                                    <UploadCloud className="w-3.5 h-3.5" />
                                                                    Upload
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

export default function EmployeeProjectWorkspace({ params }: { params: Promise<{ id: string }> }) {
    const unwrappedParams = use(params);
    return <WorkspaceContent id={unwrappedParams.id} />;
}
