"use client";

import React, { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";

interface PortalMenuProps {
    isOpen: boolean;
    onClose: () => void;
    anchorEl: HTMLElement | null;
    align?: "left" | "right";
    widthClass?: string;
    estimatedHeight?: number;
    children: React.ReactNode;
}

export function PortalMenu({
    isOpen,
    onClose,
    anchorEl,
    align = "right",
    widthClass = "w-44",
    estimatedHeight = 160,
    children,
}: PortalMenuProps) {
    const [coords, setCoords] = useState<{
        top?: number;
        bottom?: number;
        left?: number;
        right?: number;
    } | null>(null);

    const updatePosition = useCallback(() => {
        if (!anchorEl) return;
        const rect = anchorEl.getBoundingClientRect();
        const gap = 6;
        const openUpwards =
            rect.bottom + estimatedHeight + gap > window.innerHeight &&
            rect.top > estimatedHeight + gap;

        const next: { top?: number; bottom?: number; left?: number; right?: number } = {};
        if (openUpwards) {
            next.bottom = window.innerHeight - rect.top + gap;
        } else {
            next.top = rect.bottom + gap;
        }

        if (align === "right") {
            next.right = Math.max(8, window.innerWidth - rect.right);
        } else {
            next.left = Math.max(8, Math.min(rect.left, window.innerWidth - 200));
        }
        setCoords(next);
    }, [anchorEl, align, estimatedHeight]);

    useEffect(() => {
        if (!isOpen) return;
        updatePosition();

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        const handleScrollOrResize = () => updatePosition();

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("scroll", handleScrollOrResize, true);
        window.addEventListener("resize", handleScrollOrResize);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("scroll", handleScrollOrResize, true);
            window.removeEventListener("resize", handleScrollOrResize);
        };
    }, [isOpen, onClose, updatePosition]);

    if (!isOpen || typeof document === "undefined" || !coords) return null;

    return createPortal(
        <>
            <div
                className="fixed inset-0 z-[9990]"
                onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                }}
            />
            <div
                style={{
                    position: "fixed",
                    top: coords.top,
                    bottom: coords.bottom,
                    left: coords.left,
                    right: coords.right,
                }}
                onClick={(e) => e.stopPropagation()}
                className={`z-[9995] ${widthClass} bg-[#0b0e17]/95 backdrop-blur-2xl border border-white/15 rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.1)] overflow-hidden py-1`}
            >
                {children}
            </div>
        </>,
        document.body
    );
}

