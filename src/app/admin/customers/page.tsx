"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, AlertCircle, Eye, PowerOff, UserMinus, X, Users2, KeyRound } from "lucide-react";

interface Customer {
    id: string;
    name: string;
    email: string;
    account_active: boolean;
    payment_status?: string;
    order_id?: string;
    last_login: string | null;
    created_at: string;
}

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function CustomersPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");

    const { data: res, error: swrError, mutate: fetchCustomers } = useSWR("/api/admin/customers", fetcher);
    
    const customers = res?.success ? res.data : [];
    const loading = !res && !swrError;
    const error = swrError || (res && !res.success ? res.error : null);

    // Deletion Modal state
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
    const [isActionLoading, setIsActionLoading] = useState(false);

    const [actionError, setActionError] = useState<string | null>(null);
    const [actionSuccess, setActionSuccess] = useState<string | null>(null);
    const [resendingId, setResendingId] = useState<string | null>(null);

    const handleResendCredentials = async (customer: Customer) => {
        try {
            setResendingId(customer.id);
            setActionError(null);
            setActionSuccess(null);
            const res = await fetch("/api/admin/submissions/resend-credentials", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: customer.id }),
            });
            const data = await res.json();
            if (data?.success) {
                setActionSuccess(data.message || `Credentials re-sent to ${customer.email}`);
                setTimeout(() => setActionSuccess(null), 4000);
            } else {
                setActionError(data?.error || "Failed to resend credentials");
            }
        } catch {
            setActionError("Network error resending credentials");
        } finally {
            setResendingId(null);
        }
    };

    const toggleStatus = async (customer: Customer) => {
        try {
            setIsActionLoading(true);
            setActionError(null);
            const response = await fetch(`/api/admin/customers/${customer.id}/status`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ active: !customer.account_active }),
            });
            const data = await response.json();
            if (data.success) {
                fetchCustomers();
            } else {
                setActionError(data.error);
            }
        } catch (err) {
            console.error(err);
            setActionError("Failed to update status");
        } finally {
            setIsActionLoading(false);
        }
    };

    const confirmDelete = async () => {
        if (!customerToDelete) return;
        try {
            setIsActionLoading(true);
            setActionError(null);
            const response = await fetch(`/api/admin/customers/${customerToDelete.id}`, {
                method: "DELETE",
            });
            const data = await response.json();
            if (data.success) {
                setShowDeleteModal(false);
                setCustomerToDelete(null);
                fetchCustomers();
            } else {
                setActionError(data.error);
            }
        } catch (err) {
            console.error(err);
            setActionError("Failed to delete account");
        } finally {
            setIsActionLoading(false);
        }
    };

    const confirmDeleteTrigger = (customer: Customer) => {
        setCustomerToDelete(customer);
        setShowDeleteModal(true);
    };

    const filteredCustomers = customers.filter((c: Customer) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="text-white w-full max-w-7xl mx-auto space-y-8 font-[family-name:var(--font-body)]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/[0.06]">
                <div className="flex items-start gap-3.5">
                    <div className="w-1 h-11 rounded-full bg-gradient-to-b from-indigo-400 to-emerald-400 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-indigo-400/80 block">
                            Student Directory
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-heading)]">
                            Client Management
                        </h1>
                        <p className="text-zinc-400 tracking-wide text-xs sm:text-sm">
                            Manage enrolled students and account status.
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 w-full">
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    <span className="text-rose-400 text-sm font-medium">{error}</span>
                </div>
            )}
            {actionError && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-between gap-3 w-full">
                    <span className="text-rose-400 text-sm font-medium">{actionError}</span>
                    <button onClick={() => setActionError(null)} className="text-rose-300 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
            )}
            {actionSuccess && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between gap-3 w-full">
                    <span className="text-emerald-400 text-sm font-medium">{actionSuccess}</span>
                    <button onClick={() => setActionSuccess(null)} className="text-emerald-300 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
            )}

            <div className="bg-[#090b12]/80 backdrop-blur-2xl border border-white/[0.08] rounded-2xl w-full flex flex-col pt-5 pb-5 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] min-h-[400px]">
                <div className="px-4 sm:px-6 mb-5">
                    <div className="relative w-full max-w-md group">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-zinc-500 group-focus-within:text-zinc-300 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search customers by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-black/45 border border-white/[0.08] text-white text-base md:text-sm rounded-xl focus:ring-2 focus:ring-emerald-400/15 focus:border-emerald-400/50 block pl-10 pr-4 py-2.5 outline-none transition-all placeholder-zinc-500"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex-1 min-h-[300px] flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                    </div>
                ) : filteredCustomers.length > 0 ? (
                    <div className="overflow-x-auto w-full border-t border-white/5 pb-16">
                        {/* ─── Mobile Card Layout (below md) ─── */}
                        <div className="md:hidden divide-y divide-white/5">
                            {filteredCustomers.map((c: Customer) => (
                                <div key={c.id} className="p-4 space-y-3">
                                    {/* Name + Status */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-medium text-white text-sm truncate">{c.name}</p>
                                            <p className="text-zinc-400 text-xs truncate mt-0.5">{c.email}</p>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold uppercase ${
                                                c.payment_status === "Paid"
                                                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                                                    : c.payment_status === "Partial"
                                                    ? "bg-indigo-500/10 border-indigo-500/25 text-indigo-300"
                                                    : "bg-amber-500/10 border-amber-500/25 text-amber-300"
                                            }`}>
                                                {c.payment_status || "Pending"}
                                            </span>
                                            {c.account_active ? (
                                                <span className="px-2 py-0.5 rounded-md border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 text-[10px] font-semibold uppercase">Active</span>
                                            ) : (
                                                <span className="px-2 py-0.5 rounded-md border bg-rose-500/10 border-rose-500/20 text-rose-400 text-[10px] font-semibold uppercase">Deactivated</span>
                                            )}
                                        </div>
                                    </div>
                                    {/* Dates */}
                                    <div className="flex items-center gap-4 text-[11px] text-zinc-500">
                                        <span>Last login: {c.last_login ? new Date(c.last_login).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Never"}</span>
                                        <span>Joined: {new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                                    </div>
                                    {/* Actions */}
                                    <div className="flex items-center gap-2 pt-2 border-t border-white/[0.04]">
                                        <button onClick={() => router.push(`/admin/submissions/${c.id}`)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-zinc-300 bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
                                            <Eye className="w-3.5 h-3.5" /> View
                                        </button>
                                        <button disabled={resendingId === c.id} onClick={() => handleResendCredentials(c)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition-colors disabled:opacity-50">
                                            {resendingId === c.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />} Resend
                                        </button>
                                        <button disabled={isActionLoading} onClick={() => toggleStatus(c)} className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium rounded-lg transition-colors ${c.account_active ? "text-amber-400 bg-amber-500/10 hover:bg-amber-500/20" : "text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20"} disabled:opacity-50`}>
                                            <PowerOff className="w-3.5 h-3.5" /> {c.account_active ? "Deactivate" : "Activate"}
                                        </button>
                                        <button onClick={() => confirmDeleteTrigger(c)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors">
                                            <UserMinus className="w-3.5 h-3.5" /> Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ─── Desktop Table (md and above) ─── */}
                        <table className="hidden md:table w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-[#1a1a1a]/50 text-zinc-400 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Name</th>
                                    <th className="px-6 py-4 font-semibold">Email</th>
                                    <th className="px-6 py-4 font-semibold">Payment</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 font-semibold">Last Login</th>
                                    <th className="px-6 py-4 font-semibold">Created At</th>
                                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredCustomers.map((c: Customer) => (
                                    <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-6 py-4 font-medium text-white">{c.name}</td>
                                        <td className="px-6 py-4 text-zinc-300">{c.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg border text-xs font-semibold uppercase ${
                                                c.payment_status === "Paid"
                                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                                    : c.payment_status === "Partial"
                                                    ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
                                                    : "bg-amber-500/10 border-amber-500/20 text-amber-300"
                                            }`}>
                                                {c.payment_status || "Pending"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {c.account_active ? (
                                                <span className="px-2.5 py-1 rounded-lg border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase">Active</span>
                                            ) : (
                                                <span className="px-2.5 py-1 rounded-lg border bg-rose-500/10 border-rose-500/20 text-rose-400 text-xs font-semibold uppercase">Deactivated</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-zinc-500 text-xs font-mono">
                                            {c.last_login ? new Date(c.last_login).toLocaleString("en-US", { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : "Never"}
                                        </td>
                                        <td className="px-6 py-4 text-zinc-500 text-xs font-mono">
                                            {new Date(c.created_at).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-3 pointer-events-auto relative">
                                                <button onClick={() => router.push(`/admin/submissions/${c.id}`)} className="p-1.5 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-md transition-colors cursor-pointer" title="View Details & Payment">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button disabled={resendingId === c.id} onClick={() => handleResendCredentials(c)} className="p-1.5 text-indigo-400 hover:text-indigo-300 bg-indigo-500/5 hover:bg-indigo-500/15 rounded-md transition-colors disabled:opacity-50 cursor-pointer" title="Reset & Resend Credentials">
                                                    {resendingId === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                                                </button>
                                                <button disabled={isActionLoading} onClick={() => toggleStatus(c)} className={`p-1.5 rounded-md transition-colors ${c.account_active ? "text-amber-500 hover:bg-amber-500/10 bg-amber-500/5" : "text-emerald-500 hover:bg-emerald-500/10 bg-emerald-500/5"} disabled:opacity-50`} title={c.account_active ? "Deactivate Account" : "Reactivate Account"}>
                                                    <PowerOff className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => confirmDeleteTrigger(c)} className="p-1.5 text-rose-500 hover:text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 rounded-md transition-colors" title="Delete Account">
                                                    <UserMinus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-4 pt-10 pb-6">
                        <div className="p-5 rounded-full bg-white/[0.02] border border-white/[0.05]">
                            <Users2 className="w-12 h-12 text-zinc-500 opacity-50" />
                        </div>
                        <p className="text-lg font-medium text-white tracking-tight">No customers found</p>
                        <p className="text-sm text-zinc-400 max-w-sm text-center">
                            Accounts automatically populate here once new projects are approved.
                        </p>
                    </div>
                )}
            </div>

            {/* Deletion Confirmation Modal */}
            {showDeleteModal && customerToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-sm bg-[#090b12]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6">
                            <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center mb-4">
                                <UserMinus className="w-6 h-6 text-rose-500" />
                            </div>

                            <h3 className="text-xl font-semibold text-white mb-2 font-[family-name:var(--font-heading)]">
                                Delete Account?
                            </h3>
                            <p className="text-zinc-400 text-sm font-[family-name:var(--font-body)] leading-relaxed">
                                Are you sure you want to permanently delete <strong>{customerToDelete.name}</strong>'s access? This action revokes login permissions immediately. Project requests will be preserved without an attached account.
                            </p>
                        </div>

                        <div className="px-6 py-4 bg-white/[0.02] border-t border-white/[0.08] flex items-center justify-end gap-3 font-[family-name:var(--font-body)]">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors focus:outline-none"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                disabled={isActionLoading}
                                className="px-4 py-2 flex gap-2 items-center rounded-xl text-sm font-medium text-white bg-rose-600 hover:bg-rose-500 transition-colors shadow-sm focus:outline-none disabled:opacity-50"
                            >
                                {isActionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                Revoke Access
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
