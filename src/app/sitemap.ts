import type { MetadataRoute } from "next";

const SITE_URL = "https://project-immortal.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const publicRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/about", changeFrequency: "monthly", priority: 0.9 },
    { path: "/our-works", changeFrequency: "weekly", priority: 0.9 },
    { path: "/client-works", changeFrequency: "weekly", priority: 0.9 },
    { path: "/why-us", changeFrequency: "monthly", priority: 0.8 },
    { path: "/start-project", changeFrequency: "monthly", priority: 0.85 },
    { path: "/student/login", changeFrequency: "monthly", priority: 0.5 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  ];

  return publicRoutes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

