"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Folder, Clock, CheckCircle, XCircle, ArrowRight } from "lucide-react";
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
