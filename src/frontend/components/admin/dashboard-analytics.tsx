"use client";

import React, { useMemo } from "react";
import { TrendingUp, PieChart as PieChartIcon, Activity } from "lucide-react";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    XAxis,
    YAxis,
    CartesianGrid,
    Area,
    AreaChart,
} from "recharts";

interface DashboardAnalyticsProps {
    domainData: Array<{ name: string; value: number }>;
    statusData: Array<{ name: string; value: number }>;
    timelineData: Array<{ date: string; submissions: number }>;
}

const DOMAIN_COLORS: Record<string, string> = {
    "AI / Machine Learning": "#8b5cf6",
    "Mobile Application": "#38bdf8",
    "Fullstack Web Application": "#10b981",
    Other: "#f59e0b",
};
const DOMAIN_FALLBACKS = ["#6366f1", "#ec4899", "#06b6d4", "#f97316", "#84cc16"];

const STATUS_COLORS: Record<string, string> = {
    Pending: "#f59e0b",
    Approved: "#10b981",
    Rejected: "#f43f5e",
};

const DomainTooltip = ({
    active,
    payload,
}: {
    active?: boolean;
    payload?: Array<{ name?: string; value?: number; payload?: { fill?: string } }>;
}) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-[#090b12]/95 border border-white/15 rounded-xl px-4 py-3 shadow-2xl shadow-black/70 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0]?.payload?.fill }} />
                <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">{payload[0]?.name}</p>
            </div>
            <p className="text-base font-bold text-white tracking-tight">
                {payload[0]?.value} {payload[0]?.value === 1 ? "project" : "projects"}
            </p>
        </div>
    );
};

const StatusTooltip = ({
    active,
    payload,
}: {
    active?: boolean;
    payload?: Array<{ name?: string; value?: number; payload?: { fill?: string } }>;
}) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-[#090b12]/95 border border-white/15 rounded-xl px-4 py-3 shadow-2xl shadow-black/70 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0]?.payload?.fill }} />
                <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">{payload[0]?.name}</p>
            </div>
            <p className="text-base font-bold text-white tracking-tight">
                {payload[0]?.value} {payload[0]?.value === 1 ? "submission" : "submissions"}
            </p>
        </div>
    );
};

const ActivityTooltip = ({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: Array<{ value?: number }>;
    label?: string;
}) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-[#090b12]/95 border border-white/15 rounded-xl px-4 py-3 shadow-2xl shadow-black/70 backdrop-blur-xl">
            <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-base font-bold text-white tracking-tight">
                {payload[0]?.value} {payload[0]?.value === 1 ? "submission" : "submissions"}
            </p>
        </div>
    );
};

const ChartLegend = ({ items }: { items: Array<{ name: string; value: number; color: string }> }) => (
    <div className="flex flex-row flex-wrap gap-x-4 gap-y-2 md:flex-col md:gap-2.5 md:min-w-[140px] md:max-w-[180px] md:pl-2">
        {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2 md:gap-2.5 group cursor-default">
                <div
                    className="w-2.5 h-2.5 rounded-[3px] flex-shrink-0 transition-transform group-hover:scale-125"
                    style={{ backgroundColor: item.color }}
                />
                <div className="flex items-center gap-1 md:justify-between md:flex-1 min-w-0">
                    <span className="text-[11px] text-zinc-400 font-medium truncate group-hover:text-zinc-200 transition-colors">
                        {item.name}
                    </span>
                    <span className="text-[11px] text-zinc-500 font-mono font-semibold tabular-nums ml-1 md:ml-2">
                        {item.value}
                    </span>
                </div>
            </div>
        ))}
    </div>
);

const ChartCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <div
        className={`group relative overflow-hidden bg-[#090b12]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 hover:border-white/[0.15] ${className}`}
    >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-60" />
        <div className="relative z-10">{children}</div>
    </div>
);

