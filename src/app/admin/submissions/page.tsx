"use client";

import React, { useState, useCallback, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Unplug, ChevronLeft, ChevronRight, Trash2, Loader2, AlertCircle, X } from "lucide-react";
import useSWR, { preload } from "swr";
import { SubmissionsTable, TableSubmission } from "@/frontend/components/admin/SubmissionsTable";

const fetcher = (url: string) => fetch(url, { cache: "no-store" }).then((res) => res.json());

const LIMIT = 20;
const buildUrl = (page: number) => `/api/admin/submissions?page=${page}&limit=${LIMIT}`;

export default function SubmissionsPage() {
    const [page, setPage] = useState(1);
    const [statusOverrides, setStatusOverrides] = useState<Record<string, string>>({});
    const [deletedIds, setDeletedIds] = useState<Record<string, boolean>>({});
    const [errorBanner, setErrorBanner] = useState<string | null>(null);
    const [pendingDelete, setPendingDelete] = useState<TableSubmission | null>(null);
    const [deleting, setDeleting] = useState(false);

    const { data: subRes, error: swrError, mutate: fetchSubmissions, isValidating } = useSWR(
        buildUrl(page),
        fetcher,
        { keepPreviousData: true }
    );

    const rawSubmissions: TableSubmission[] = subRes?.success ? subRes.data : [];
    const submissions = useMemo(
        () =>
            rawSubmissions
                .filter((item) => !deletedIds[String(item.id)])
                .map((item) =>
                    statusOverrides[String(item.id)]
                        ? { ...item, status: statusOverrides[String(item.id)] }
                        : item
                ),
        [rawSubmissions, statusOverrides, deletedIds]
    );
    const hasMore = subRes?.success ? subRes.hasMore : false;

    const handleConfirmDelete = async () => {
        if (!pendingDelete) return;
        const target = pendingDelete;
        const key = String(target.id);
        setPendingDelete(null);
        setDeletedIds((prev) => ({ ...prev, [key]: true }));

        try {
            const res = await fetch(`/api/admin/submissions/${target.id}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (!data?.success) {
                throw new Error(data?.error || "Failed to delete submission");
            }
            if (subRes?.success) {
                await fetchSubmissions(
                    {
                        ...subRes,
                        data: subRes.data.filter((item: TableSubmission) => item.id !== target.id),
                    },
                    { revalidate: false }
                );
            }
        } catch (err) {
            setDeletedIds((prev) => {
                const next = { ...prev };
                delete next[key];
                return next;
            });
            setErrorBanner(err instanceof Error ? err.message : "Failed to delete submission");
            setTimeout(() => setErrorBanner(null), 4000);
        }
    };

    const loading = !subRes && !swrError;
    const apiError = swrError || (subRes && !subRes.success);

    useEffect(() => {
        if (hasMore) {
            preload(buildUrl(page + 1), fetcher);
        }
    }, [page, hasMore]);

    const handleStatusUpdate = useCallback(
        async (id: string | number, newStatus: string) => {
            const key = String(id);
            const capitalizedStatus = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
            const lowerStatus = newStatus.toLowerCase();

            // 0ms instant UI update & lock
            setStatusOverrides((prev) => ({ ...prev, [key]: lowerStatus }));

            try {
                const res = await fetch(`/api/admin/update-status`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id, status: capitalizedStatus }),
                });
                const data = await res.json();
                if (!data || !data.success) {
                    throw new Error(data?.error || "Failed to update status");
                }
                if (subRes?.success) {
                    await fetchSubmissions(
                        {
                            ...subRes,
                            data: subRes.data.map((item: TableSubmission) =>
                                item.id === id ? { ...item, status: lowerStatus } : item
                            ),
                        },
                        { revalidate: false }
                    );
                }
            } catch (error) {
                console.error("Error updating status:", error);
                setStatusOverrides((prev) => {
                    const next = { ...prev };
                    delete next[key];
                    return next;
                });
                setErrorBanner(
                    error instanceof Error ? error.message : "Unexpected error while updating submission."
                );
                setTimeout(() => setErrorBanner(null), 4000);
            }
        },
        [fetchSubmissions, subRes]
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="w-full text-white space-y-6 max-w-7xl mx-auto"
        >
            {/* Header */}
            <div className="flex items-start gap-3.5 pb-6 border-b border-white/[0.06]">
                <div className="w-1 h-11 rounded-full bg-gradient-to-b from-indigo-400 to-emerald-400 mt-0.5 shrink-0" />
                <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-indigo-400/80 block">
                        Project Pipeline
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-heading)]">
                        Submissions
                    </h1>
                    <p className="text-zinc-400 tracking-wide text-xs sm:text-sm font-[family-name:var(--font-body)]">
                        Review and manage incoming project requests.
                    </p>
                </div>
            </div>

            {errorBanner && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-between gap-3 text-xs sm:text-sm text-rose-300">
                    <div className="flex items-center gap-2.5">
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>{errorBanner}</span>
                    </div>
                    <button onClick={() => setErrorBanner(null)} className="text-rose-400 hover:text-white cursor-pointer">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <div className="relative min-h-[400px] flex flex-col">
                {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-16 space-y-4 rounded-2xl border border-white/[0.08] bg-[#090b12]/80 backdrop-blur-xl">
                        <div className="w-8 h-8 rounded-full border-2 border-zinc-800 border-t-indigo-400 animate-spin" />
                        <p className="text-sm font-medium tracking-wide text-zinc-400">Loading submissions...</p>
                    </div>
                ) : apiError ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-16 space-y-4 rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] backdrop-blur-xl">
                        <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                            <Unplug className="w-6 h-6 text-rose-400" />
                        </div>
                        <p className="text-rose-400 font-semibold tracking-wide text-sm">Connection Failed</p>
                        <p className="text-xs text-zinc-400 text-center max-w-sm">
                            Could not connect to the database. Ensure your backend is reachable.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="relative">
                            <SubmissionsTable
                                submissions={submissions}
                                onUpdateStatus={handleStatusUpdate}
                                onDelete={(sub) => setPendingDelete(sub)}
                            />
                            {isValidating && !loading && (
                                <div className="absolute top-4 right-4 flex items-center justify-center space-x-2 bg-[#090b12]/90 border border-white/10 px-3 py-1.5 rounded-full shadow-xl backdrop-blur-md z-10">
                                    <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-700 border-t-indigo-400 animate-spin" />
                                    <span className="text-[11px] font-mono text-zinc-300">Syncing…</span>
                                </div>
                            )}
                        </div>

                        {/* Pagination Controls */}
                        <div className="flex items-center justify-between px-4 py-3.5 mt-4 rounded-2xl bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08]">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono uppercase tracking-wider font-medium rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                Previous
                            </button>
                            <span className="text-xs font-mono text-zinc-400">Page {page}</span>
                            <button
                                onClick={() => setPage((p) => p + 1)}
                                disabled={!hasMore}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono uppercase tracking-wider font-medium rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                            >
                                Next
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </>
                )}
            </div>

            {pendingDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
                    <div className="w-full max-w-sm bg-[#090b12]/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                        <div className="p-6 space-y-3">
                            <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                                <Trash2 className="w-5 h-5 text-rose-400" />
                            </div>
                            <h3 className="text-lg font-bold text-white font-[family-name:var(--font-heading)]">
                                Delete Submission?
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                                Permanently delete <strong className="text-white">{pendingDelete.project_title || pendingDelete.name}</strong> and its uploaded files? This cannot be undone.
                            </p>
                        </div>
                        <div className="px-6 py-4 bg-white/[0.02] border-t border-white/[0.06] flex justify-end gap-2.5">
                            <button
                                onClick={() => setPendingDelete(null)}
                                disabled={deleting}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
}
