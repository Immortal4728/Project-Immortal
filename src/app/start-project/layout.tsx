import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Start a Project",
    description:
        "Submit your custom software, AI/ML, full-stack web, mobile, cloud, or IoT project request to Project Immortal.",
};

export default function StartProjectLayout({ children }: { children: React.ReactNode }) {
    return children;
}

