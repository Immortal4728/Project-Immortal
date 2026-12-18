"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Cropper, { Area } from "react-easy-crop";
import {
    FolderKanban,
    Clock,
    CheckCircle,
    XCircle,
    Download,
    Video,
    Calendar,
    Timer,
    ExternalLink,
    LogOut,
    FileText,
    ArrowLeft,
    Tag,
    BookOpen,
    Code2,
    PlayCircle,
    FileArchive,
    Presentation,
    ClipboardList,
    Layers,
    Users,
    Camera,
    Loader2,
    X,
    ZoomIn,
    ZoomOut,
    KeyRound,
    Eye,
    EyeOff,
    Sparkles,
    Mail,
    Phone,
    ArrowUpRight,
    Copy,
    Check,
    MessageSquare,
    Send,
    Terminal,
    CreditCard,
    ShieldCheck,
} from "lucide-react";
import { LogoutModal } from "@/frontend/components/ui/logout-modal";
import { StudentDashboardSkeleton } from "@/frontend/components/ui/dashboard-skeletons";

/* ─── Types ─── */

interface ProjectFile {
    id: string;
    project_id: string;
    document_type?: string;
    file_name: string;
    file_url: string;
    uploaded_at: string;
}

interface Project {
    id: string;
    name: string;
    email: string;
    phone: string;
    project_title: string;
    domain: string;
    description: string;
    status: string;
    payment_status: string | null;
    meeting_link: string | null;
    meeting_date: string | null;
    meeting_time: string | null;
    created_at: string;
    updated_at: string;
    order_id: string | null;
    student_profile_photo?: string;
    progress_stage?: string;
    password_changed?: boolean;
    tech_stack?: string;
    setup_instructions?: string;
    demo_url?: string;
    files: ProjectFile[];
}

interface SupportRequestItem {
    id: string;
    topic: string;
    message: string;
    status: string;
    admin_reply?: string;
    created_at: string;
}

/* ─── Crop Helpers ─── */
function createImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener("load", () => resolve(image));
        image.addEventListener("error", (error) => reject(error));
        image.setAttribute("crossOrigin", "anonymous");
        image.src = url;
    });
}

async function getCroppedImg(
    imageSrc: string,
    pixelCrop: Area,
): Promise<string> {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const size = Math.min(pixelCrop.width, pixelCrop.height);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2d context");
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        size,
        size,
    );
    return canvas.toDataURL("image/png", 0.92);
}

/* ─── Progress Stage Config ─── */
const STAGES = [
    { key: "submitted", label: "Submitted" },
    { key: "review", label: "Review" },
    { key: "approved", label: "Approved" },
    { key: "development", label: "Development" },
    { key: "delivery", label: "Delivery" },
    { key: "completed", label: "Completed" },
];

const DOCUMENT_TYPES = [
    { key: "record", type: "Project Record", subtitle: "Final record book document", icon: ClipboardList },
    { key: "ppt", type: "PPT Presentation", subtitle: "Project presentation slides", icon: Presentation },
    { key: "viva", type: "Viva Questions", subtitle: "Expected viva Q&A bank", icon: FileText },
    { key: "notes", type: "Internal Notes", subtitle: "Architecture & guidance notes", icon: BookOpen },
];

function getStageIndex(status: string): number {
    const s = status?.toLowerCase() || "pending";
    const map: Record<string, number> = {
        pending: 0,
        submitted: 0,
        review: 1,
        "in review": 1,
        approved: 2,
        development: 3,
        "in development": 3,
        "in progress": 3,
        delivery: 4,
        delivered: 4,
        completed: 5,
        done: 5,
    };
    return map[s] ?? 0;
}

/* ─── Status Badge ─── */
function StatusBadge({ status }: { status: string }) {
    const s = status?.toLowerCase() || "pending";
    const config = {
        pending: {
            bg: "bg-amber-500/10 border-amber-500/25",
            dot: "bg-amber-400",
            text: "text-amber-300",
            label: "Pending Review",
        },
        submitted: {
            bg: "bg-indigo-500/10 border-indigo-500/25",
            dot: "bg-indigo-400",
            text: "text-indigo-300",
            label: "Submitted",
        },
        approved: {
            bg: "bg-emerald-500/10 border-emerald-500/25",
            dot: "bg-emerald-400",
            text: "text-emerald-300",
            label: "Approved",
        },
        rejected: {
            bg: "bg-rose-500/10 border-rose-500/25",
            dot: "bg-rose-400",
            text: "text-rose-300",
            label: "Rejected",
        },
        development: {
            bg: "bg-indigo-500/15 border-indigo-400/30",
            dot: "bg-indigo-400 animate-pulse",
            text: "text-indigo-300",
            label: "In Development",
        },
        "in development": {
            bg: "bg-indigo-500/15 border-indigo-400/30",
            dot: "bg-indigo-400 animate-pulse",
            text: "text-indigo-300",
            label: "In Development",
        },
        delivery: {
            bg: "bg-teal-500/10 border-teal-500/25",
            dot: "bg-teal-400",
            text: "text-teal-300",
            label: "Delivery Ready",
        },
        completed: {
            bg: "bg-emerald-500/15 border-emerald-400/30",
            dot: "bg-emerald-400",
            text: "text-emerald-300",
            label: "Completed",
        },
    }[s] || {
        bg: "bg-white/[0.05] border-white/[0.1]",
        dot: "bg-zinc-400",
        text: "text-zinc-300",
        label: status,
    };

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold tracking-wide ${config.bg} ${config.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {config.label}
        </span>
    );
}

