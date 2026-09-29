import Link from "next/link";
import fs from "fs";
import path from "path";
import type { Metadata } from "next";

interface Blog {
  slug: string;
  title: string;
  description: string;
}

const blogsDirectory = path.join(process.cwd(), "data/blogs");

function getAllBlogs(): Blog[] {
  if (!fs.existsSync(blogsDirectory)) {
    return [];
  }

  const files = fs
    .readdirSync(blogsDirectory)
    .filter((file) => file.endsWith(".json"));

  return files
    .map((file) => {
      const filePath = path.join(blogsDirectory, file);

      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export const metadata: Metadata = {
  title: "Spiritual Blogs & Articles",

  description:
    "Explore articles about Ekantik Vartalap, Premanand Maharaj Ji's teachings, bhakti, naam jap, spirituality, and questions about everyday life.",

  keywords: [
    "Ekantik Vartalap blogs",
    "Premanand Maharaj Ji",
    "Premanand Maharaj teachings",
    "Ekantik Vartalap",
    "spiritual blogs",
    "spiritual articles",
    "bhakti",
    "naam jap",
    "Radha naam jap",
    "spiritual questions",
    "Premanand Maharaj questions",
    "प्रेमानंद महाराज",
    "एकांतिक वार्तालाप",
    "भक्ति",
    "नाम जाप",
  ],

  alternates: {
    canonical: "/blogs",
  },

  openGraph: {
    type: "website",
    title: "Spiritual Blogs & Articles | Ekantik Vartalap",
    description:
      "Explore articles about Ekantik Vartalap, Premanand Maharaj Ji's teachings, bhakti, naam jap, spirituality, and everyday spiritual questions.",
    url: "/blogs",
    siteName: "Ekantik Vartalap",
    locale: "hi_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ekantik Vartalap Spiritual Blogs",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Spiritual Blogs & Articles | Ekantik Vartalap",
    description:
      "Explore spiritual articles about Ekantik Vartalap, Premanand Maharaj Ji, bhakti and naam jap.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function BlogsPage() {
  const blogs = getAllBlogs();

  return (
    <main className="min-h-screen bg-white px-3 sm:px-4 py-3 sm:py-4">
      <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl border border-orange-100 bg-linear-to-b from-orange-50/60 via-stone-50 to-white p-4 sm:p-6 lg:p-7 shadow-sm">
          <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-orange-100 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 sm:h-40 sm:w-40 rounded-full bg-amber-100 blur-2xl" />

          <div className="relative z-10 text-center">
            <div className="mb-3 inline-flex items-center rounded-full bg-orange-100 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-900">
              श्री राधा रानी की कृपा
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 leading-tight">
              Spiritual Blogs
            </h1>

            <p className="mx-auto mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-gray-600">
              Explore articles about Ekantik Vartalap, bhakti, naam jap, and
              questions related to spiritual life.
            </p>
          </div>
        </section>

        {/* Blog List */}
        <section>
          <div className="mb-4 sm:mb-5 text-center">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-600">
              Explore
            </span>

            <h2 className="mt-1 text-lg sm:text-xl font-bold text-gray-900">
              Latest Articles
            </h2>
          </div>

          {blogs.length === 0 ? (
            <div className="rounded-xl border border-orange-100 bg-white p-4 sm:p-6 text-center shadow-sm">
              <p className="text-xs sm:text-sm text-gray-600">
                No blogs available yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {blogs.map((blog) => (
                <article
                  key={blog.slug}
                  className="group rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <h3 className="text-base sm:text-lg font-bold leading-snug text-gray-900">
                    <Link
                      href={`/blogs/${blog.slug}`}
                      className="transition hover:text-orange-600"
                    >
                      {blog.title}
                    </Link>
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-gray-600">
                    {blog.description}
                  </p>

                  <Link
                    href={`/blogs/${blog.slug}`}
                    className="mt-3 inline-flex min-h-9 items-center text-xs sm:text-sm font-semibold text-orange-700 hover:text-orange-600"
                  >
                    Read article →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Closing */}
        <section className="py-2 sm:py-3 text-center">
          <div className="inline-flex rounded-full bg-orange-100 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-900">
            राधे राधे 🙏
          </div>
        </section>
      </div>
    </main>
  );
}
