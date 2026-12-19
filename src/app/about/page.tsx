import React from "react";
import type { Metadata } from "next";
import { Playfair_Display, Mrs_Saint_Delafield } from "next/font/google";
import AboutStage from "@/frontend/components/about-stage";

export const metadata: Metadata = {
    title: "About — Founded by Karumanchi Rishi Chowdary",
    description:
        "Project Immortal was founded and is led by Karumanchi Rishi Chowdary (Founder & Lead Developer). Explore the studio story, engineering principles, and portfolio.",
};

const editorialSerif = Playfair_Display({
    subsets: ["latin"],
    weight: "700",
});

const autographFont = Mrs_Saint_Delafield({
    subsets: ["latin"],
    weight: "400",
});

export default function AboutPage() {
    return (
        <>
            <AboutStage
                editorialFontClass={editorialSerif.className}
                autographFontClass={autographFont.className}
            />
            <section
                aria-label="Founder and Lead Developer"
                className="w-full bg-[#06070c] border-t border-white/[0.06] py-10 px-4 sm:px-6 text-center"
            >
                <div className="max-w-3xl mx-auto space-y-2">
                    <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                        Founder &amp; Lead Developer
                    </p>
                    <h2 className="text-lg sm:text-xl font-semibold text-white">
                        Karumanchi Rishi Chowdary
                    </h2>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                        Project Immortal is founded and led by Karumanchi Rishi Chowdary, building
                        custom full-stack web applications, AI/ML systems, cloud platforms, and IoT
                        software with complete documentation and GitHub repository handover.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-medium">
                        <a
                            href="https://rishi-chowdary.vercel.app"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-300 hover:text-indigo-200 underline underline-offset-4 transition-colors"
                        >
                            Portfolio — rishi-chowdary.vercel.app
                        </a>
                        <a
                            href="https://github.com/Immortal4728"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-zinc-300 hover:text-white underline underline-offset-4 transition-colors"
                        >
                            GitHub — @Immortal4728
                        </a>
                    </div>
                </div>
            </section>
        </>
    );
}
