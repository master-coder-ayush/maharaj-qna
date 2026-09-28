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
  title: "Blogs | Ekantik Vartalap Archive",
  description:
    "Explore articles about Ekantik Vartalap, Premanand Maharaj Ji, bhakti, naam jap, spiritual questions and related topics.",
};
export default function BlogsPage() {
  const blogs = getAllBlogs();
  return (
    <main className="min-h-screen bg-white px-4 py-4">
      <div className="mx-auto max-w-4xl space-y-7">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl border border-orange-100 bg-linear-to-b from-orange-50/60 via-stone-50 to-white p-6 shadow-sm md:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-orange-100 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-amber-100 blur-2xl" />
          <div className="relative z-10 text-center">
            <div className="mb-3 inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-900">
              श्री राधा रानी की कृपा
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Spiritual Blogs
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-gray-600">
              Explore articles about Ekantik Vartalap, bhakti, naam jap, and
              questions related to spiritual life.
            </p>
          </div>
        </section>
        {/* Blog List */}
        <section>
          <div className="mb-4 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
              Explore
            </span>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Latest Articles
            </h2>
          </div>
          {blogs.length === 0 ? (
            <div className="rounded-xl border border-orange-100 bg-white p-6 text-center shadow-sm">
              <p className="text-sm text-gray-600">No blogs available yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {blogs.map((blog) => (
                <article
                  key={blog.slug}
                  className="group rounded-xl border border-orange-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <h3 className="text-lg font-bold leading-snug text-gray-900">
                    <Link
                      href={`/blogs/${blog.slug}`}
                      className="transition hover:text-orange-600"
                    >
                      {blog.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {blog.description}
                  </p>
                  <Link
                    href={`/blogs/${blog.slug}`}
                    className="mt-3 inline-flex text-xs font-semibold text-orange-700 hover:text-orange-600"
                  >
                    Read article →
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
        {/* Closing */}
        <section className="py-3 text-center">
          <div className="inline-flex rounded-full bg-orange-100 px-3 py-1.5 text-xs font-medium text-orange-900">
            राधे राधे 🙏
          </div>
        </section>
      </div>
    </main>
  );
}
