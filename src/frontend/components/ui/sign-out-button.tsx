"use client";

import React, { useState } from "react";
import { LogOut } from "lucide-react";
import { LogoutModal } from "@/frontend/components/ui/logout-modal";

export function SignOutButton() {
    const [showLogout, setShowLogout] = useState(false);

    const handleConfirmLogout = async () => {
        localStorage.removeItem("token");
        localStorage.removeItem("adminToken");
        sessionStorage.clear();

        await fetch("/api/logout", { method: "POST" });

        window.location.href = "/";
    };

    return (
        <>
            <button
                onClick={() => setShowLogout(true)}
                className="flex items-center gap-3 px-3.5 py-2.5 w-full rounded-xl text-zinc-400 hover:text-rose-400 bg-white/[0.02] hover:bg-rose-500/10 border border-white/[0.04] hover:border-rose-500/20 transition-all duration-200 font-[family-name:var(--font-body)] cursor-pointer"
            >
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="text-[13px] font-medium">Sign Out</span>
            </button>

            <LogoutModal
                isOpen={showLogout}
                onClose={() => setShowLogout(false)}
                onConfirm={handleConfirmLogout}
            />
        </>
    );
}
