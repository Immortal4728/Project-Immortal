import React from "react";
import { Playfair_Display, Mrs_Saint_Delafield } from "next/font/google";
import AboutStage from "@/frontend/components/about-stage";

const editorialSerif = Playfair_Display({
    subsets: ["latin"],
    weight: "700",
});

const autographFont = Mrs_Saint_Delafield({
    subsets: ["latin"],
    weight: "400",
});

export default function AboutPage() {
    return (
        <AboutStage
            editorialFontClass={editorialSerif.className}
            autographFontClass={autographFont.className}
        />
    );
}
