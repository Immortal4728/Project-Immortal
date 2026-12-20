import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import LoadingScreen from "@/frontend/components/LoadingScreen";
import ClientLayout from "@/frontend/components/ClientLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://project-immortal.vercel.app";
const FOUNDER_NAME = "Karumanchi Rishi Chowdary";
const FOUNDER_PORTFOLIO = "https://rishi-chowdary.vercel.app";
const FOUNDER_GITHUB = "https://github.com/Immortal4728";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Project Immortal — Founded by Karumanchi Rishi Chowdary",
    template: "%s | Project Immortal",
  },
  description:
    "Project Immortal is a software engineering studio founded and led by Karumanchi Rishi Chowdary, specializing in custom full-stack web applications, AI/ML systems, cloud platforms, IoT solutions, and complete academic software delivery.",
  keywords: [
    "Project Immortal",
    "Karumanchi Rishi Chowdary",
    "Rishi Chowdary",
    "Project Immortal founder",
    "Project Immortal developer",
    "Immortal4728",
    "software engineering studio",
    "custom web applications",
    "AI ML projects",
    "final year projects",
    "full stack development",
  ],
  authors: [{ name: FOUNDER_NAME, url: FOUNDER_PORTFOLIO }],
  creator: FOUNDER_NAME,
  publisher: "Project Immortal",
  icons: {
    icon: "/company-logo.png",
    shortcut: "/company-logo.png",
    apple: "/company-logo.png",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Project Immortal",
    title: "Project Immortal — Engineering Ideas Into Real Software",
    description:
      "Founded and led by Karumanchi Rishi Chowdary (Founder & Lead Developer). Custom full-stack, AI/ML, Cloud, and IoT software engineering studio.",
    images: [
      {
        url: "/company-logo.png",
        width: 512,
        height: 512,
        alt: "Project Immortal Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Project Immortal — Engineering Ideas Into Real Software",
    description:
      "Founded and led by Karumanchi Rishi Chowdary (Founder & Lead Developer).",
    images: ["/company-logo.png"],
  },
  verification: {
    google: "oWySz4N_EjiGkuDDDqcxlS0fEDQfrmK1Mpv2lViyUGA",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#founder`,
      name: FOUNDER_NAME,
      alternateName: ["Rishi Chowdary", "Immortal4728"],
      jobTitle: "Founder & Lead Developer",
      description:
        "Karumanchi Rishi Chowdary is the Founder and Lead Developer of Project Immortal, a software engineering studio building custom full-stack web applications, AI/ML systems, cloud platforms, and IoT solutions.",
      url: FOUNDER_PORTFOLIO,
      sameAs: [FOUNDER_GITHUB, FOUNDER_PORTFOLIO],
      worksFor: { "@id": `${SITE_URL}/#organization` },
      knowsAbout: [
        "Full-Stack Web Development",
        "Next.js",
        "React",
        "TypeScript",
        "AI / Machine Learning",
        "Cloud Engineering",
        "IoT Systems",
        "Software Architecture",
      ],
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Project Immortal",
      url: SITE_URL,
      logo: `${SITE_URL}/company-logo.png`,
      description:
        "Project Immortal is a software engineering studio founded and led by Karumanchi Rishi Chowdary. Engineering ideas into real software across full-stack web apps, AI/ML, Cloud, and IoT with end-to-end documentation and GitHub repository handover.",
      founder: { "@id": `${SITE_URL}/#founder` },
      employee: [{ "@id": `${SITE_URL}/#founder` }],
      sameAs: [FOUNDER_GITHUB],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Project Immortal",
      publisher: { "@id": `${SITE_URL}/#organization` },
      author: { "@id": `${SITE_URL}/#founder` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LoadingScreen>
          <ClientLayout>
            {children}
          </ClientLayout>
        </LoadingScreen>
      </body>
    </html>
  );
}
