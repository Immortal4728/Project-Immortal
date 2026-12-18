"use client";

import React, { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, X, Search, Filter, Inbox, ChevronDown, ChevronRight, Trash2, MessageSquare } from "lucide-react";
import { PortalMenu } from "@/frontend/components/ui/portal-menu";

export interface TableSubmission {
    id: string | number;
    name: string;
    email: string;
    phone: string;
    college?: string;
    domain: string;
    description?: string;
    project_title?: string;
    status?: string;
    open_support_count?: number;
    created_at?: string;
    date?: string;
    submittedAt?: string;
    [key: string]: unknown;
}

interface SubmissionsTableProps {
    submissions: TableSubmission[];
    onUpdateStatus: (id: string | number, status: string) => Promise<void> | void;
    onDelete?: (sub: TableSubmission) => void;
    hideSearchAndFilter?: boolean;
    isDashboard?: boolean;
}

/* ─── Status Dropdown Component (Locks once Approved or Rejected) ─── */
function StatusDropdown({ currentStatus, onSelect }: { currentStatus: string; onSelect: (status: string) => void }) {
    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const statusLower = currentStatus?.toLowerCase() || 'pending';
    const isLocked = statusLower === 'approved' || statusLower === 'rejected';

    const options = ['pending', 'approved', 'rejected'];

    const colorMap: Record<string, { bg: string; text: string; border: string; dot: string }> = {
        pending: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', dot: 'bg-amber-400' },
        approved: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
        rejected: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20', dot: 'bg-rose-400' },
    };

    const c = colorMap[statusLower] || colorMap.pending;

    if (isLocked) {
        return (
            <span
                title="Status is locked once set"
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide capitalize select-none ${c.bg} ${c.text} ${c.border}`}
            >
                <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                {statusLower}
            </span>
        );
    }

    return (
        <div className="relative inline-block">
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setOpen(!open)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide capitalize cursor-pointer transition-all duration-200 hover:brightness-125 ${c.bg} ${c.text} ${c.border}`}
            >
                <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                {statusLower}
                <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            <PortalMenu
                isOpen={open}
                onClose={() => setOpen(false)}
                anchorEl={triggerRef.current}
                align="right"
                widthClass="w-36"
                estimatedHeight={130}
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
                            className={`w-full text-left px-3.5 py-2.5 text-xs font-medium tracking-wide capitalize flex items-center gap-2.5 transition-colors cursor-pointer
                                ${isActive ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'}`}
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

/* ─── Status Badge (read-only, for dashboard mobile cards) ─── */
function StatusBadge({ status }: { status: string }) {
    const statusLower = status?.toLowerCase() || 'pending';
    const colorMap: Record<string, string> = {
        pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        approved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        rejected: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    };
    const dotMap: Record<string, string> = {
        pending: 'bg-amber-400',
        approved: 'bg-emerald-400',
        rejected: 'bg-rose-400',
    };
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold tracking-wide capitalize ${colorMap[statusLower] || colorMap.pending}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dotMap[statusLower] || dotMap.pending}`} />
            {statusLower}
        </span>
    );
}

/* ─── Main Table (memoized to prevent re-renders when only page state changes) ─── */
export const SubmissionsTable = React.memo(function SubmissionsTable({ submissions, onUpdateStatus, onDelete, hideSearchAndFilter = false, isDashboard = false }: SubmissionsTableProps) {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [needHelpOnly, setNeedHelpOnly] = useState(false);

    const openHelpCount = useMemo(
        () => submissions.filter((s) => Number(s.open_support_count || 0) > 0).length,
        [submissions]
    );

    const getStatusColor = (status?: string) => {
        const lower = status?.toLowerCase() || 'pending';
        switch (lower) {
            case 'approved':
                return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            case 'rejected':
                return "bg-rose-500/10 text-rose-400 border-rose-500/20";
            default:
                return "bg-amber-500/10 text-amber-400 border-amber-500/20";
        }
    };

    const getFormattedDate = (sub: TableSubmission) => {
        const d = sub.created_at || sub.date || sub.submittedAt;
        if (!d) return "N/A";
        return new Date(d).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const filteredSubmissions = useMemo(() => {
        let filtered = submissions.filter((sub) => {
            const lowerSearch = searchTerm.toLowerCase();
            const matchesSearch =
                sub.name?.toLowerCase().includes(lowerSearch) ||
                sub.email?.toLowerCase().includes(lowerSearch) ||
                sub.domain?.toLowerCase().includes(lowerSearch) ||
                sub.project_title?.toLowerCase().includes(lowerSearch) ||
                (sub.college && sub.college.toLowerCase().includes(lowerSearch));

            const currentStatus = sub.status ? sub.status.toLowerCase() : "pending";
            const matchesStatus =
                statusFilter === "All" ||
                (statusFilter === "Pending" && currentStatus === "pending") ||
                (statusFilter === "Approved" && currentStatus === "approved") ||
                (statusFilter === "Rejected" && currentStatus === "rejected");

            const matchesHelp = !needHelpOnly || Number(sub.open_support_count || 0) > 0;

            return matchesSearch && matchesStatus && matchesHelp;
        });

        if (isDashboard) {
            filtered = filtered.slice(0, 5);
        }

        return filtered;
    }, [submissions, searchTerm, statusFilter, needHelpOnly, isDashboard]);

    const colCount = isDashboard ? 6 : 7;

    return (
        <div className="w-full flex flex-col space-y-4 font-[family-name:var(--font-body)]">
            {/* ─── Search & Filter Bar ─── */}
            {!hideSearchAndFilter && (
                <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-[#090b12]/80 backdrop-blur-xl p-3 sm:p-3.5 rounded-2xl border border-white/[0.08] shadow-[0_14px_40px_rgba(0,0,0,0.4)]">
                    <div className="relative w-full sm:w-96 group">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-zinc-500 group-focus-within:text-zinc-300 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name, email, project title..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-black/45 border border-white/[0.08] text-white text-base md:text-sm rounded-xl focus:ring-2 focus:ring-indigo-400/15 focus:border-indigo-400/50 block pl-10 pr-9 py-3 sm:py-2.5 outline-none transition-all placeholder-zinc-500"
                        />
                        {searchTerm && (
                            <button onClick={() => setSearchTerm("")} className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-white transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setNeedHelpOnly((v) => !v)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                needHelpOnly
                                    ? "bg-amber-500/20 border-amber-400/45 text-amber-200"
                                    : "bg-black/45 border-white/[0.08] text-zinc-300 hover:bg-white/[0.05]"
                            }`}
                        >
                            <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                            <span>Open Help Requests</span>
                            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px]">
                                {openHelpCount}
                            </span>
                        </button>

                        <div className="relative w-full sm:w-44 flex items-center">
                        <Filter className="absolute left-3.5 h-3.5 w-3.5 text-zinc-500 pointer-events-none" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-black/45 border border-white/[0.08] text-white text-base md:text-sm rounded-xl focus:ring-2 focus:ring-indigo-400/15 focus:border-indigo-400/50 block w-full pl-9 pr-9 py-3 sm:py-2.5 outline-none transition-all appearance-none cursor-pointer hover:bg-white/[0.04]"
                        >
                            <option value="All" className="bg-[#090b12]">All Statuses</option>
                            <option value="Pending" className="bg-[#090b12]">Pending</option>
                            <option value="Approved" className="bg-[#090b12]">Approved</option>
                            <option value="Rejected" className="bg-[#090b12]">Rejected</option>
                        </select>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Mobile Card Layout (below md) ─── */}
            <div className="md:hidden space-y-3">
                {filteredSubmissions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 space-y-3 bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl">
                        <Inbox className="w-10 h-10 text-zinc-600" />
                        <p className="text-zinc-500 tracking-wide text-xs font-medium">No submissions found</p>
                    </div>
                ) : (
                    filteredSubmissions.map((sub, idx) => {
                        const statusLower = (sub.status || 'pending').toLowerCase();
                        return (
                            <div
                                key={sub.id || idx}
                                className="bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 space-y-3 transition-colors active:bg-white/[0.04]"
                            >
                                {/* Top row: Avatar + Name + Status */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500/30 to-violet-500/20 flex items-center justify-center text-indigo-300 font-bold text-[10px] uppercase ring-1 ring-indigo-500/20">
                                            {sub.name ? sub.name.substring(0, 2) : "?"}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-white font-medium text-sm truncate">{sub.name}</p>
                                            <p className="text-zinc-500 text-[11px] truncate">{sub.email}</p>
                                        </div>
                                    </div>
                                    {isDashboard ? (
                                        <StatusBadge status={sub.status || 'pending'} />
                                    ) : (
                                        <StatusDropdown
                                            currentStatus={sub.status || 'pending'}
                                            onSelect={(newStatus) => onUpdateStatus(sub.id, newStatus)}
                                        />
                                    )}
                                </div>

                                {/* Project title */}
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-zinc-300 text-[13px] font-medium line-clamp-1">
                                        {sub.project_title || "Untitled Project"}
                                    </p>
                                    {Number(sub.open_support_count || 0) > 0 && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-semibold text-amber-300 shrink-0">
                                            <MessageSquare className="w-2.5 h-2.5" />
                                            {sub.open_support_count} Help
                                        </span>
                                    )}
                                </div>

                                {/* Bottom row: Domain + Date + Action */}
                                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.04]">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-800 border border-white/[0.06] text-zinc-400 text-[11px] font-medium tracking-wide truncate max-w-[120px]">
                                            {sub.domain}
                                        </span>
                                        <span className="text-zinc-600 text-[11px] whitespace-nowrap">
                                            {getFormattedDate(sub)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {!isDashboard && onDelete && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    onDelete(sub);
                                                }}
                                                className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                                title="Delete Submission"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                router.push(`/admin/submissions/${sub.id}`);
                                            }}
                                            className="flex items-center gap-1 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-all duration-150 text-xs font-medium"
                                        >
                                            View
                                            <ChevronRight className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* ─── Desktop Data Table (md and above) ─── */}
            <div className="hidden md:block bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-white/[0.02] border-b border-white/[0.06] text-zinc-500">
                            <tr>
                                <th className="px-5 py-3.5 font-mono font-semibold tracking-[0.14em] text-[10px] uppercase">Applicant</th>
                                {!isDashboard && <th className="px-5 py-3.5 font-mono font-semibold tracking-[0.14em] text-[10px] uppercase">Phone</th>}
                                <th className="px-5 py-3.5 font-mono font-semibold tracking-[0.14em] text-[10px] uppercase">Project Title</th>
                                <th className="px-5 py-3.5 font-mono font-semibold tracking-[0.14em] text-[10px] uppercase">Domain</th>
                                <th className="px-5 py-3.5 font-mono font-semibold tracking-[0.14em] text-[10px] uppercase">Date</th>
                                <th className="px-5 py-3.5 font-mono font-semibold tracking-[0.14em] text-[10px] uppercase">Status</th>
                                <th className="px-5 py-3.5 font-mono font-semibold tracking-[0.14em] text-[10px] uppercase text-right">
                                    {isDashboard ? "" : "Actions"}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.04]">
                            {filteredSubmissions.length === 0 ? (
                                <tr>
                                    <td colSpan={colCount} className="px-5 py-20 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-3 opacity-50">
                                            <Inbox className="w-10 h-10 text-zinc-600" />
                                            <p className="text-zinc-500 tracking-wide text-xs font-medium">No submissions found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredSubmissions.map((sub, idx) => {
                                    const statusLower = (sub.status || 'pending').toLowerCase();
                                    return (
                                        <tr key={sub.id || idx} className="hover:bg-white/[0.02] transition-colors duration-150 group">
                                            {/* Applicant */}
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-violet-500/20 flex items-center justify-center text-indigo-300 font-bold text-[10px] uppercase ring-1 ring-indigo-500/20">
                                                        {sub.name ? sub.name.substring(0, 2) : "?"}
                                                    </div>
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="text-white font-medium text-[13px] truncate">{sub.name}</span>
                                                        <span className="text-zinc-500 text-[11px] truncate">{sub.email}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            {/* Phone */}
                                            {!isDashboard && (
                                                <td className="px-5 py-3.5 text-zinc-400 text-[13px]">{sub.phone || "—"}</td>
                                            )}
                                            {/* Project Title */}
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2 max-w-[240px]">
                                                    <span className="text-zinc-300 text-[13px] truncate block" title={sub.project_title || "Untitled Project"}>
                                                        {sub.project_title || "Untitled Project"}
                                                    </span>
                                                    {Number(sub.open_support_count || 0) > 0 && (
                                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-semibold text-amber-300 shrink-0">
                                                            <MessageSquare className="w-2.5 h-2.5" />
                                                            {sub.open_support_count}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            {/* Domain */}
                                            <td className="px-5 py-3.5">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-800 border border-white/[0.06] text-zinc-400 text-[11px] font-medium tracking-wide">
                                                    {sub.domain}
                                                </span>
                                            </td>
                                            {/* Date */}
                                            <td className="px-5 py-3.5 text-zinc-500 text-[13px]">
                                                {getFormattedDate(sub)}
                                            </td>
                                            {/* Status */}
                                            <td className="px-5 py-3.5">
                                                {isDashboard ? (
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold tracking-wide capitalize ${getStatusColor(sub.status)}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${statusLower === 'approved' ? 'bg-emerald-400' : statusLower === 'rejected' ? 'bg-rose-400' : 'bg-amber-400'}`} />
                                                        {statusLower}
                                                    </span>
                                                ) : (
                                                    <StatusDropdown
                                                        currentStatus={sub.status || 'pending'}
                                                        onSelect={(newStatus) => onUpdateStatus(sub.id, newStatus)}
                                                    />
                                                )}
                                            </td>
                                            {/* Actions */}
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            router.push(`/admin/submissions/${sub.id}`);
                                                        }}
                                                        className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-all duration-150 cursor-pointer"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    {!isDashboard && onDelete && (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                onDelete(sub);
                                                            }}
                                                            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-150 cursor-pointer"
                                                            title="Delete Submission"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
});
