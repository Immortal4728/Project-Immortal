"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  LineChart,
  Home,
  UserCircle,
  X,
  ArrowUpRight,
} from "lucide-react";
import { SignOutButton } from "@/frontend/components/ui/sign-out-button";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { name: "Admin Hub", href: "/admin/profile", icon: Home },
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    {
      name: "Project Submissions",
      href: "/admin/submissions",
      icon: FolderKanban,
    },
    { name: "Employee Management", href: "/admin/users", icon: Users },
    { name: "Client Management", href: "/admin/customers", icon: UserCircle },
    { name: "Public Studio", href: "/admin/analytics", icon: LineChart },
  ];

  const sidebarContent = (
    <div className="relative flex flex-col h-full bg-[#070910]/90 backdrop-blur-2xl overflow-hidden">
      {/* Subtle Top Specular Edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />

      {/* Brand Header */}
      <div className="p-5 border-b border-white/[0.06]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-black/70 border border-white/15 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.14)] overflow-hidden shrink-0">
              <Image
                src="/company-logo.png"
                alt="Project Immortal"
                width={26}
                height={26}
                className="object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-white font-[family-name:var(--font-heading)] truncate">
                Project Immortal
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
                <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-[0.16em]">
                  Admin Console
                </p>
              </div>
            </div>
          </div>
          {/* Close button — mobile only */}
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="px-4 pt-5 pb-2">
        <span className="px-2.5 text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-600">
          Navigation
        </span>
      </div>
      <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === "/admin/submissions" &&
              pathname.startsWith("/admin/submissions/"));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-white/[0.08] text-white border border-white/[0.1] shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                  : "text-zinc-400 border border-transparent hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
              )}
              <Icon
                className={`w-4 h-4 transition-all duration-200 shrink-0 ${
                  isActive
                    ? "text-emerald-400"
                    : "text-zinc-500 group-hover:text-zinc-200"
                }`}
              />
              <span className="text-[13px] font-medium tracking-wide truncate">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Footer Actions */}
      <div className="p-3.5 border-t border-white/[0.06] space-y-2 mt-auto">
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] transition-colors"
        >
          <span>Live Website</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-white/[0.07] flex-col h-full z-20 hidden md:flex font-[family-name:var(--font-body)]">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      <div
        className={`md:hidden fixed inset-0 z-[60] transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        />
        <aside
          className={`absolute top-0 left-0 h-full w-72 border-r border-white/[0.08] flex flex-col font-[family-name:var(--font-body)] transform transition-transform duration-300 ease-out ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
