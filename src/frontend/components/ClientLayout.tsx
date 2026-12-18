"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/frontend/components/navbar";
import { Footer } from "@/frontend/components/ui/footer-section";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname() || "";
    const hideLayout =
        pathname.startsWith("/admin") ||
        pathname.startsWith("/student") ||
        pathname.startsWith("/employee") ||
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/login");

    return (
        <>
            {!hideLayout && <Navbar />}
            {children}
            {!hideLayout && <Footer />}
        </>
    );
}
