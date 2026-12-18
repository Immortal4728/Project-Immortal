"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    FileText,
    Globe,
    Calendar,
    Tag,
    ChevronDown,
    AlertCircle,
    CreditCard,
    KeyRound,
    Trash2,
    Loader2,
    Code2,
    Terminal,
    ExternalLink,
    CheckCircle,
    MessageSquare,
} from "lucide-react";
import Alert from "@/frontend/components/ui/alert";
import { PortalMenu } from "@/frontend/components/ui/portal-menu";

/* ─── Types ─── */
interface Submission {
    id: string | number;
    name: string;
    email: string;
    phone: string;
    college?: string;
    domain: string;
    description?: string;
    project_title?: string;
    status?: string;
    payment_status?: string;
    order_id?: string;
    tech_stack?: string;
    setup_instructions?: string;
    demo_url?: string;
    created_at?: string;
    date?: string;
    submittedAt?: string;
    [key: string]: unknown;
}

interface SupportRequestItem {
    id: string;
    topic: string;
    message: string;
    status: string;
    admin_reply: string;
    created_at: string;
    resolved_at: string | null;
}

/* ─── Status Dropdown (Locks once Approved or Rejected) ─── */
function StatusSelector({
    currentStatus,
    onSelect,
    disabled,
}: {
    currentStatus: string;
    onSelect: (status: string) => void;
    disabled?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const statusLower = currentStatus?.toLowerCase() || "pending";
    const isLocked = statusLower === "approved" || statusLower === "rejected";

    const options = ["pending", "approved", "rejected"] as const;

    const colorMap: Record<string, { bg: string; text: string; border: string; dot: string }> = {
        pending: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/25", dot: "bg-amber-400" },
        approved: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/25", dot: "bg-emerald-400" },
        rejected: { bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/25", dot: "bg-rose-400" },
    };

    const c = colorMap[statusLower] || colorMap.pending;

    if (isLocked) {
        return (
            <span
                title="Status is locked once set"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold tracking-wide capitalize select-none ${c.bg} ${c.text} ${c.border}`}
            >
                <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                {statusLower}
            </span>
        );
    }

    return (
        <div className="relative inline-block">
            <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                onClick={() => setOpen(!open)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold tracking-wide capitalize cursor-pointer transition-all duration-200 hover:brightness-125 disabled:opacity-50 disabled:cursor-not-allowed ${c.bg} ${c.text} ${c.border}`}
            >
                <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                {statusLower}
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            <PortalMenu
                isOpen={open}
                onClose={() => setOpen(false)}
                anchorEl={triggerRef.current}
                align="left"
                widthClass="w-44"
                estimatedHeight={140}
            >
                {options.map((opt) => {
                    const oc = colorMap[opt];
                    const isActive = opt === statusLower;
                    return (
                        <button
                            key={opt}
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (opt !== statusLower) onSelect(opt);
                                setOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm font-medium tracking-wide capitalize flex items-center gap-3 transition-colors cursor-pointer
                                ${isActive ? "bg-white/10 text-white" : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"}`}
                        >
                            <span className={`w-2 h-2 rounded-full ${oc.dot}`} />
                            {opt}
                        </button>
                    );
                })}
            </PortalMenu>
        </div>
    );
}

/* ─── Payment Dropdown ─── */
function PaymentSelector({
    currentPayment,
    onSelect,
    disabled,
}: {
    currentPayment: string;
    onSelect: (payment: string) => void;
    disabled?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const normalized =
        currentPayment?.toLowerCase() === "paid"
            ? "Paid"
            : currentPayment?.toLowerCase() === "partial"
            ? "Partial"
            : "Pending";

    const options = ["Pending", "Partial", "Paid"] as const;
    const colorMap: Record<string, { bg: string; text: string; border: string; dot: string }> = {
        Pending: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/25", dot: "bg-amber-400" },
        Partial: { bg: "bg-indigo-500/10", text: "text-indigo-300", border: "border-indigo-500/25", dot: "bg-indigo-400" },
        Paid: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/25", dot: "bg-emerald-400" },
    };
    const c = colorMap[normalized] || colorMap.Pending;

    return (
        <div className="relative inline-block">
            <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                onClick={() => setOpen(!open)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold tracking-wide cursor-pointer transition-all duration-200 hover:brightness-125 disabled:opacity-50 ${c.bg} ${c.text} ${c.border}`}
            >
                <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                {normalized}
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            <PortalMenu
                isOpen={open}
                onClose={() => setOpen(false)}
                anchorEl={triggerRef.current}
                align="left"
                widthClass="w-44"
                estimatedHeight={140}
            >
                {options.map((opt) => {
                    const oc = colorMap[opt];
                    const isActive = opt === normalized;
                    return (
                        <button
                            key={opt}
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (opt !== normalized) onSelect(opt);
                                setOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm font-medium tracking-wide flex items-center gap-3 transition-colors cursor-pointer
                                ${isActive ? "bg-white/10 text-white" : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"}`}
                        >
                            <span className={`w-2 h-2 rounded-full ${oc.dot}`} />
                            {opt}
                        </button>
                    );
                })}
            </PortalMenu>
        </div>
    );
}

