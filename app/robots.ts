import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Non-standard lines like 'llms' are safely injected via 'other'
      other: {
        llms: "https://www.ekantikvartalap.in/llms.txt",
      },
    },
    sitemap: "https://www.ekantikvartalap.in/sitemap.xml",
  };
}
