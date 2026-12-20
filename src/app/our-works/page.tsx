import type { Metadata } from "next";
import { WorksShowcase, ourWorks } from "@/frontend/components/works-showcase";

export const metadata: Metadata = {
    title: "Our Works",
    description:
        "Flagship software products built by Project Immortal — JNTUK Student Library and Hush Chatrooms.",
};

export default function OurWorksPage() {
    return (
        <WorksShowcase
            headingTop="Our"
            headingAccent="Works."
            subtitle="Flagship web applications and real-time platforms engineered and maintained by Project Immortal."
            eyebrow="OUR FLAGSHIP WORKS"
            projects={ourWorks}
        />
    );
}

