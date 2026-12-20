import type { MetadataRoute } from "next";

const SITE_URL = "https://project-immortal.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/about",
          "/our-works",
          "/client-works",
          "/why-us",
          "/start-project",
          "/student/login",
          "/privacy-policy",
          "/terms",
        ],
        disallow: [
          "/admin",
          "/admin-login",
          "/employee",
          "/student/dashboard",
          "/api",
          "/login",
          "/verify-email",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

