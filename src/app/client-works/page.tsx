import type { Metadata } from "next";
import { WorksShowcase, clientWorks } from "@/frontend/components/works-showcase";

export const metadata: Metadata = {
    title: "Client Works",
    description:
        "Client projects and notable creations engineered across full-stack, distributed systems, web utilities, and portfolios.",
};

export default function ClientWorksPage() {
    return (
        <WorksShowcase
            headingTop="Client"
            headingAccent="Works."
            subtitle="Production systems, client platforms, developer utilities, and notable web creations delivered with modern stacks."
            eyebrow="CLIENT & NOTABLE CREATIONS"
            projects={clientWorks}
        />
    );
}