/* ─── Glass Card Wrapper ─── */
function GlassCard({
    eyebrow,
    title,
    icon: Icon,
    accent = "indigo",
    rightSlot,
    children,
    className = "",
}: {
    eyebrow?: string;
    title: string;
    icon: React.ElementType;
    accent?: "indigo" | "emerald" | "teal";
    rightSlot?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}) {
    const iconAccent = {
        indigo: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
        emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
        teal: "bg-teal-500/10 border-teal-500/20 text-teal-400",
    }[accent];

    return (
        <div className={`relative rounded-2xl bg-[#090b12]/80 border border-white/[0.06] backdrop-blur-2xl overflow-hidden shadow-[0_24px_64px_-24px_rgba(0,0,0,0.85)] ${className}`}>
            <div className="p-5 sm:p-6 md:p-7 space-y-5">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconAccent}`}>
                            <Icon className="w-4.5 h-4.5" />
                        </div>
                        <div className="min-w-0">
                            {eyebrow && (
                                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500 block">
                                    {eyebrow}
                                </span>
                            )}
                            <h2 className="text-base sm:text-lg font-bold tracking-tight text-white font-[family-name:var(--font-heading)] truncate">
                                {title}
                            </h2>
                        </div>
                    </div>
                    {rightSlot}
                </div>
                {children}
            </div>
        </div>
    );
}

/* ─── Empty State ─── */
function EmptyState({ icon: Icon, title, message }: { icon: React.ElementType; title?: string; message: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-10 px-4 rounded-xl bg-black/25 border border-white/[0.04] space-y-3 text-center">
            <div className="w-11 h-11 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                <Icon className="w-5 h-5 text-zinc-500" />
            </div>
            {title && <p className="text-sm font-medium text-zinc-300">{title}</p>}
            <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">{message}</p>
        </div>
    );
}

/* ─── Progress Tracker ─── */
function ProgressTracker({ status }: { status: string }) {
    const currentIndex = getStageIndex(status);
    const pct = (currentIndex / (STAGES.length - 1)) * 100;

    return (
        <div className="w-full space-y-5">
            {/* Desktop Horizontal Pipeline */}
            <div className="hidden md:block relative pt-2 pb-1">
                <div className="absolute top-[22px] left-[calc(8.33%)] right-[calc(8.33%)] h-[2px] bg-white/[0.06] rounded-full" />
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(pct / 100) * (100 - 16.66)}%` }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="absolute top-[22px] left-[calc(8.33%)] h-[2px] bg-gradient-to-r from-indigo-500 via-emerald-400 to-emerald-400 rounded-full shadow-[0_0_12px_rgba(52,211,153,0.45)]"
                />

                <div className="grid grid-cols-6 relative z-10">
                    {STAGES.map((stage, i) => {
                        const isCompleted = i < currentIndex;
                        const isCurrent = i === currentIndex;

                        return (
                            <div key={stage.key} className="flex flex-col items-center">
                                <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                                        isCompleted
                                            ? "bg-emerald-500/15 border-emerald-400 text-emerald-400 shadow-[0_0_16px_-4px_rgba(52,211,153,0.6)]"
                                            : isCurrent
                                                ? "bg-[#090b12] border-indigo-400 text-white shadow-[0_0_18px_-3px_rgba(129,140,248,0.65)]"
                                                : "bg-[#090b12] border-white/[0.1] text-zinc-500"
                                    }`}
                                >
                                    {isCompleted ? (
                                        <CheckCircle className="w-4 h-4" />
                                    ) : isCurrent ? (
                                        <span className="relative flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-400" />
                                        </span>
                                    ) : (
                                        <span className="text-xs font-mono font-semibold">{i + 1}</span>
                                    )}
                                </div>
                                <span
                                    className={`mt-3 text-xs font-semibold tracking-wide ${
                                        isCompleted
                                            ? "text-emerald-300"
                                            : isCurrent
                                                ? "text-white"
                                                : "text-zinc-500"
                                    }`}
                                >
                                    {stage.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Mobile Vertical Timeline */}
            <div className="md:hidden space-y-2.5">
                {STAGES.map((stage, i) => {
                    const isCompleted = i < currentIndex;
                    const isCurrent = i === currentIndex;

                    return (
                        <div key={stage.key} className="flex items-center gap-3 p-2.5 rounded-xl bg-black/25 border border-white/[0.04]">
                            <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 shrink-0 ${
                                    isCompleted
                                        ? "bg-emerald-500/15 border-emerald-400 text-emerald-400"
                                        : isCurrent
                                            ? "bg-[#090b12] border-indigo-400 text-indigo-300"
                                            : "bg-transparent border-white/[0.1] text-zinc-500"
                                }`}
                            >
                                {isCompleted ? (
                                    <CheckCircle className="w-3.5 h-3.5" />
                                ) : isCurrent ? (
                                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                                ) : (
                                    <span className="text-[10px] font-mono font-semibold">{i + 1}</span>
                                )}
                            </div>
                            <span
                                className={`text-sm font-medium flex-1 ${
                                    isCompleted ? "text-emerald-300" : isCurrent ? "text-white font-semibold" : "text-zinc-500"
                                }`}
                            >
                                {stage.label}
                            </span>
                            {isCurrent && (
                                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                                    Current
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ────────────────────────────────────────────
   ─── Main Student Dashboard ───
   ──────────────────────────────────────────── */
export default function StudentDashboardPage() {
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedIdx, setSelectedIdx] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showLogout, setShowLogout] = useState(false);

    // Password change modal states
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);
    const [isFirstLoginPrompt, setIsFirstLoginPrompt] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

    // Customer utility states
    const [copiedOrder, setCopiedOrder] = useState(false);
    const [copiedSetup, setCopiedSetup] = useState(false);
    const [supportRequests, setSupportRequests] = useState<SupportRequestItem[]>([]);
    const [supportModalOpen, setSupportModalOpen] = useState(false);
    const [supportTopic, setSupportTopic] = useState("Question");
    const [supportMessage, setSupportMessage] = useState("");
    const [sendingSupport, setSendingSupport] = useState(false);
    const [supportFeedback, setSupportFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const hasFetched = useRef(false);

    // Profile photo upload states
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [cropModalOpen, setCropModalOpen] = useState(false);
    const [cropImage, setCropImage] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [uploading, setUploading] = useState(false);

    const onFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setCropImage(reader.result as string);
            setCropModalOpen(true);
            setCrop({ x: 0, y: 0 });
            setZoom(1);
        };
        reader.readAsDataURL(file);
        e.target.value = "";
    };

    const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
        setCroppedAreaPixels(croppedPixels);
    }, []);

    const handleSaveCrop = async () => {
        if (!cropImage || !croppedAreaPixels) return;
        try {
            setUploading(true);
            const croppedBase64 = await getCroppedImg(cropImage, croppedAreaPixels);

            const res = await fetch("/api/student/profile/upload", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ image: croppedBase64 }),
            });
            const data = await res.json();

            if (data.success) {
                setProjects((prev) =>
                    prev.map((p) => ({ ...p, student_profile_photo: data.url }))
                );
            }
        } catch (err) {
            console.error("Upload error:", err);
        } finally {
            setUploading(false);
            setCropModalOpen(false);
            setCropImage(null);
        }
    };

    useEffect(() => {
        if (hasFetched.current) return;
        hasFetched.current = true;
        fetchProjects();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleCopyOrder = async (orderId: string) => {
        try {
            await navigator.clipboard.writeText(orderId);
            setCopiedOrder(true);
            setTimeout(() => setCopiedOrder(false), 1800);
        } catch {
            // Clipboard fallback ignored
        }
    };

    const handleCopySetup = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedSetup(true);
            setTimeout(() => setCopiedSetup(false), 1800);
        } catch {
            // Clipboard fallback ignored
        }
    };

    const handleSendSupport = async (e: React.FormEvent) => {
        e.preventDefault();
        setSupportFeedback(null);
        if (supportMessage.trim().length < 5) {
            setSupportFeedback({ type: "error", text: "Please enter at least 5 characters." });
            return;
        }
        setSendingSupport(true);
        try {
            const current = projects[selectedIdx] || projects[0];
            const res = await fetch("/api/student/support", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    topic: supportTopic,
                    message: supportMessage,
                    projectTitle: current?.project_title,
                    orderId: current?.order_id,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                setSupportFeedback({ type: "error", text: data?.error || "Failed to send message." });
                return;
            }
            if (data.item) {
                setSupportRequests((prev) => [data.item, ...prev]);
            }
            setSupportFeedback({ type: "success", text: "Sent! Our engineering team will reach out shortly." });
            setSupportMessage("");
            setTimeout(() => {
                setSupportModalOpen(false);
                setSupportFeedback(null);
            }, 1400);
        } catch {
            setSupportFeedback({ type: "error", text: "Network error. Please try again." });
        } finally {
            setSendingSupport(false);
        }
    };

    const fetchProjects = async () => {
        try {
            const res = await fetch("/api/student/session", {
                method: "GET",
                credentials: "include",
            });

            const data = await res.json();

            if (data && data.success) {
                setProjects(data.data);
                if (Array.isArray(data.supportRequests)) {
                    setSupportRequests(data.supportRequests);
                }
                if (data.data?.[0]?.password_changed === false) {
                    setIsFirstLoginPrompt(true);
                    setPasswordModalOpen(true);
                }
            } else if (res.status === 401) {
                router.push("/student/login");
                return;
            } else {
                setError(data?.error || "Failed to load project data.");
            }
        } catch (err) {
            console.error("Dashboard fetch error:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmLogout = async () => {
        await fetch("/api/logout", { method: "POST" });
        window.location.href = "/";
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError(null);
        setPasswordSuccess(null);

        if (newPassword.length < 6) {
            setPasswordError("Password must be at least 6 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError("Passwords do not match.");
            return;
        }

        try {
            setSavingPassword(true);
            const res = await fetch("/api/student/change-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ newPassword, confirmPassword }),
            });
            const data = await res.json();

            if (!res.ok || !data.success) {
                setPasswordError(data.error || "Failed to update password.");
                return;
            }

            setProjects((prev) =>
                prev.map((p) => ({ ...p, password_changed: true }))
            );
            setIsFirstLoginPrompt(false);
            setPasswordSuccess("Password updated! Use it on your next login.");
            setNewPassword("");
            setConfirmPassword("");
            setTimeout(() => {
                setPasswordModalOpen(false);
                setPasswordSuccess(null);
            }, 1200);
        } catch (err) {
            console.error("Change password error:", err);
            setPasswordError("Something went wrong. Please try again.");
        } finally {
            setSavingPassword(false);
        }
    };

    const formatDate = (dateStr: string | null | undefined) => {
        if (!dateStr) return null;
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
        return <StudentDashboardSkeleton />;
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#05060a] flex items-center justify-center p-6 font-[family-name:var(--font-body)]">
                <div className="max-w-md w-full bg-[#090b12]/90 border border-white/[0.08] backdrop-blur-2xl rounded-2xl p-8 text-center space-y-4 shadow-2xl">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
                        <XCircle className="w-6 h-6 text-rose-400" />
                    </div>
                    <p className="text-zinc-200 font-medium text-sm">{error}</p>
                    <button
                        onClick={() => router.push("/student/login")}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Student Login
                    </button>
                </div>
            </div>
        );
    }

    const project = projects[selectedIdx] || projects[0];
    const coreDocKeys = new Set(DOCUMENT_TYPES.map((d) => d.key));
    const docsUploadedCount = DOCUMENT_TYPES.filter(({ key }) =>
        (project?.files || []).some((d) => d.document_type === key)
    ).length;
    const extraDeliverables = (project?.files || []).filter(
        (f) => !coreDocKeys.has(f.document_type || "")
    );

    return (
        <div className="relative min-h-screen bg-[#05060a] text-white font-[family-name:var(--font-body)] overflow-x-hidden">
            {/* Ambient Obsidian Glows */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-indigo-500/[0.07] blur-[140px]" />
                <div className="absolute top-1/3 -right-32 w-[460px] h-[460px] rounded-full bg-emerald-500/[0.06] blur-[140px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6"
            >
                {/* ─── Top Portal Bar ─── */}
                <header className="flex flex-wrap items-center justify-between gap-4 pb-2">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-black/60 border border-white/[0.12] overflow-hidden flex items-center justify-center shadow-lg">
                            <img
                                src="/company-logo.png"
                                alt="Project Immortal"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-bold tracking-tight text-white font-[family-name:var(--font-heading)]">
                                    Project Immortal
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono uppercase tracking-[0.18em] text-emerald-400">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    Student Portal
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => {
                                setIsFirstLoginPrompt(false);
                                setPasswordError(null);
                                setPasswordSuccess(null);
                                setNewPassword("");
                                setConfirmPassword("");
                                setPasswordModalOpen(true);
                            }}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
                        >
                            <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Change Password</span>
                        </button>
                        <button
                            onClick={() => setShowLogout(true)}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] hover:bg-rose-500/10 border border-white/[0.08] hover:border-rose-500/25 text-xs font-semibold text-zinc-300 hover:text-rose-300 transition-colors cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </header>

                {/* ─── Multi-Project Switcher (if multiple submissions) ─── */}
                {projects.length > 1 && (
                    <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-[#090b12]/80 border border-white/[0.06] backdrop-blur-xl">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 px-2.5 flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-indigo-400" />
                            Your Projects ({projects.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {projects.map((p, idx) => (
                                <button
                                    key={p.id}
                                    onClick={() => setSelectedIdx(idx)}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                                        idx === selectedIdx
                                            ? "bg-indigo-500/15 border-indigo-400/35 text-white shadow-[0_0_16px_-6px_rgba(99,102,241,0.6)]"
                                            : "bg-white/[0.02] border-white/[0.06] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.05]"
                                    }`}
                                >
                                    {p.project_title || `Project #${idx + 1}`}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════
                    § 1 — Hero Student & Project Identity Banner
                   ═══════════════════════════════════════════ */}
                <section className="relative rounded-2xl bg-[#090b12]/85 border border-white/[0.07] backdrop-blur-2xl overflow-hidden shadow-[0_24px_64px_-24px_rgba(0,0,0,0.85)]">
                    <div className="h-[2px] w-full bg-gradient-to-r from-indigo-500 via-emerald-400 to-transparent" />
                    <div className="p-5 sm:p-7 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
                            {/* Circular Avatar */}
                            <div
                                className="relative shrink-0 self-start sm:self-auto group/avatar cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500/20 to-emerald-500/15 flex items-center justify-center text-white text-2xl sm:text-3xl font-bold ring-2 ring-emerald-400/25 ring-offset-2 ring-offset-[#090b12] shadow-xl">
                                    {project?.student_profile_photo ? (
                                        <img
                                            src={project.student_profile_photo}
                                            alt={project.name}
                                            className="w-full h-full object-cover rounded-full"
                                        />
                                    ) : (
                                        <span className="font-[family-name:var(--font-heading)]">
                                            {project?.name?.charAt(0)?.toUpperCase() || "S"}
                                        </span>
                                    )}
                                </div>
                                <div className="absolute inset-0 rounded-full bg-black/65 flex flex-col items-center justify-center gap-1 opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                                    {uploading ? (
                                        <Loader2 className="w-5 h-5 text-white animate-spin" />
                                    ) : (
                                        <>
                                            <Camera className="w-4 h-4 text-emerald-400" />
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-white">Photo</span>
                                        </>
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={onFileSelected}
                                />
                            </div>

                            {/* Identity & Project Headline */}
                            <div className="space-y-2 min-w-0">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-indigo-400/80">
                                        Active Workspace
                                    </span>
                                    <StatusBadge status={project?.status || "pending"} />
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-heading)] break-words">
                                    {project?.project_title || "Your Project Workspace"}
                                </h1>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
                                    <span className="inline-flex items-center gap-1.5 text-zinc-300 font-medium">
                                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                                        {project?.name || "Student"}
                                    </span>
                                    {project?.email && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <Mail className="w-3.5 h-3.5 text-zinc-500" />
                                            {project.email}
                                        </span>
                                    )}
                                    {project?.phone && (
                                        <span className="inline-flex items-center gap-1.5 font-mono">
                                            <Phone className="w-3.5 h-3.5 text-zinc-500" />
                                            {project.phone}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Quick Metrics Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3 shrink-0">
                            <div className="rounded-xl bg-black/35 border border-white/[0.06] px-4 py-3 space-y-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">Order ID</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs sm:text-sm font-mono font-semibold text-white flex items-center gap-1.5">
                                        <Tag className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                        {project?.order_id || "Pending"}
                                    </span>
                                    {project?.order_id && (
                                        <button
                                            type="button"
                                            onClick={() => handleCopyOrder(project.order_id!)}
                                            title="Copy Order ID"
                                            className="p-1 rounded-md bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                                        >
                                            {copiedOrder ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="rounded-xl bg-black/35 border border-white/[0.06] px-4 py-3 space-y-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">Domain</span>
                                <span className="text-xs sm:text-sm font-semibold text-zinc-200 truncate block max-w-[140px]">
                                    {project?.domain || "Custom"}
                                </span>
                            </div>
                            <div className="col-span-2 sm:col-span-1 rounded-xl bg-black/35 border border-white/[0.06] px-4 py-3 space-y-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">Docs Ready</span>
                                <span className="text-xs sm:text-sm font-semibold text-emerald-400">
                                    {docsUploadedCount} / {DOCUMENT_TYPES.length} Uploaded
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════
                    § 2 — Live Pipeline Progress
                   ═══════════════════════════════════════════ */}
                <GlassCard
                    eyebrow="Delivery Lifecycle"
                    title="Project Progress"
                    icon={Clock}
                    accent="emerald"
                    rightSlot={
                        <span className="text-xs font-mono text-zinc-400 bg-white/[0.03] border border-white/[0.06] px-3 py-1 rounded-full">
                            Stage {getStageIndex(project?.progress_stage || project?.status || "pending") + 1} of {STAGES.length}
                        </span>
                    }
                >
                    <ProgressTracker status={project?.progress_stage || project?.status || "pending"} />
                </GlassCard>

                {/* ═══════════════════════════════════════════
                    § 3 — Project Overview + Mentorship Meeting
                   ═══════════════════════════════════════════ */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Project Overview — 7 cols */}
                    <GlassCard
                        eyebrow="Specification"
                        title="Project Overview"
                        icon={FolderKanban}
                        accent="indigo"
                        className="lg:col-span-7"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="rounded-xl bg-black/30 border border-white/[0.05] p-3.5 space-y-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                                    Submitted Date
                                </span>
                                <span className="text-sm font-medium text-zinc-200">
                                    {formatDate(project?.created_at) || "—"}
                                </span>
                            </div>
                            <div className="rounded-xl bg-black/30 border border-white/[0.05] p-3.5 space-y-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                                    Last Updated
                                </span>
                                <span className="text-sm font-medium text-zinc-200">
                                    {formatDate(project?.updated_at || project?.created_at) || "—"}
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl bg-black/30 border border-white/[0.05] p-4 space-y-2">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                                Project Requirements & Scope
                            </span>
                            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                                {project?.description || "No project description provided."}
                            </p>
                        </div>
                    </GlassCard>

                    {/* Mentorship Meeting — 5 cols */}
                    <GlassCard
                        eyebrow="Live Session"
                        title="Mentorship Meeting"
                        icon={Video}
                        accent="teal"
                        className="lg:col-span-5"
                    >
                        {project?.meeting_link || project?.meeting_date ? (
                            <div className="space-y-4">
                                <div className="flex items-center gap-3.5 p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-emerald-500/5 border border-indigo-400/20">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
                                        <Users className="w-5 h-5 text-indigo-300" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-indigo-300/80 font-mono uppercase tracking-wider">Engineering Review</p>
                                        <p className="text-sm text-white font-semibold">Project Immortal Mentor</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                                    {project.meeting_date && (
                                        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-black/30 border border-white/[0.05]">
                                            <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                                            <div>
                                                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Date</p>
                                                <p className="text-xs sm:text-sm font-medium text-zinc-100">{project.meeting_date}</p>
                                            </div>
                                        </div>
                                    )}
                                    {project.meeting_time && (
                                        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-black/30 border border-white/[0.05]">
                                            <Timer className="w-4 h-4 text-indigo-400 shrink-0" />
                                            <div>
                                                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Time</p>
                                                <p className="text-xs sm:text-sm font-medium text-zinc-100">{project.meeting_time}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {project.meeting_link && (
                                    <a
                                        href={project.meeting_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 hover:opacity-95 transition-opacity text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(99,102,241,0.5)]"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        Join Live Meeting
                                    </a>
                                )}
                            </div>
                        ) : (
                            <EmptyState
                                icon={Video}
                                title="No meeting scheduled yet"
                                message="Once our engineering team schedules a project walkthrough or viva briefing, your join link will appear here."
                            />
                        )}
                    </GlassCard>
                </div>

                {/* ═══════════════════════════════════════════
                    § 4 — Project Documentation (4 Core Slots)
                   ═══════════════════════════════════════════ */}
                <GlassCard
                    eyebrow="Academic & Engineering Docs"
                    title="Project Documentation"
                    icon={BookOpen}
                    accent="emerald"
                    rightSlot={
                        <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                            {docsUploadedCount}/{DOCUMENT_TYPES.length} Ready
                        </span>
                    }
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {DOCUMENT_TYPES.map(({ key, type, subtitle, icon: Icon }) => {
                            const doc = (project?.files || []).find((d: ProjectFile) => d.document_type === key);
                            const isAvailable = !!doc;

                            return (
                                <div
                                    key={key}
                                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border transition-all ${
                                        isAvailable
                                            ? "bg-black/35 border-emerald-500/20 hover:border-emerald-400/35"
                                            : "bg-black/20 border-white/[0.05]"
                                    }`}
                                >
                                    <div className="flex items-start gap-3.5 min-w-0">
                                        <div
                                            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                                                isAvailable
                                                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                                                    : "bg-white/[0.03] border-white/[0.06] text-zinc-500"
                                            }`}
                                        >
                                            <Icon className="w-4.5 h-4.5" />
                                        </div>
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-semibold text-white">{type}</h3>
                                                {isAvailable ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-semibold">
                                                        <CheckCircle className="w-3 h-3" />
                                                        Uploaded
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-zinc-500 text-[10px] font-medium">
                                                        Pending
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-zinc-500 truncate">
                                                {doc ? doc.file_name : subtitle}
                                            </p>
                                        </div>
                                    </div>

                                    <a
                                        href={isAvailable ? doc.file_url : undefined}
                                        target={isAvailable ? "_blank" : undefined}
                                        rel={isAvailable ? "noopener noreferrer" : undefined}
                                        onClick={(e) => {
                                            if (!isAvailable) e.preventDefault();
                                        }}
                                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                                            isAvailable
                                                ? "bg-emerald-500 hover:bg-emerald-400 text-black cursor-pointer shadow-[0_6px_20px_-6px_rgba(16,185,129,0.45)]"
                                                : "bg-white/[0.03] border border-white/[0.06] text-zinc-600 cursor-not-allowed"
                                        }`}
                                    >
                                        <span>{isAvailable ? "Open File" : "Waiting"}</span>
                                        {isAvailable && <ArrowUpRight className="w-3.5 h-3.5" />}
                                    </a>
                                </div>
                            );
                        })}
                    </div>
                </GlassCard>

                {/* ═══════════════════════════════════════════
                    § 5 — Extra Deliverables (only non-core files)
                   ═══════════════════════════════════════════ */}
                {extraDeliverables.length > 0 && (
                    <GlassCard
                        eyebrow="Repository & Packages"
                        title="Project Deliverables"
                        icon={Download}
                        accent="indigo"
                        rightSlot={
                            <span className="text-xs font-mono text-zinc-400 bg-white/[0.03] border border-white/[0.06] px-3 py-1 rounded-full">
                                {extraDeliverables.length} {extraDeliverables.length === 1 ? "file" : "files"}
                            </span>
                        }
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {extraDeliverables.map((file) => {
                                const ext = file.file_name?.split(".").pop()?.toLowerCase() || "";
                                let FileIcon = FileText;
                                let iconTone = "bg-indigo-500/10 border-indigo-500/20 text-indigo-400";

                                if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) {
                                    FileIcon = FileArchive;
                                    iconTone = "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
                                } else if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext)) {
                                    FileIcon = PlayCircle;
                                    iconTone = "bg-violet-500/10 border-violet-500/20 text-violet-400";
                                } else if (["js", "ts", "py", "java", "cpp", "c", "html", "css"].includes(ext)) {
                                    FileIcon = Code2;
                                    iconTone = "bg-amber-500/10 border-amber-500/20 text-amber-400";
                                }

                                return (
                                    <a
                                        key={file.id}
                                        href={file.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3.5 p-4 rounded-xl border border-white/[0.06] bg-black/30 hover:bg-white/[0.04] hover:border-indigo-400/30 transition-all group/file"
                                    >
                                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconTone}`}>
                                            <FileIcon className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-zinc-100 font-medium truncate group-hover/file:text-white">
                                                {file.file_name}
                                            </p>
                                            <p className="text-[11px] text-zinc-500 mt-0.5 font-mono">
                                                {formatDate(file.uploaded_at)}
                                            </p>
                                        </div>
                                        <div className="w-8 h-8 rounded-lg bg-white/[0.04] group-hover/file:bg-indigo-500/15 flex items-center justify-center shrink-0 transition-colors">
                                            <Download className="w-4 h-4 text-zinc-400 group-hover/file:text-indigo-300 transition-colors" />
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    </GlassCard>
                )}

                {/* ═══════════════════════════════════════════
                    § 6 — Tech Stack & Setup Guide (if configured)
                   ═══════════════════════════════════════════ */}
                {(project?.tech_stack || project?.setup_instructions || project?.demo_url) && (
                    <GlassCard
                        eyebrow="Developer Guide"
                        title="Tech Stack & Setup Instructions"
                        icon={Terminal}
                        accent="indigo"
                        rightSlot={
                            project?.demo_url ? (
                                <a
                                    href={project.demo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-xs font-semibold text-indigo-300 transition-colors"
                                >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    Live Demo
                                </a>
                            ) : null
                        }
                    >
                        {project?.tech_stack && (
                            <div className="flex flex-wrap gap-2">
                                {project.tech_stack
                                    .split(",")
                                    .map((t) => t.trim())
                                    .filter(Boolean)
                                    .map((tech) => (
                                        <span
                                            key={tech}
                                            className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/25 text-indigo-300 text-xs font-medium"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                            </div>
                        )}

                        {project?.setup_instructions && (
                            <div className="relative rounded-xl bg-black/50 border border-white/[0.06] p-4">
                                <button
                                    type="button"
                                    onClick={() => handleCopySetup(project.setup_instructions!)}
                                    className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer"
                                >
                                    {copiedSetup ? (
                                        <><Check className="w-3 h-3 text-emerald-400" />Copied</>
                                    ) : (
                                        <><Copy className="w-3 h-3" />Copy</>
                                    )}
                                </button>
                                <pre className="text-xs sm:text-sm text-zinc-300 font-mono whitespace-pre-wrap pr-20 leading-relaxed">
                                    {project.setup_instructions}
                                </pre>
                            </div>
                        )}
                    </GlassCard>
                )}

                {/* ═══════════════════════════════════════════
                    § 7 — Project Handover & Support History
                   ═══════════════════════════════════════════ */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <GlassCard
                        eyebrow="Delivery Summary"
                        title="Project Handover Receipt"
                        icon={ShieldCheck}
                        accent="emerald"
                        className="lg:col-span-5"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3.5 rounded-xl bg-black/35 border border-white/[0.05]">
                                <span className="text-xs text-zinc-400">Order Reference</span>
                                <span className="text-xs font-mono font-semibold text-white">
                                    {project?.order_id || "Pending"}
                                </span>
                            </div>
                            <div className="flex items-center justify-between p-3.5 rounded-xl bg-black/35 border border-white/[0.05]">
                                <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                                    <CreditCard className="w-3.5 h-3.5 text-zinc-500" />
                                    Payment Status
                                </span>
                                <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                        project?.payment_status === "Paid"
                                            ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                                            : project?.payment_status === "Partial"
                                            ? "bg-indigo-500/10 border-indigo-500/25 text-indigo-300"
                                            : "bg-amber-500/10 border-amber-500/25 text-amber-300"
                                    }`}
                                >
                                    {project?.payment_status || "Pending"}
                                </span>
                            </div>
                            <div className="flex items-center justify-between p-3.5 rounded-xl bg-black/35 border border-white/[0.05]">
                                <span className="text-xs text-zinc-400">Documentation Package</span>
                                <span className="text-xs font-semibold text-emerald-400">
                                    {docsUploadedCount} / {DOCUMENT_TYPES.length} Ready
                                </span>
                            </div>
                            <div className="flex items-center justify-between p-3.5 rounded-xl bg-black/35 border border-white/[0.05]">
                                <span className="text-xs text-zinc-400">Project Approval</span>
                                <StatusBadge status={project?.status || "pending"} />
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard
                        eyebrow="Support Desk"
                        title="Need Help"
                        icon={MessageSquare}
                        accent="teal"
                        className="lg:col-span-7"
                        rightSlot={
                            <button
                                type="button"
                                onClick={() => {
                                    setSupportFeedback(null);
                                    setSupportModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-xs font-semibold text-emerald-300 transition-colors cursor-pointer"
                            >
                                + New Request
                            </button>
                        }
                    >
                        {supportRequests.length > 0 ? (
                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                                {supportRequests.map((reqItem) => {
                                    const isResolved = reqItem.status === "resolved";
                                    return (
                                        <div
                                            key={reqItem.id}
                                            className="p-4 rounded-xl bg-black/35 border border-white/[0.05] space-y-2"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-semibold text-white">
                                                    {reqItem.topic}
                                                </span>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                                                        isResolved
                                                            ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                                                            : "bg-amber-500/10 border-amber-500/25 text-amber-300"
                                                    }`}
                                                >
                                                    {isResolved ? "Resolved" : "Open"}
                                                </span>
                                            </div>
                                            <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">
                                                {reqItem.message}
                                            </p>
                                            {reqItem.admin_reply && (
                                                <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                                                    Team Note: {reqItem.admin_reply}
                                                </p>
                                            )}
                                            <p className="text-[10px] font-mono text-zinc-600">
                                                {formatDate(reqItem.created_at)}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <EmptyState
                                icon={MessageSquare}
                                title="No support requests yet"
                                message="Need a change or have a question? Click '+ New Request' above and your team will be notified right away."
                            />
                        )}
                    </GlassCard>
                </div>

                {/* ─── Footer ─── */}
                <footer className="text-center pt-4 pb-8">
                    <p className="text-xs text-zinc-600 font-mono">
                        Project Immortal © {new Date().getFullYear()} — Student Workspace
                    </p>
                </footer>
            </motion.div>

            <LogoutModal
                isOpen={showLogout}
                onClose={() => setShowLogout(false)}
                onConfirm={handleConfirmLogout}
            />

            {/* ════════════════════════════════════════════
                CROP PROFILE PHOTO MODAL
               ════════════════════════════════════════════ */}
            {cropModalOpen && cropImage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-[family-name:var(--font-body)]">
                    <div
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={() => { setCropModalOpen(false); setCropImage(null); }}
                    />
                    <div className="relative bg-[#090b12]/95 border border-white/[0.08] backdrop-blur-2xl rounded-2xl shadow-2xl w-full max-w-[480px] overflow-hidden">
                        <div className="h-[2px] w-full bg-gradient-to-r from-indigo-500 via-emerald-400 to-transparent" />
                        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                            <div>
                                <h3 className="text-base font-bold text-white tracking-tight font-[family-name:var(--font-heading)]">
                                    Crop Profile Photo
                                </h3>
                                <p className="text-xs text-zinc-500 mt-0.5">Drag to reposition, scroll to zoom</p>
                            </div>
                            <button
                                onClick={() => { setCropModalOpen(false); setCropImage(null); }}
                                className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="relative w-full h-[260px] sm:h-[320px] bg-black">
                            <Cropper
                                image={cropImage}
                                crop={crop}
                                zoom={zoom}
                                aspect={1}
                                cropShape="round"
                                showGrid={false}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={onCropComplete}
                                style={{
                                    containerStyle: { background: "#05060a" },
                                    cropAreaStyle: {
                                        border: "2px solid rgba(52, 211, 153, 0.7)",
                                        boxShadow: "0 0 0 9999px rgba(0,0,0,0.78)",
                                    },
                                }}
                            />
                        </div>

                        <div className="px-6 py-4 border-t border-white/[0.06]">
                            <div className="flex items-center gap-3">
                                <ZoomOut className="w-4 h-4 text-zinc-500 shrink-0" />
                                <input
                                    type="range"
                                    min={1}
                                    max={3}
                                    step={0.05}
                                    value={zoom}
                                    onChange={(e) => setZoom(Number(e.target.value))}
                                    className="flex-1 h-1.5 rounded-full appearance-none bg-zinc-800 accent-emerald-400 cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer"
                                />
                                <ZoomIn className="w-4 h-4 text-zinc-500 shrink-0" />
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-white/[0.06] flex items-center justify-end gap-3">
                            <button
                                onClick={() => { setCropModalOpen(false); setCropImage(null); }}
                                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveCrop}
                                disabled={uploading}
                                className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-black bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 cursor-pointer"
                            >
                                {uploading ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" />Saving...</>
                                ) : (
                                    "Save Photo"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ════════════════════════════════════════════
                CHANGE / FIRST-LOGIN PASSWORD MODAL
               ════════════════════════════════════════════ */}
            {passwordModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-[family-name:var(--font-body)]">
                    <div
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={() => {
                            if (!savingPassword) setPasswordModalOpen(false);
                        }}
                    />
                    <div className="relative bg-[#090b12]/95 border border-white/[0.08] backdrop-blur-2xl rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="h-[2px] w-full bg-gradient-to-r from-emerald-400 via-indigo-500 to-transparent" />
                        <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                    <KeyRound className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-white tracking-tight font-[family-name:var(--font-heading)]">
                                        {isFirstLoginPrompt ? "Set Your Personal Password" : "Change Password"}
                                    </h3>
                                    <p className="text-xs text-zinc-400 mt-0.5">
                                        {isFirstLoginPrompt
                                            ? "Replace your temporary password with one you'll remember."
                                            : "Update the password used for your student portal login."}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setPasswordModalOpen(false)}
                                disabled={savingPassword}
                                className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                    New Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Minimum 6 characters"
                                        required
                                        minLength={6}
                                        className="w-full h-11 px-3.5 pr-10 rounded-xl bg-black/40 border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                                    >
                                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                    Confirm Password
                                </label>
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter new password"
                                    required
                                    minLength={6}
                                    className="w-full h-11 px-3.5 rounded-xl bg-black/40 border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                                />
                            </div>

                            {passwordError && (
                                <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
                                    {passwordError}
                                </p>
                            )}
                            {passwordSuccess && (
                                <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2.5">
                                    {passwordSuccess}
                                </p>
                            )}

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setPasswordModalOpen(false)}
                                    disabled={savingPassword}
                                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors cursor-pointer"
                                >
                                    {isFirstLoginPrompt ? "Skip for now" : "Cancel"}
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingPassword}
                                    className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-black bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 cursor-pointer"
                                >
                                    {savingPassword ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" />Saving...</>
                                    ) : (
                                        "Save Password"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ════════════════════════════════════════════
                SUPPORT / REVISION REQUEST MODAL
               ════════════════════════════════════════════ */}
            {supportModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-[family-name:var(--font-body)]">
                    <div
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={() => {
                            if (!sendingSupport) setSupportModalOpen(false);
                        }}
                    />
                    <div className="relative bg-[#090b12]/95 border border-white/[0.08] backdrop-blur-2xl rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="h-[2px] w-full bg-gradient-to-r from-emerald-400 via-indigo-500 to-transparent" />
                        <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                    <MessageSquare className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-white tracking-tight font-[family-name:var(--font-heading)]">
                                        Contact Engineering Team
                                    </h3>
                                    <p className="text-xs text-zinc-400 mt-0.5">
                                        Sends an instant alert with your Order ID ({project?.order_id || "N/A"})
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSupportModalOpen(false)}
                                disabled={sendingSupport}
                                className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSendSupport} className="p-6 space-y-4">
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                                    Topic
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {["Question", "Revision Request", "Viva / Meeting", "Document Issue"].map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => setSupportTopic(t)}
                                            className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all cursor-pointer ${
                                                supportTopic === t
                                                    ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                                                    : "bg-black/35 border-white/[0.07] text-zinc-400 hover:text-zinc-200"
                                            }`}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                    Your Message
                                </label>
                                <textarea
                                    rows={4}
                                    value={supportMessage}
                                    onChange={(e) => setSupportMessage(e.target.value)}
                                    placeholder="Describe your question, requested change, or preferred meeting time..."
                                    required
                                    minLength={5}
                                    className="w-full p-3.5 rounded-xl bg-black/40 border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none"
                                />
                            </div>

                            {supportFeedback && (
                                <p
                                    className={`text-xs rounded-xl px-3.5 py-2.5 border ${
                                        supportFeedback.type === "success"
                                            ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                                            : "text-rose-400 bg-rose-500/10 border-rose-500/20"
                                    }`}
                                >
                                    {supportFeedback.text}
                                </p>
                            )}

                            <div className="flex items-center justify-end gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setSupportModalOpen(false)}
                                    disabled={sendingSupport}
                                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-zinc-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={sendingSupport}
                                    className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-black bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
                                >
                                    {sendingSupport ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" />Sending...</>
                                    ) : (
                                        <><Send className="w-3.5 h-3.5" />Send Request</>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