/* ─── Info Field Component ─── */
function InfoField({
    icon: Icon,
    label,
    children,
}: {
    icon: React.ElementType;
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-black/45 rounded-xl p-4 border border-white/[0.06] transition-colors hover:border-white/[0.14]">
            <div className="flex items-center gap-2 mb-2">
                <Icon className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[10px] font-mono font-semibold text-zinc-500 uppercase tracking-[0.16em]">{label}</span>
            </div>
            <div className="text-white break-words">{children}</div>
        </div>
    );
}

/* ─── Main Page ─── */
export default function SubmissionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const submissionId = params.id as string;

    const [submission, setSubmission] = useState<Submission | null>(null);
    const [supportRequests, setSupportRequests] = useState<SupportRequestItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updating, setUpdating] = useState(false);
    const [resending, setResending] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Setup guide states
    const [techStack, setTechStack] = useState("");
    const [demoUrl, setDemoUrl] = useState("");
    const [setupInstructions, setSetupInstructions] = useState("");
    const [savingGuide, setSavingGuide] = useState(false);

    // Support replies
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
    const [resolvingId, setResolvingId] = useState<string | null>(null);

    const [actionAlert, setActionAlert] = useState<{
        type: "success" | "error" | "info" | "warning";
        message: string;
    } | null>(null);

    const showAlert = (type: "success" | "error" | "info" | "warning", message: string) => {
        setActionAlert({ type, message });
        setTimeout(() => setActionAlert(null), 3500);
    };

    useEffect(() => {
        if (!submissionId) return;

        const fetchSubmission = async () => {
            try {
                setLoading(true);
                const res = await fetch(`/api/admin/submissions/${submissionId}`, {
                    cache: "no-store",
                });
                const json = await res.json();

                if (!res.ok || !json?.success) {
                    setError(json?.error || "Submission not found.");
                } else {
                    setSubmission(json.data);
                    setSupportRequests(json.supportRequests || []);
                    setTechStack(json.data.tech_stack || "");
                    setDemoUrl(json.data.demo_url || "");
                    setSetupInstructions(json.data.setup_instructions || "");
                }
            } catch (err) {
                console.error("Error fetching submission:", err);
                setError("An unexpected error occurred.");
            } finally {
                setLoading(false);
            }
        };

        fetchSubmission();
    }, [submissionId]);

    const handleStatusChange = async (newStatus: string) => {
        if (!submission) return;
        const previousStatus = submission.status;
        const capitalizedStatus = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
        const lowerStatus = newStatus.toLowerCase();

        // Optimistic instant update in UI
        setSubmission((prev) => (prev ? { ...prev, status: lowerStatus } : prev));
        setUpdating(true);

        try {
            const res = await fetch("/api/admin/update-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: submission.id, status: capitalizedStatus }),
            });

            const data = await res.json();

            if (data && data.success) {
                showAlert("success", `Status updated to ${capitalizedStatus}`);
            } else {
                setSubmission((prev) => (prev ? { ...prev, status: previousStatus } : prev));
                showAlert("error", data?.error || "Failed to update status");
            }
        } catch (err) {
            setSubmission((prev) => (prev ? { ...prev, status: previousStatus } : prev));
            showAlert("error", "Error updating status: " + (err instanceof Error ? err.message : String(err)));
        } finally {
            setUpdating(false);
        }
    };

    const handlePaymentChange = async (nextPayment: string) => {
        if (!submission) return;
        setUpdating(true);
        try {
            const res = await fetch(`/api/admin/submissions/${submission.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ payment_status: nextPayment }),
            });
            const data = await res.json();
            if (data?.success) {
                setSubmission(data.data);
                showAlert("success", `Payment status set to ${nextPayment}`);
            } else {
                showAlert("error", data?.error || "Failed to update payment status");
            }
        } catch {
            showAlert("error", "Network error updating payment status");
        } finally {
            setUpdating(false);
        }
    };

    const handleSaveSetupGuide = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!submission) return;
        setSavingGuide(true);
        try {
            const res = await fetch(`/api/admin/submissions/${submission.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tech_stack: techStack,
                    demo_url: demoUrl,
                    setup_instructions: setupInstructions,
                }),
            });
            const data = await res.json();
            if (data?.success) {
                setSubmission(data.data);
                showAlert("success", "Tech stack & setup guide saved for student portal.");
            } else {
                showAlert("error", data?.error || "Failed to save setup guide");
            }
        } catch {
            showAlert("error", "Network error saving setup guide");
        } finally {
            setSavingGuide(false);
        }
    };

    const handleResendCredentials = async () => {
        if (!submission) return;
        setResending(true);
        try {
            const res = await fetch("/api/admin/submissions/resend-credentials", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: submission.id }),
            });
            const data = await res.json();
            if (data?.success) {
                setSubmission((prev) =>
                    prev ? { ...prev, order_id: data.orderId || prev.order_id, status: prev.status === "pending" ? "approved" : prev.status } : prev
                );
                showAlert("success", data.message || `Fresh credentials sent to ${submission.email}`);
            } else {
                showAlert("error", data?.error || "Failed to resend credentials");
            }
        } catch {
            showAlert("error", "Network error resending credentials");
        } finally {
            setResending(false);
        }
    };

    const handleDeleteSubmission = async () => {
        if (!submission) return;
        setDeleting(true);
        try {
            const res = await fetch(`/api/admin/submissions/${submission.id}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (data?.success) {
                router.push("/admin/submissions");
            } else {
                showAlert("error", data?.error || "Failed to delete submission");
                setDeleteModalOpen(false);
            }
        } catch {
            showAlert("error", "Network error deleting submission");
            setDeleteModalOpen(false);
        } finally {
            setDeleting(false);
        }
    };

    const handleResolveSupport = async (reqId: string, nextStatus: "resolved" | "pending") => {
        setResolvingId(reqId);
        try {
            const res = await fetch("/api/admin/support/resolve", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: reqId,
                    status: nextStatus,
                    admin_reply: replyDrafts[reqId] || "",
                }),
            });
            const data = await res.json();
            if (data?.success) {
                setSupportRequests((prev) =>
                    prev.map((item) => (item.id === reqId ? data.data : item))
                );
                showAlert("success", nextStatus === "resolved" ? "Marked support request resolved." : "Re-opened support request.");
            } else {
                showAlert("error", data?.error || "Failed to update support request");
            }
        } catch {
            showAlert("error", "Network error updating support request");
        } finally {
            setResolvingId(null);
        }
    };

    const getFormattedDate = (sub: Submission) => {
        const d = sub.created_at || sub.date || sub.submittedAt;
        if (!d) return "N/A";
        return new Date(d).toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getFormattedTime = (sub: Submission) => {
        const d = sub.created_at || sub.date || sub.submittedAt;
        if (!d) return "";
        return new Date(d).toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getStatusColor = (status?: string) => {
        const lower = status?.toLowerCase() || "pending";
        switch (lower) {
            case "approved":
                return "bg-emerald-500/10 text-emerald-400 border-emerald-500/25";
            case "rejected":
                return "bg-rose-500/10 text-rose-400 border-rose-500/25";
            default:
                return "bg-amber-500/10 text-amber-400 border-amber-500/25";
        }
    };

    if (loading) {
        return (
            <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center h-96 space-y-4">
                <div className="w-7 h-7 rounded-full border-2 border-zinc-700 border-t-indigo-400 animate-spin" />
                <p className="text-zinc-500 text-sm font-medium tracking-wide">Loading project details...</p>
            </div>
        );
    }

    if (error || !submission) {
        return (
            <div className="w-full max-w-4xl mx-auto space-y-6">
                <button
                    onClick={() => router.push("/admin/submissions")}
                    className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm font-medium"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Submissions
                </button>
                <div className="flex flex-col items-center justify-center p-16 rounded-2xl border border-rose-500/10 bg-rose-500/[0.03] space-y-4">
                    <div className="p-3 bg-rose-500/10 rounded-xl">
                        <AlertCircle className="w-6 h-6 text-rose-400" />
                    </div>
                    <p className="text-rose-400 font-semibold text-sm">{error || "Submission not found"}</p>
                    <button
                        onClick={() => router.push("/admin/submissions")}
                        className="text-xs text-zinc-400 hover:text-white transition-colors underline underline-offset-4"
                    >
                        Return to submissions list
                    </button>
                </div>
            </div>
        );
    }

    const statusLower = (submission.status || "pending").toLowerCase();

    return (
        <div className="w-full max-w-4xl mx-auto space-y-8 font-[family-name:var(--font-body)]">
            {/* ─── Back Navigation + Top Actions ─── */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    onClick={() => router.push("/admin/submissions")}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-all text-xs font-mono uppercase tracking-wider group cursor-pointer"
                >
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                    Back to Submissions
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        disabled={resending}
                        onClick={handleResendCredentials}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-xs font-semibold text-indigo-300 transition-colors cursor-pointer disabled:opacity-50"
                    >
                        {resending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                        Resend Credentials
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeleteModalOpen(true)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-semibold text-rose-300 transition-colors cursor-pointer"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                    </button>
                </div>
            </div>

            {/* ─── Alert ─── */}
            {actionAlert && <Alert type={actionAlert.type} message={actionAlert.message} />}

            {/* ─── Page Header ─── */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-white/[0.06]">
                <div className="space-y-3 flex-1 min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-heading)] break-words">
                        {submission.project_title || "Untitled Project"}
                    </h1>
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-300 text-xs font-medium tracking-wide">
                            <Globe className="w-3 h-3 mr-1.5 text-indigo-400" />
                            {submission.domain}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold tracking-wide capitalize ${getStatusColor(submission.status)}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusLower === "approved" ? "bg-emerald-400" : statusLower === "rejected" ? "bg-rose-400" : "bg-amber-400"}`} />
                            {statusLower}
                        </span>
                        {submission.order_id && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-300 text-xs font-mono">
                                {submission.order_id}
                            </span>
                        )}
                        <span className="text-xs font-mono text-zinc-500">
                            Submitted {getFormattedDate(submission)} {getFormattedTime(submission) && `at ${getFormattedTime(submission)}`}
                        </span>
                    </div>
                </div>
            </div>

            {/* ─── Section 1: Applicant Information ─── */}
            <section className="space-y-3">
                <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-[0.18em]">
                    Applicant Information
                </h2>
                <div className="relative overflow-hidden bg-[#090b12]/80 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/25 to-emerald-500/15 flex items-center justify-center text-indigo-300 font-bold text-lg uppercase ring-1 ring-white/15 flex-shrink-0">
                            {submission.name ? submission.name.substring(0, 2) : "?"}
                        </div>
                        <div className="min-w-0">
                            <p className="text-lg font-semibold text-white tracking-tight truncate">{submission.name}</p>
                            <p className="text-sm text-zinc-400 truncate">{submission.email}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <InfoField icon={User} label="Full Name">
                            <p className="text-sm font-medium">{submission.name}</p>
                        </InfoField>
                        <InfoField icon={Mail} label="Email Address">
                            <a
                                href={`mailto:${submission.email}`}
                                className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors break-all"
                            >
                                {submission.email}
                            </a>
                        </InfoField>
                        <InfoField icon={Phone} label="Phone / WhatsApp">
                            {submission.phone ? (
                                <a
                                    href={`https://wa.me/${submission.phone.replace(/\D/g, "").length === 10 ? "91" + submission.phone.replace(/\D/g, "") : submission.phone.replace(/\D/g, "")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm font-medium text-emerald-400 hover:underline inline-flex items-center gap-1.5"
                                >
                                    {submission.phone}
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                            ) : (
                                <p className="text-sm font-medium text-zinc-500">Not provided</p>
                            )}
                        </InfoField>
                    </div>
                </div>
            </section>

            {/* ─── Section 2: Project & Payment Information ─── */}
            <section className="space-y-3">
                <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-[0.18em]">
                    Project & Payment Information
                </h2>
                <div className="relative overflow-hidden bg-[#090b12]/80 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <InfoField icon={FileText} label="Project Title">
                            <p className="text-base font-semibold tracking-tight">
                                {submission.project_title || "Untitled Project"}
                            </p>
                        </InfoField>
                        <InfoField icon={Globe} label="Project Domain">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/[0.08] text-zinc-200 text-xs font-medium">
                                {submission.domain}
                            </span>
                        </InfoField>
                        <InfoField icon={Calendar} label="Submission Date">
                            <p className="text-sm font-medium">
                                {getFormattedDate(submission)}
                                {getFormattedTime(submission) && (
                                    <span className="text-zinc-500 ml-2 text-xs font-mono">{getFormattedTime(submission)}</span>
                                )}
                            </p>
                        </InfoField>
                        <InfoField icon={Tag} label="Project Status">
                            <StatusSelector
                                currentStatus={submission.status || "pending"}
                                onSelect={handleStatusChange}
                                disabled={updating}
                            />
                        </InfoField>
                        <InfoField icon={CreditCard} label="Payment Status">
                            <PaymentSelector
                                currentPayment={submission.payment_status || "Pending"}
                                onSelect={handlePaymentChange}
                                disabled={updating}
                            />
                        </InfoField>
                    </div>
                </div>
            </section>

            {/* ─── Section 3: Project Description ─── */}
            <section className="space-y-3">
                <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-[0.18em]">
                    Project Description
                </h2>
                <div className="relative overflow-hidden bg-[#090b12]/80 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
                    <div className="bg-black/45 border border-white/[0.06] rounded-xl p-5 sm:p-6 text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap min-h-[120px]">
                        {submission.description || "No description was provided for this project request."}
                    </div>
                </div>
            </section>

            {/* ─── Section 4: Tech Stack & Setup Guide (Shown to Student) ─── */}
            <section className="space-y-3">
                <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-[0.18em]">
                    Student Setup Guide & Tech Stack
                </h2>
                <form
                    onSubmit={handleSaveSetupGuide}
                    className="relative overflow-hidden bg-[#090b12]/80 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                                <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                                Tech Stack (comma-separated)
                            </label>
                            <input
                                type="text"
                                value={techStack}
                                onChange={(e) => setTechStack(e.target.value)}
                                placeholder="Next.js, PostgreSQL, Tailwind CSS, Python"
                                className="w-full h-11 px-3.5 rounded-xl bg-black/45 border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/50"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                                <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                                Live Demo / Preview URL (optional)
                            </label>
                            <input
                                type="url"
                                value={demoUrl}
                                onChange={(e) => setDemoUrl(e.target.value)}
                                placeholder="https://demo-project.vercel.app"
                                className="w-full h-11 px-3.5 rounded-xl bg-black/45 border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-400/50 font-mono"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                            <Terminal className="w-3.5 h-3.5 text-zinc-400" />
                            How to Run / Setup Commands (shown on Student Dashboard)
                        </label>
                        <textarea
                            rows={4}
                            value={setupInstructions}
                            onChange={(e) => setSetupInstructions(e.target.value)}
                            placeholder={"1. Extract the ZIP archive\n2. Run: npm install\n3. Run: npm run dev\n4. Open http://localhost:3000"}
                            className="w-full p-3.5 rounded-xl bg-black/45 border border-white/[0.08] text-xs sm:text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/50 font-mono"
                        />
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={savingGuide}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {savingGuide ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            Save Setup Guide
                        </button>
                    </div>
                </form>
            </section>

            {/* ─── Section 5: Student Support Requests ─── */}
            {supportRequests.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-[0.18em]">
                        Student Support Requests ({supportRequests.length})
                    </h2>
                    <div className="space-y-3">
                        {supportRequests.map((reqItem) => {
                            const isResolved = reqItem.status === "resolved";
                            return (
                                <div
                                    key={reqItem.id}
                                    className="bg-[#090b12]/80 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-5 space-y-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <MessageSquare className="w-4 h-4 text-indigo-400" />
                                            <span className="text-sm font-semibold text-white">{reqItem.topic}</span>
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                                                    isResolved
                                                        ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                                                        : "bg-amber-500/10 border-amber-500/25 text-amber-300"
                                                }`}
                                            >
                                                {isResolved ? "Resolved" : "Pending"}
                                            </span>
                                        </div>
                                        <span className="text-xs font-mono text-zinc-500">
                                            {new Date(reqItem.created_at).toLocaleString()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-zinc-300 bg-black/35 border border-white/[0.05] rounded-xl p-3.5 whitespace-pre-wrap">
                                        {reqItem.message}
                                    </p>
                                    {reqItem.admin_reply && (
                                        <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2">
                                            Reply sent to student portal: {reqItem.admin_reply}
                                        </p>
                                    )}
                                    <div className="flex flex-col sm:flex-row gap-2.5">
                                        <input
                                            type="text"
                                            value={replyDrafts[reqItem.id] ?? reqItem.admin_reply ?? ""}
                                            onChange={(e) =>
                                                setReplyDrafts((prev) => ({ ...prev, [reqItem.id]: e.target.value }))
                                            }
                                            placeholder="Optional short status note visible to the student..."
                                            className="flex-1 h-10 px-3.5 rounded-xl bg-black/45 border border-white/[0.08] text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-400/50"
                                        />
                                        <button
                                            type="button"
                                            disabled={resolvingId === reqItem.id}
                                            onClick={() =>
                                                handleResolveSupport(reqItem.id, isResolved ? "pending" : "resolved")
                                            }
                                            className={`px-4 h-10 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                                                isResolved
                                                    ? "bg-white/[0.06] hover:bg-white/[0.1] text-zinc-300"
                                                    : "bg-emerald-500 hover:bg-emerald-400 text-black"
                                            }`}
                                        >
                                            {resolvingId === reqItem.id
                                                ? "Saving..."
                                                : isResolved
                                                ? "Re-open"
                                                : "Mark Resolved"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* ─── Delete Modal ─── */}
            {deleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
                    <div className="w-full max-w-sm bg-[#090b12]/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                        <div className="p-6 space-y-3">
                            <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                                <Trash2 className="w-5 h-5 text-rose-400" />
                            </div>
                            <h3 className="text-lg font-bold text-white font-[family-name:var(--font-heading)]">
                                Delete Submission?
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                                Permanently delete <strong className="text-white">{submission.project_title || submission.name}</strong> and its files? This cannot be undone.
                            </p>
                        </div>
                        <div className="px-6 py-4 bg-white/[0.02] border-t border-white/[0.06] flex justify-end gap-2.5">
                            <button
                                onClick={() => setDeleteModalOpen(false)}
                                disabled={deleting}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteSubmission}
                                disabled={deleting}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                Delete Permanently
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="h-8" />
        </div>
    );
}
