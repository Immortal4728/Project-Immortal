"use client";

import React from "react";
import { X, Printer, CheckCircle2, ShieldCheck } from "lucide-react";

export interface ReceiptData {
    receiptNumber: string;
    orderId: string;
    studentName: string;
    studentEmail: string;
    projectTitle: string;
    domain: string;
    totalAmount: number;
    paidAmount: number;
    paidAt?: string | null;
}

function formatINR(amount: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount || 0);
}

function formatReceiptDate(dateStr?: string | null): string {
    const d = dateStr ? new Date(dateStr) : new Date();
    if (Number.isNaN(d.getTime())) return new Date().toLocaleDateString("en-IN");
    return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export function PaymentReceiptModal({
    isOpen,
    onClose,
    receipt,
}: {
    isOpen: boolean;
    onClose: () => void;
    receipt: ReceiptData | null;
}) {
    if (!isOpen || !receipt) return null;

    const formattedTotal = formatINR(receipt.totalAmount > 0 ? receipt.totalAmount : receipt.paidAmount);
    const formattedPaid = formatINR(receipt.paidAmount > 0 ? receipt.paidAmount : receipt.totalAmount);
    const dateLabel = formatReceiptDate(receipt.paidAt);

    const handlePrint = () => {
        const win = window.open("", "_blank", "width=800,height=900");
        if (!win) {
            window.print();
            return;
        }
        const safe = (v: string) =>
            v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Payment Receipt - ${safe(receipt.receiptNumber)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 32px; }
  .sheet { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 12px 32px rgba(15,23,42,0.08); }
  .head { background: linear-gradient(135deg, #0b1e3f, #1e3a8a); color: #fff; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(255,255,255,0.25); }
  .brand h1 { margin: 0; font-size: 18px; letter-spacing: -0.02em; }
  .brand p { margin: 2px 0 0; font-size: 11px; color: #cbd5e1; letter-spacing: 0.08em; text-transform: uppercase; }
  .badge { background: rgba(16,185,129,0.2); border: 1px solid rgba(52,211,153,0.5); color: #a7f3d0; padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; }
  .body { padding: 28px 32px; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid #e2e8f0; }
  .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 4px; font-weight: 600; }
  .val { font-size: 14px; font-weight: 600; color: #0f172a; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
  td { padding: 14px 0; font-size: 14px; border-bottom: 1px solid #f1f5f9; }
  .right { text-align: right; }
  .total-row td { border-top: 2px solid #0f172a; border-bottom: none; font-weight: 700; font-size: 16px; padding-top: 16px; }
  .foot { background: #f8fafc; padding: 18px 32px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
  @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; border: 1px solid #cbd5e1; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div class="brand">
        <img src="${window.location.origin}/company-logo.png" alt="Project Immortal" />
        <div>
          <h1>Project Immortal</h1>
          <p>Official Payment Receipt</p>
        </div>
      </div>
      <span class="badge">PAID IN FULL</span>
    </div>
    <div class="body">
      <div class="meta">
        <div>
          <div class="label">Receipt Number</div>
          <div class="val mono">${safe(receipt.receiptNumber)}</div>
        </div>
        <div>
          <div class="label">Payment Date</div>
          <div class="val">${safe(dateLabel)}</div>
        </div>
        <div>
          <div class="label">Billed To</div>
          <div class="val">${safe(receipt.studentName)}</div>
          <div style="font-size:12px;color:#475569;margin-top:2px;">${safe(receipt.studentEmail)}</div>
        </div>
        <div>
          <div class="label">Order Reference</div>
          <div class="val mono">${safe(receipt.orderId || "N/A")}</div>
        </div>
      </div>
      <table>
        <thead>
          <tr><th>Description</th><th class="right">Amount</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>${safe(receipt.projectTitle || "Software Engineering Project")}</strong>
              <div style="font-size:12px;color:#64748b;margin-top:3px;">Domain: ${safe(receipt.domain || "Custom")}</div>
            </td>
            <td class="right mono">${safe(formattedTotal)}</td>
          </tr>
          <tr>
            <td>Amount Paid</td>
            <td class="right mono">${safe(formattedPaid)}</td>
          </tr>
          <tr>
            <td>Balance Due</td>
            <td class="right mono">₹0</td>
          </tr>
          <tr class="total-row">
            <td>Total Settled</td>
            <td class="right mono" style="color:#059669;">${safe(formattedPaid)}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="foot">
      <span>Project Immortal · Student Workspace &amp; Delivery</span>
      <span>project-immortal.vercel.app</span>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
        win.document.close();
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto bg-[#090b12] border border-white/[0.12] rounded-2xl shadow-[0_24px_90px_rgba(0,0,0,0.85)]">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 bg-gradient-to-r from-[#0c1a38] via-[#132554] to-[#0b162d] border-b border-white/[0.08]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-white/20 bg-black/60 shrink-0">
                            <img src="/company-logo.png" alt="Project Immortal" className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-white tracking-tight">Official Payment Receipt</h3>
                            <p className="text-[11px] font-mono text-indigo-200/80">{receipt.receiptNumber}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-mono font-bold text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            PAID IN FULL
                        </span>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-6 space-y-5 text-sm">
                    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4 pb-4 border-b border-white/[0.06]">
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">Billed To</span>
                            <p className="font-semibold text-white mt-0.5">{receipt.studentName}</p>
                            <p className="text-xs text-zinc-400 break-all sm:truncate">{receipt.studentEmail}</p>
                        </div>
                        <div className="min-[420px]:text-right">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">Order &amp; Date</span>
                            <p className="font-mono font-semibold text-indigo-300 mt-0.5">{receipt.orderId || "N/A"}</p>
                            <p className="text-xs text-zinc-400">{dateLabel}</p>
                        </div>
                    </div>

                    <div className="rounded-xl bg-black/40 border border-white/[0.06] p-4 space-y-3">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="font-semibold text-white">{receipt.projectTitle || "Project Deliverable"}</p>
                                <p className="text-xs text-zinc-500 mt-0.5">Domain: {receipt.domain || "Custom"}</p>
                            </div>
                            <span className="font-mono font-semibold text-zinc-200">{formattedTotal}</span>
                        </div>
                        <div className="h-px bg-white/[0.06]" />
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                            <span>Amount Paid</span>
                            <span className="font-mono text-zinc-200">{formattedPaid}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                            <span>Balance Remaining</span>
                            <span className="font-mono text-emerald-400">₹0</span>
                        </div>
                        <div className="h-px bg-white/[0.08]" />
                        <div className="flex items-center justify-between pt-0.5">
                            <span className="font-semibold text-white">Total Settled</span>
                            <span className="text-base font-mono font-bold text-emerald-400">{formattedPaid}</span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            Verified by Project Immortal
                        </span>
                        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] cursor-pointer"
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                onClick={handlePrint}
                                className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl text-xs font-semibold text-black bg-emerald-400 hover:bg-emerald-300 cursor-pointer"
                            >
                                <Printer className="w-3.5 h-3.5" />
                                Print / Save PDF
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

