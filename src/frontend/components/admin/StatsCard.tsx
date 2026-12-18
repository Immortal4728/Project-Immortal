import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    colorClass?: string;
    iconColorClass?: string;
}

export function StatsCard({
    title,
    value,
    icon: Icon,
    colorClass = "text-white",
    iconColorClass = "text-zinc-400",
}: StatsCardProps) {
    const accent = iconColorClass.includes("amber")
        ? {
              glow: "from-amber-400/[0.10] via-transparent to-transparent",
              rim: "via-amber-400/45",
              hover: "hover:border-amber-400/30",
              iconBox: "bg-amber-400/10 border-amber-400/20",
          }
        : iconColorClass.includes("emerald")
        ? {
              glow: "from-emerald-400/[0.10] via-transparent to-transparent",
              rim: "via-emerald-400/45",
              hover: "hover:border-emerald-400/30",
              iconBox: "bg-emerald-400/10 border-emerald-400/20",
          }
        : iconColorClass.includes("rose")
        ? {
              glow: "from-rose-400/[0.10] via-transparent to-transparent",
              rim: "via-rose-400/45",
              hover: "hover:border-rose-400/30",
              iconBox: "bg-rose-400/10 border-rose-400/20",
          }
        : iconColorClass.includes("indigo")
        ? {
              glow: "from-indigo-400/[0.10] via-transparent to-transparent",
              rim: "via-indigo-400/45",
              hover: "hover:border-indigo-400/30",
              iconBox: "bg-indigo-400/10 border-indigo-400/20",
          }
        : {
              glow: "from-white/[0.06] via-transparent to-transparent",
              rim: "via-white/30",
              hover: "hover:border-white/20",
              iconBox: "bg-white/[0.05] border-white/10",
          };

    return (
        <div
            className={`group relative rounded-2xl bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08] p-5 sm:p-6 transition-all duration-300 ${accent.hover} shadow-[0_18px_45px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] hover:-translate-y-0.5 overflow-hidden font-[family-name:var(--font-body)]`}
        >
            {/* Specular Top Rim */}
            <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${accent.rim} to-transparent opacity-70 group-hover:opacity-100 transition-opacity`}
            />
            {/* Ambient Glow */}
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent.glow}`} />

            <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-semibold text-zinc-400 tracking-[0.18em] uppercase">
                        {title}
                    </span>
                    <div
                        className={`p-2 rounded-xl border ${accent.iconBox} ${iconColorClass} transition-transform duration-300 group-hover:scale-110`}
                    >
                        <Icon className="w-4 h-4" />
                    </div>
                </div>
                <p className={`text-3xl sm:text-4xl font-bold tracking-tight tabular-nums ${colorClass} font-[family-name:var(--font-heading)]`}>
                    {value}
                </p>
            </div>
        </div>
    );
}
