import type { Metadata } from "next";
import { Playfair_Display, Mrs_Saint_Delafield } from "next/font/google";
import BharathStage from "@/frontend/components/bharath-stage";

const editorialSerif = Playfair_Display({
    subsets: ["latin"],
    weight: "700",
});

const autographFont = Mrs_Saint_Delafield({
    subsets: ["latin"],
    weight: "400",
});

export const metadata: Metadata = {
    title: "Bharath Thommandru — AI & Automation Engineer",
    description:
        "Bharath Thommandru — Full-stack developer and founder of CVFolioX & ClipoTxt at Project Immortal.",
};

export default function BharathProfilePage() {
    return (
        <BharathStage
            editorialFontClass={editorialSerif.className}
            autographFontClass={autographFont.className}
        />
    );
}
