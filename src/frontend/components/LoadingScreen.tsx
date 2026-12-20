"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ShaderAnimation } from "@/frontend/components/ui/shader-animation";

const INTRO_STORAGE_KEY = "pi_intro_shown";

export default function LoadingScreen({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isHome = pathname === "/";
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (!isHome) {
            setLoading(false);
            return;
        }

        try {
            if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1") {
                setLoading(false);
                return;
            }
            window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        } catch {
            // If storage is unavailable, fall through and show intro once per mount.
        }

        setLoading(true);
        const t = setTimeout(() => {
            setLoading(false);
        }, 3500);
        return () => clearTimeout(t);
    }, [isHome]);

    if (isHome && loading) {
        return (
            <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black">
                <ShaderAnimation />
                <span className="absolute pointer-events-none z-10 px-4 text-center text-3xl sm:text-5xl md:text-7xl leading-none font-semibold tracking-tighter whitespace-pre-wrap text-white drop-shadow-lg">
                    PROJECT IMMORTAL
                </span>
            </div>
        );
    }

    return <>{children}</>;
}
