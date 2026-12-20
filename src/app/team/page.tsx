import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { WebGLShader } from "@/frontend/components/ui/web-gl-shader";

export const metadata: Metadata = {
    title: "Teams",
    description: "Meet the builders behind Project Immortal.",
};

const teamMembers = [
    {
        name: "Karumanchi Rishi Chowdary",
        role: "Founder & Lead Developer",
        github: "Immortal4728",
        image: "/rishi.jpg",
        href: "/about",
        external: false,
        bio: "Founder of Project Immortal. Architecting full-stack web apps, Android apps, AI/ML systems, cloud platforms, and IoT software.",
    },
    {
        name: "Bharath Thommandru",
        role: "AI & Automation Engineer",
        github: "bharath-dev8668",
        image: "/bharath.jpg",
        href: "/team/bharath",
        external: false,
        bio: "Founder of CVFolioX & ClipoTxt. Full-stack developer building SaaS platforms, desktop tools, and AI-powered workflows.",
    },
];

export default function TeamPage() {
    return (
        <div className="bg-transparent text-white min-h-screen pt-24 sm:pt-28 pb-16 sm:pb-24 px-4 md:px-8 font-sans relative overflow-hidden">
            <WebGLShader />

            <div className="max-w-5xl mx-auto relative z-10 space-y-10">
                <div className="space-y-3">
                    <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500 block">
                        PROJECT IMMORTAL
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
                        <span className="text-white">Our </span>
                        <span className="text-zinc-500">Team.</span>
                    </h1>
                    <p className="text-sm text-zinc-400 max-w-xl leading-relaxed">
                        The engineers and builders behind Project Immortal&apos;s flagship products and client systems.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {teamMembers.map((member) => (
                        <Link
                            key={member.name}
                            href={member.href}
                            className="group rounded-2xl border border-white/10 bg-[#08090e]/85 hover:border-indigo-400/40 backdrop-blur-md p-6 flex flex-col gap-5 transition-colors"
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className="relative w-16 h-16 rounded-full overflow-hidden border border-white/15 shrink-0 bg-zinc-900">
                                        <Image
                                            src={member.image}
                                            alt={member.name}
                                            fill
                                            sizes="64px"
                                            className="object-cover object-top"
                                            unoptimized={member.image.startsWith("http")}
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="text-lg font-bold text-white truncate group-hover:text-indigo-200 transition-colors">
                                            {member.name}
                                        </h2>
                                        <p className="text-xs text-indigo-300 font-medium">{member.role}</p>
                                        <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                                            @{member.github}
                                        </p>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-zinc-500 group-hover:text-indigo-300 shrink-0 transition-colors" />
                            </div>
                            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                                {member.bio}
                            </p>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

