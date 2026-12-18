"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Folder, Clock, CheckCircle, XCircle, ArrowRight, MessageSquare, ExternalLink, Loader2 } from "lucide-react";
import useSWR from "swr";
import Alert from "@/frontend/components/ui/alert";
import { StatsCard } from "@/frontend/components/admin/StatsCard";
import { SubmissionsTable } from "@/frontend/components/admin/SubmissionsTable";
import { DashboardAnalytics } from "@/frontend/components/admin/dashboard-analytics";
import { AdminDashboardSkeleton } from "@/frontend/components/ui/dashboard-skeletons";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Dashboard() {
    const [actionAlert, setActionAlert] = useState<{
        type: "success" | "error" | "info" | "warning";
        message: string;
    } | null>(null);
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
    const [resolvingSupportId, setResolvingSupportId] = useState<string | null>(null);

    const { data: dashboardRes, error: dashboardError, mutate: mutateDashboard } = useSWR(
        "/api/admin/dashboard",
        fetcher
    );

    const dashboardData = dashboardRes?.success ? dashboardRes.data : null;

    const error = dashboardError || (dashboardRes && !dashboardRes.success ? dashboardRes.error : null);
    const loading = !dashboardRes && !dashboardError;

    const stats = dashboardData?.stats || { total: 0, pending: 0, approved: 0, rejected: 0 };
    const recentSubmissions = dashboardData?.recentSubmissions || [];
    const domainDistribution = dashboardData?.domainDistribution || [];
    const statusDistribution = dashboardData?.statusDistribution || [];
    const timelineData = dashboardData?.timelineData || [];
    const openSupportRequests: Array<{
        id: string;
        project_id: string;
        student_name: string;
        project_title: string;
        topic: string;
        message: string;
        created_at: string;
    }> = dashboardData?.openSupportRequests || [];

    const handleResolveSupportFromDashboard = async (reqId: string) => {
        setResolvingSupportId(reqId);
        try {
            const res = await fetch("/api/admin/support/resolve", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: reqId,
                    status: "resolved",
                    admin_reply: replyDrafts[reqId] || "",
                }),
            });
            const data = await res.json();
            if (data?.success) {
                await refreshData();
                setActionAlert({ type: "success", message: "Help request marked resolved!" });
                setTimeout(() => setActionAlert(null), 3000);
            } else {
                setActionAlert({ type: "error", message: data?.error || "Failed to resolve help request" });
                setTimeout(() => setActionAlert(null), 3000);
            }
        } catch {
            setActionAlert({ type: "error", message: "Network error resolving help request" });
            setTimeout(() => setActionAlert(null), 3000);
        } finally {
            setResolvingSupportId(null);
        }
    };

    const refreshData = async () => {
        try {
            await mutateDashboard();
        } catch (e) {
            console.error("Failed to refresh data:", e);
        }
    };

    const handleUpdateStatus = async (id: string | number, status: string) => {
        try {
            const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1);
            const res = await fetch("/api/admin/update-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status: capitalizedStatus }),
            });
            const data = await res.json();
            if (data && data.success) {
                await refreshData();
                setActionAlert({ type: "success", message: `Status updated to ${capitalizedStatus}` });
                setTimeout(() => setActionAlert(null), 3000);
            } else {
                setActionAlert({ type: "error", message: data?.error || "Failed to update status" });
                setTimeout(() => setActionAlert(null), 3000);
            }
        } catch (err) {
            setActionAlert({
                type: "error",
                message: "Error updating status: " + (err instanceof Error ? err.message : String(err)),
            });
            setTimeout(() => setActionAlert(null), 3000);
        }
    };

    if (loading) {
        return <AdminDashboardSkeleton />;
    }

    if (error) {
        return (
            <div className="w-full">
                <Alert type="error" message={`Failed to load dashboard: ${error}`} />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-white w-full max-w-7xl mx-auto space-y-8"
        >
            {/* ─── Header ─── */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-white/[0.06]">
                <div className="flex items-start gap-3.5">
                    <div className="w-1 h-11 rounded-full bg-gradient-to-b from-emerald-400 to-indigo-500 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-emerald-400/80 block">
                            Command Center
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-heading)]">
                            Dashboard
                        </h1>
                        <p className="text-zinc-400 text-xs sm:text-sm font-[family-name:var(--font-body)]">
                            Overview of project requests and activity metrics.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                        <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-emerald-400">
                            Live Telemetry
                        </span>
                    </div>
                </div>
            </div>

            {actionAlert && <Alert type={actionAlert.type} message={actionAlert.message} />}

            {/* ─── Statistic Cards ─── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                <StatsCard
                    title="Total Submissions"
                    value={stats.total}
                    icon={Folder}
                    iconColorClass="text-indigo-400"
                />
                <StatsCard
                    title="Pending"
                    value={stats.pending}
                    icon={Clock}
                    colorClass="text-amber-400"
                    iconColorClass="text-amber-400"
                />
                <StatsCard
                    title="Approved"
                    value={stats.approved}
                    icon={CheckCircle}
                    colorClass="text-emerald-400"
                    iconColorClass="text-emerald-400"
                />
                <StatsCard
                    title="Rejected"
                    value={stats.rejected}
                    icon={XCircle}
                    colorClass="text-rose-400"
                    iconColorClass="text-rose-400"
                />
            </div>

            {/* ─── Open Help Requests Queue ─── */}
            <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-[11px] font-mono font-semibold text-zinc-400 tracking-[0.2em] uppercase">
                            Open Help Requests
                        </h2>
                        <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                                openSupportRequests.length > 0
                                    ? "bg-amber-500/15 border-amber-400/35 text-amber-300"
                                    : "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                            }`}
                        >
                            {openSupportRequests.length} Open
                        </span>
                    </div>
                </div>

                {openSupportRequests.length === 0 ? (
                    <div className="rounded-2xl bg-[#090b12]/70 border border-white/[0.06] px-5 py-4 flex items-center gap-3 text-xs text-zinc-400">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>All student help requests are resolved.</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {openSupportRequests.map((reqItem) => (
                            <div
                                key={reqItem.id}
                                className="rounded-2xl bg-[#090b12]/85 border border-amber-500/20 backdrop-blur-xl p-4 sm:p-5 space-y-3 shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <MessageSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                            <span className="text-sm font-bold text-white truncate">
                                                {reqItem.student_name}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-[10px] font-semibold text-amber-300">
                                                {reqItem.topic}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                                            {reqItem.project_title}
                                        </p>
                                    </div>
                                    {reqItem.project_id && (
                                        <Link
                                            href={`/admin/submissions/${reqItem.project_id}`}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] font-medium text-zinc-300 shrink-0"
                                        >
                                            Open
                                            <ExternalLink className="w-3 h-3" />
                                        </Link>
                                    )}
                                </div>

                                <p className="text-xs text-zinc-300 bg-black/40 border border-white/[0.05] rounded-xl p-3 whitespace-pre-wrap leading-relaxed">
                                    {reqItem.message}
                                </p>

                                <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                        type="text"
                                        value={replyDrafts[reqItem.id] || ""}
                                        onChange={(e) =>
                                            setReplyDrafts((prev) => ({ ...prev, [reqItem.id]: e.target.value }))
                                        }
                                        placeholder="Reply shown in student portal (optional)..."
                                        className="flex-1 h-9 px-3 rounded-xl bg-black/50 border border-white/[0.08] text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-400/50"
                                    />
                                    <button
                                        type="button"
                                        disabled={resolvingSupportId === reqItem.id}
                                        onClick={() => handleResolveSupportFromDashboard(reqItem.id)}
                                        className="h-9 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                                    >
                                        {resolvingSupportId === reqItem.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                        Mark Resolved
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ─── Analytics Charts ─── */}
            <DashboardAnalytics
                domainData={domainDistribution}
                statusData={statusDistribution}
                timelineData={timelineData}
            />

            {/* ─── Recent Submissions ─── */}
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[11px] font-mono font-semibold text-zinc-400 tracking-[0.2em] uppercase">
                        Recent Submissions
                    </h2>
                    <Link
                        href="/admin/submissions"
                        className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                        <span>View all</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
                <SubmissionsTable
                    submissions={recentSubmissions}
                    onUpdateStatus={handleUpdateStatus}
                    isDashboard={true}
                    hideSearchAndFilter={true}
                />
            </div>
        </motion.div>
    );
}