export function DashboardAnalytics({
    domainData: rawDomainData,
    statusData: rawStatusData,
    timelineData,
}: DashboardAnalyticsProps) {
    const domainData = useMemo(() => {
        return rawDomainData.map((d, i) => ({
            ...d,
            fill: DOMAIN_COLORS[d.name] || DOMAIN_FALLBACKS[i % DOMAIN_FALLBACKS.length],
        }));
    }, [rawDomainData]);

    const statusData = useMemo(() => {
        return rawStatusData.map((d) => ({
            ...d,
            fill: STATUS_COLORS[d.name] || "#6b7280",
        }));
    }, [rawStatusData]);

    if (!rawDomainData.length && !rawStatusData.length && !timelineData.length) return null;

    return (
        <div className="space-y-5">
            {/* Two-column Pie Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <ChartCard>
                    <div className="flex items-center gap-3 mb-5">
                        <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20">
                            <PieChartIcon className="w-4 h-4 text-violet-400" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-white tracking-tight">Domain Distribution</h3>
                            <p className="text-[11px] text-zinc-500">Submissions by project domain</p>
                        </div>
                    </div>
                    <div className="flex items-center w-full">
                        {domainData.length > 0 ? (
                            <div className="flex flex-col md:flex-row items-center w-full gap-3">
                                <div className="flex-1 w-full">
                                    <ResponsiveContainer width="100%" height={225}>
                                        <PieChart>
                                            <Pie
                                                data={domainData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={52}
                                                outerRadius={82}
                                                paddingAngle={3}
                                                dataKey="value"
                                                stroke="none"
                                                cornerRadius={4}
                                            >
                                                {domainData.map((entry, index) => (
                                                    <Cell key={`domain-${index}`} fill={entry.fill} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<DomainTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <ChartLegend items={domainData.map((d) => ({ name: d.name, value: d.value, color: d.fill }))} />
                            </div>
                        ) : (
                            <div className="w-full h-[225px] flex items-center justify-center">
                                <p className="text-zinc-600 text-sm">No domain data yet</p>
                            </div>
                        )}
                    </div>
                </ChartCard>

                <ChartCard>
                    <div className="flex items-center gap-3 mb-5">
                        <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                            <Activity className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-white tracking-tight">Status Distribution</h3>
                            <p className="text-[11px] text-zinc-500">Pending, approved, and rejected</p>
                        </div>
                    </div>
                    <div className="flex items-center w-full">
                        {statusData.length > 0 ? (
                            <div className="flex flex-col md:flex-row items-center w-full gap-3">
                                <div className="flex-1 w-full">
                                    <ResponsiveContainer width="100%" height={225}>
                                        <PieChart>
                                            <Pie
                                                data={statusData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={52}
                                                outerRadius={82}
                                                paddingAngle={3}
                                                dataKey="value"
                                                stroke="none"
                                                cornerRadius={4}
                                            >
                                                {statusData.map((entry, index) => (
                                                    <Cell key={`status-${index}`} fill={entry.fill} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<StatusTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <ChartLegend items={statusData.map((d) => ({ name: d.name, value: d.value, color: d.fill }))} />
                            </div>
                        ) : (
                            <div className="w-full h-[225px] flex items-center justify-center">
                                <p className="text-zinc-600 text-sm">No status data yet</p>
                            </div>
                        )}
                    </div>
                </ChartCard>
            </div>

            {/* Daily Submission Activity */}
            <ChartCard>
                <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                            <TrendingUp className="w-4 h-4 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-white tracking-tight">Daily Submission Activity</h3>
                            <p className="text-[11px] text-zinc-500">Submissions received per day</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.08]">
                        <div className="w-2 h-0.5 rounded-full bg-indigo-400" />
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Submissions</span>
                    </div>
                </div>
                {timelineData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={240}>
                        <AreaChart data={timelineData} margin={{ top: 5, right: 15, left: -20, bottom: 5 }}>
                            <defs>
                                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.22} />
                                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                            <XAxis
                                dataKey="date"
                                stroke="none"
                                tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="none"
                                tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                            />
                            <Tooltip
                                content={<ActivityTooltip />}
                                cursor={{ stroke: "rgba(99,102,241,0.25)", strokeWidth: 1, strokeDasharray: "4 4" }}
                            />
                            <Area
                                type="monotone"
                                dataKey="submissions"
                                name="Submissions"
                                stroke="#818cf8"
                                strokeWidth={2.5}
                                fill="url(#areaGradient)"
                                dot={{ r: 3.5, fill: "#818cf8", strokeWidth: 0 }}
                                activeDot={{ r: 6, fill: "#a5b4fc", strokeWidth: 2, stroke: "#312e81" }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="w-full h-[240px] flex items-center justify-center">
                        <p className="text-zinc-600 text-sm">No activity data yet</p>
                    </div>
                )}
            </ChartCard>
        </div>
    );
}
