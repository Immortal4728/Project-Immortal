import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Projects",
    description:
        "Explore notable full-stack, AI/ML, Cloud, and IoT software systems engineered by Project Immortal and Karumanchi Rishi Chowdary.",
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
    return children;
}

