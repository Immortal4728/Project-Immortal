"use client";

import React from "react";
import { X, Printer, Check } from "lucide-react";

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
        maximumFractionDigits: 2,
    }).format(amount || 0);
}

function formatReceiptDateTime(dateStr?: string | null): string {
    const d = dateStr ? new Date(dateStr) : new Date();
    const target = Number.isNaN(d.getTime()) ? new Date() : d;
    const datePart = target.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
    const timePart = target.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
    return `${datePart}, ${timePart.toUpperCase()}`;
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

    const totalNum = receipt.totalAmount > 0 ? receipt.totalAmount : receipt.paidAmount;
    const paidNum = receipt.paidAmount > 0 ? receipt.paidAmount : receipt.totalAmount;
    const balanceNum = Math.max(0, totalNum - paidNum);
    const formattedTotal = formatINR(totalNum);
    const formattedPaid = formatINR(paidNum);
    const formattedBalance = formatINR(balanceNum);
    const dateTimeLabel = formatReceiptDateTime(receipt.paidAt);

    const handlePrint = () => {
        const win = window.open("", "_blank", "width=800,height=960");
        if (!win) {
            window.print();
            return;
        }
        const safe = (v: string) =>
            String(v || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");

        win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Payment Receipt - ${safe(receipt.receiptNumber)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #eef0f4;
    color: #f8fafc;
    margin: 0;
    padding: 36px 16px;
    display: flex;
    justify-content: center;
  }
  .ticket {
    position: relative;
    width: 100%;
    max-width: 400px;
    background: radial-gradient(circle at 50% 0%, #172154 0%, #0a0c16 42%, #07080f 100%);
    border-radius: 26px 26px 0 0;
    overflow: visible;
    box-shadow: 0 24px 60px rgba(7, 8, 15, 0.35);
    padding-bottom: 26px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .ticket::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 14px;
    background: radial-gradient(circle at 50% 100%, #eef0f4 8px, transparent 8.5px);
    background-size: 28px 14px;
    background-repeat: repeat-x;
  }
  .head {
    padding: 26px 26px 22px;
    text-align: center;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 18px;
    padding: 5px 12px 5px 6px;
    border-radius: 999px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
  }
  .brand img {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    object-fit: cover;
  }
  .brand span {
    font-size: 12px;
    font-weight: 600;
    color: #e2e8f0;
    letter-spacing: 0.01em;
  }
  .check-ring {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    margin: 0 auto 14px;
    background: rgba(34, 197, 94, 0.14);
    border: 1px solid rgba(74, 222, 128, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .check-dot {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #34d399;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #052e16;
    font-weight: 900;
    font-size: 20px;
  }
  h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #f8fafc;
    letter-spacing: -0.02em;
  }
  .perf {
    position: relative;
    margin: 0 0 18px;
    padding: 0 26px;
  }
  .perf::before,
  .perf::after {
    content: "";
    position: absolute;
    top: 50%;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #eef0f4;
    transform: translateY(-50%);
  }
  .perf::before { left: -11px; }
  .perf::after { right: -11px; }
  .dash {
    border-top: 1.5px dashed rgba(255, 255, 255, 0.14);
  }
  .section {
    padding: 0 26px;
  }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding: 9px 0;
    font-size: 13px;
  }
  .label {
    color: #94a3b8;
    font-weight: 400;
  }
  .val {
    color: #f8fafc;
    font-weight: 600;
    text-align: right;
    word-break: break-word;
  }
  .mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12.5px;
  }
  .divider-wrap {
    padding: 12px 26px;
  }
  .total-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0 4px;
  }
  .total-row .label { font-size: 14px; color: #cbd5e1; }
  .total-row .val { font-size: 18px; font-weight: 700; color: #34d399; }
  .sig-wrap {
    margin-top: 22px;
    padding: 16px 26px 8px;
    text-align: center;
  }
  .sig-line {
    width: 170px;
    margin: 2px auto 6px;
    border-top: 1px solid rgba(255,255,255,0.16);
  }
  .sig-name {
    font-size: 11px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #94a3b8;
    font-weight: 600;
  }
  @media print {
    body { background: #ffffff; padding: 0; }
    .ticket { box-shadow: none; }
    .ticket::after {
      background: radial-gradient(circle at 50% 100%, #ffffff 8px, transparent 8.5px);
      background-size: 28px 14px;
      background-repeat: repeat-x;
    }
    .perf::before, .perf::after { background: #ffffff; }
  }
</style>
</head>
<body>
  <div class="ticket">
    <div class="head">
      <div class="brand">
        <img src="${window.location.origin}/company-logo.png" alt="Project Immortal" />
        <span>Project Immortal</span>
      </div>
      <div class="check-ring">
        <div class="check-dot">&#10003;</div>
      </div>
      <h1>Payment Success</h1>
    </div>

    <div class="perf"><div class="dash"></div></div>

    <div class="section">
      <div class="row">
        <span class="label">Reference number</span>
        <span class="val mono">${safe(receipt.receiptNumber)}</span>
      </div>
      <div class="row">
        <span class="label">Order ID</span>
        <span class="val mono">${safe(receipt.orderId || "N/A")}</span>
      </div>
      <div class="row">
        <span class="label">Date &amp; time</span>
        <span class="val">${safe(dateTimeLabel)}</span>
      </div>
      <div class="row">
        <span class="label">Billed to</span>
        <span class="val">${safe(receipt.studentName)}</span>
      </div>
      <div class="row">
        <span class="label">Project</span>
        <span class="val">${safe(receipt.projectTitle || "Project Deliverable")}</span>
      </div>
    </div>

    <div class="divider-wrap"><div class="dash"></div></div>

    <div class="section">
      <div class="row">
        <span class="label">Subtotal</span>
        <span class="val mono">${safe(formattedTotal)}</span>
      </div>
      <div class="row">
        <span class="label">Amount paid</span>
        <span class="val mono">${safe(formattedPaid)}</span>
      </div>
      <div class="row">
        <span class="label">Balance due</span>
        <span class="val mono">${safe(formattedBalance)}</span>
      </div>
    </div>

    <div class="divider-wrap"><div class="dash"></div></div>

    <div class="section">
      <div class="total-row">
        <span class="label">Total</span>
        <span class="val mono">${safe(formattedPaid)}</span>
      </div>
    </div>

    <div class="sig-wrap">
      <svg width="160" height="44" viewBox="0 0 180 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
        <path d="M12 36C20 12 30 8 34 22C36 30 22 34 18 28C16 25 32 18 44 26C48 29 52 16 56 26C58 31 64 20 68 26C72 31 78 21 82 26C86 30 92 14 96 28C99 35 106 18 112 24C116 28 122 18 128 24C133 29 140 16 148 22C154 26 160 22 168 18" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <div class="sig-line"></div>
      <div class="sig-name">Project Immortal</div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
        win.document.close();
    };

    return (
        <div
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="relative w-full max-w-[390px] my-auto">
                {/* Close button floating outside top-right */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close receipt"
                    className="absolute -top-3 -right-3 z-20 w-9 h-9 rounded-full bg-[#141622] hover:bg-[#1f2336] border border-white/15 flex items-center justify-center text-zinc-200 hover:text-white shadow-xl cursor-pointer transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>

                {/* Ticket Receipt Card */}
                <div
                    className="relative overflow-hidden rounded-t-[26px] pb-7 shadow-[0_28px_80px_rgba(0,0,0,0.85)] text-white"
                    style={{
                        background:
                            "radial-gradient(circle at 50% 0%, #19245a 0%, #0b0d17 40%, #07080f 100%)",
                    }}
                >
                    {/* Top Brand + Glowing Check */}
                    <div className="px-6 pt-7 pb-6 text-center">
                        <div className="inline-flex items-center gap-2 mb-5 pl-1.5 pr-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.12]">
                            <div className="w-6 h-6 rounded-full overflow-hidden border border-white/20 bg-black shrink-0">
                                <img
                                    src="/company-logo.png"
                                    alt="Project Immortal"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <span className="text-xs font-semibold text-zinc-100 tracking-tight">
                                Project Immortal
                            </span>
                        </div>

                        <div className="mx-auto mb-3.5 w-16 h-16 rounded-full bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center shadow-[0_0_28px_rgba(52,211,153,0.22)]">
                            <div className="w-9 h-9 rounded-full bg-emerald-400 flex items-center justify-center">
                                <Check className="w-5 h-5 text-[#052e16] stroke-[3]" />
                            </div>
                        </div>

                        <h3 className="text-xl font-semibold text-white tracking-tight">
                            Payment Success
                        </h3>
                    </div>

                    {/* Perforated Notch Divider */}
                    <div className="relative px-6 mb-4">
                        <span
                            aria-hidden="true"
                            className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/80"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/80"
                        />
                        <div className="border-t border-dashed border-white/[0.16]" />
                    </div>

                    {/* Metadata Rows */}
                    <div className="px-6 space-y-3 text-[13px]">
                        <div className="flex items-start justify-between gap-4">
                            <span className="text-zinc-400 shrink-0">Reference number</span>
                            <span className="font-mono font-semibold text-zinc-100 text-right break-all">
                                {receipt.receiptNumber}
                            </span>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                            <span className="text-zinc-400 shrink-0">Order ID</span>
                            <span className="font-mono font-semibold text-zinc-100 text-right">
                                {receipt.orderId || "N/A"}
                            </span>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                            <span className="text-zinc-400 shrink-0">Date &amp; time</span>
                            <span className="font-medium text-zinc-100 text-right">
                                {dateTimeLabel}
                            </span>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                            <span className="text-zinc-400 shrink-0">Billed to</span>
                            <span className="font-medium text-zinc-100 text-right">
                                {receipt.studentName}
                            </span>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                            <span className="text-zinc-400 shrink-0">Project</span>
                            <span className="font-medium text-zinc-100 text-right">
                                {receipt.projectTitle || "Project Deliverable"}
                            </span>
                        </div>
                    </div>

                    <div className="px-6 my-4">
                        <div className="border-t border-dashed border-white/[0.16]" />
                    </div>

                    {/* Amount Breakdown */}
                    <div className="px-6 space-y-2.5 text-[13px]">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-zinc-400">Subtotal</span>
                            <span className="font-mono font-semibold text-zinc-100">
                                {formattedTotal}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-zinc-400">Amount paid</span>
                            <span className="font-mono font-semibold text-zinc-100">
                                {formattedPaid}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-zinc-400">Balance due</span>
                            <span className="font-mono font-semibold text-emerald-400">
                                {formattedBalance}
                            </span>
                        </div>
                    </div>

                    <div className="px-6 my-4">
                        <div className="border-t border-dashed border-white/[0.16]" />
                    </div>

                    {/* Total */}
                    <div className="px-6 flex items-center justify-between gap-4">
                        <span className="text-sm text-zinc-300 font-medium">Total</span>
                        <span className="text-lg font-mono font-bold text-emerald-400">
                            {formattedPaid}
                        </span>
                    </div>

                    {/* Signature */}
                    <div className="px-6 pt-5 pb-2 text-center">
                        <svg
                            width="160"
                            height="42"
                            viewBox="0 0 180 48"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="mx-auto"
                            aria-hidden="true"
                        >
                            <path
                                d="M12 36C20 12 30 8 34 22C36 30 22 34 18 28C16 25 32 18 44 26C48 29 52 16 56 26C58 31 64 20 68 26C72 31 78 21 82 26C86 30 92 14 96 28C99 35 106 18 112 24C116 28 122 18 128 24C133 29 140 16 148 22C154 26 160 22 168 18"
                                stroke="#E2E8F0"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <div className="w-40 mx-auto mt-0.5 mb-1.5 border-t border-white/[0.16]" />
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                            Project Immortal
                        </p>
                    </div>

                    {/* Scalloped Ticket Bottom Edge */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 right-0 -bottom-[1px] h-3.5"
                        style={{
                            backgroundImage:
                                "radial-gradient(circle at 50% 100%, rgba(10,12,20,0.95) 8px, transparent 8.5px)",
                            backgroundSize: "28px 14px",
                            backgroundRepeat: "repeat-x",
                        }}
                    />
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-200 bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.12] cursor-pointer transition-colors"
                    >
                        Close
                    </button>
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-xl text-xs font-semibold text-[#052e16] bg-emerald-400 hover:bg-emerald-300 cursor-pointer transition-colors"
                    >
                        <Printer className="w-3.5 h-3.5" />
                        Print / Save PDF
                    </button>
                </div>
            </div>
        </div>
    );
}
