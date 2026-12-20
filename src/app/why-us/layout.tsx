import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Why Us",
    description:
        "Why students and teams choose Project Immortal — clean architecture, live delivery portal, full documentation, and direct GitHub ownership handover.",
};

export default function WhyUsLayout({ children }: { children: React.ReactNode }) {
    return children;
}

