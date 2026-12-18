"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ShaderAnimation } from "@/frontend/components/ui/shader-animation";

export default function LoadingScreen({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isHome = pathname === "/";
    const [loading, setLoading] = useState<boolean>(isHome);

    useEffect(() => {
        if (pathname !== "/") {
            setLoading(false);
            return;
        }
        setLoading(true);
        const t = setTimeout(() => {
            setLoading(false);
        }, 3500);
        return () => clearTimeout(t);
    }, [pathname]);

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
