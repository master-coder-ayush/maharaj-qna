import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Non-standard lines like 'llms' are safely injected via 'other'
      other: {
        "llms": "https://your-domain.com/llms.txt",
      }
    },
    sitemap: "https://YOUR-DOMAIN.com/sitemap.xml",
  };
}