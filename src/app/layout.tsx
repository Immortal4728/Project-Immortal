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

export const metadata: Metadata = {
  title: "Project Immortal",
  description: "Engineering Ideas Into Real Software.",
  verification: {
    google: "oWySz4N_EjiGkuDDDqcxlS0fEDQfrmK1Mpv2lViyUGA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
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
