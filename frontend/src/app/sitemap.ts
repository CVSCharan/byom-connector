import type { MetadataRoute } from "next";

const BASE = "https://byom-connector.charan-cvs.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/docs",
    "/docs/getting-started",
    "/docs/providers",
    "/docs/troubleshooting",
    "/changelog",
    "/privacy",
    "/support",
  ];

  return routes.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date("2026-12-31"),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
