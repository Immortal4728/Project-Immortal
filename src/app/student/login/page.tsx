"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProSignInAnimation } from "@/frontend/components/ui/pro-sign-in-animation";

function decodeBase64Url(input: string): string {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLength);
    return atob(padded);
}

export default function StudentLoginPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [initialEmail, setInitialEmail] = useState("");
    const [initialPassword, setInitialPassword] = useState("");
    const [prefillNotice, setPrefillNotice] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;

        let nextEmail = "";
        let nextPassword = "";

        const hash = window.location.hash || "";
        if (hash.startsWith("#prefill=")) {
            try {
                const encoded = hash.slice("#prefill=".length);
                const parsed = JSON.parse(decodeBase64Url(encoded));
                if (typeof parsed?.e === "string") nextEmail = parsed.e;
                if (typeof parsed?.p === "string") nextPassword = parsed.p;
            } catch {
                // Ignore malformed prefill fragment
            }
        }

        if (!nextEmail) {
            const params = new URLSearchParams(window.location.search);
            const emailParam = params.get("email");
            if (emailParam) nextEmail = emailParam;
        }

        if (nextEmail || nextPassword) {
            if (nextEmail) setInitialEmail(nextEmail);
            if (nextPassword) {
                setInitialPassword(nextPassword);
                setPrefillNotice(true);
            }
            // Strip sensitive prefill parameters from the address bar immediately
            window.history.replaceState(null, "", window.location.pathname);
        }
    }, []);

    const handleSignIn = async (rawEmail: string, rawPassword: string) => {
        if (isSubmitting) return;

        const email = rawEmail.trim().toLowerCase();
        const password = rawPassword.trim();

        if (!email || !password) {
            setError("Please fill in both Email and Password fields.");
            return;
        }

        setError("");
        setIsSubmitting(true);

        try {
            const res = await fetch("/api/student/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (data && data.success) {
                fetch("/api/student/session", { credentials: "include" }).catch(() => {});
                router.push("/student/dashboard");
            } else {
                setError(data?.error || "Invalid credentials. Please check your email and password.");
            }
        } catch (err) {
            console.error("Login error:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <ProSignInAnimation
            onSignIn={handleSignIn}
            isSubmitting={isSubmitting}
            error={error}
            initialEmail={initialEmail}
            initialPassword={initialPassword}
            prefillNotice={prefillNotice}
        />
    );
}
