import type { MetadataRoute } from "next";
import fs from "fs";
import path from "path";

interface Blog {
  slug: string;
  title: string;
  updatedAt?: string;
}

function getBlogs(): Blog[] {
  const blogsDirectory = path.join(process.cwd(), "data", "blogs");

  if (!fs.existsSync(blogsDirectory)) {
    return [];
  }

  const files = fs
    .readdirSync(blogsDirectory)
    .filter((file) => file.endsWith(".json"));

  return files
    .map((file) => {
      const filePath = path.join(blogsDirectory, file);

      try {
        return JSON.parse(fs.readFileSync(filePath, "utf-8")) as Blog;
      } catch {
        return null;
      }
    })
    .filter((blog): blog is Blog => blog !== null && !!blog.slug);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://YOUR-DOMAIN.com";

  const blogs = getBlogs();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about-maharaj-ji`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/about-the-project`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/radha-naam-counter`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${baseUrl}/blogs/${blog.slug}`,
    lastModified: blog.updatedAt
      ? new Date(blog.updatedAt)
      : new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...blogPages];
}