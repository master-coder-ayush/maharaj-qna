import { notFound } from "next/navigation";
import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import Link from "next/link";

interface BlogContent {
  type: "heading" | "text" | "list";
  level?: number;
  id?: string;
  text?: string;
  category?: string;
  items?: any[];
}

interface FAQ {
  question: string;
  answer: string;
}

interface Blog {
  slug: string;
  title: string;
  description: string;
  keywords?: string[];
  jsonld?: Record<string, any>;
  tableOfContents: { id: string; title: string }[];
  content: BlogContent[];
  faqs?: FAQ[];
}

const blogsDirectory = path.join(process.cwd(), "data/blogs");

function getBlog(slug: string): Blog | null {
  const filePath = path.join(blogsDirectory, `${slug}.json`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function getAllBlogSlugs() {
  if (!fs.existsSync(blogsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(blogsDirectory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => file.replace(".json", ""));
}

export function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = getBlog(slug);

  if (!blog) {
    return {};
  }

  const canonicalUrl = `/blogs/${blog.slug}`;

  return {
    title: blog.title,
    description: blog.description,
    keywords: blog.keywords,

    alternates: {
      canonical: canonicalUrl,
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      type: "article",
      title: blog.title,
      description: blog.description,
      url: canonicalUrl,
      siteName: "Ekantik Vartalap",
      locale: "hi_IN",

      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: blog.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.description,
      images: ["/og-image.png"],
    },
  };
}

function renderText(text: string) {
  const parts = text.split(/(%%%.*?;.*?%%%)/g);

  return parts.map((part, index) => {
    const match = part.match(/^%%%(.+?);\s*(.+?)%%%$/);

    if (match) {
      const [, linkText, url] = match;

      return (
        <Link
          key={index}
          href={url}
          className="font-medium text-orange-600 underline decoration-orange-200 underline-offset-2 hover:text-orange-700 break-words"
        >
          {linkText}
        </Link>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

function renderList(items: any[]) {
  return (
    <ul className="space-y-2 pl-5 list-disc">
      {items.map((item, index) => {
        if (typeof item === "string") {
          return (
            <li
              key={index}
              className="text-sm sm:text-[15px] text-gray-600 leading-7"
            >
              {renderText(item)}
            </li>
          );
        }

        if (item.step && item.title) {
          return (
            <li
              key={index}
              className="text-sm sm:text-[15px] text-gray-600 leading-7"
            >
              <span className="font-semibold text-gray-800">
                {item.step}. {item.title}
              </span>

              {item.description && <span> — {item.description}</span>}
            </li>
          );
        }

        if (item.title && item.description) {
          return (
            <li
              key={index}
              className="text-sm sm:text-[15px] text-gray-600 leading-7"
            >
              <span className="font-semibold text-gray-800">
                {item.title}
              </span>

              <span> — {item.description}</span>
            </li>
          );
        }

        return null;
      })}
    </ul>
  );
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = getBlog(slug);

  if (!blog) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white px-3 sm:px-4 py-3 sm:py-4">
      <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
        {/* JSON-LD */}
        {blog.jsonld && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(blog.jsonld),
            }}
          />
        )}

        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl border border-orange-100 bg-linear-to-b from-orange-50/60 via-stone-50 to-white p-4 sm:p-6 lg:p-7 shadow-sm">
          <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-orange-100 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 sm:h-40 sm:w-40 rounded-full bg-amber-100 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-3 inline-flex items-center rounded-full bg-orange-100 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-900">
              एकांतिक वार्तालाप
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-tight tracking-tight text-gray-900 break-words">
              {blog.title}
            </h1>

            <p className="mt-3 text-sm sm:text-[15px] leading-7 text-gray-600">
              {blog.description}
            </p>
          </div>
        </section>

        {/* Table of Contents */}
        {blog.tableOfContents?.length > 0 && (
          <section className="rounded-xl border border-orange-100 bg-white p-4 sm:p-5 lg:p-6 shadow-sm">
            <div className="mb-3 sm:mb-4">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-600">
                Contents
              </span>

              <h2 className="mt-1 text-xl sm:text-[22px] font-bold text-gray-900">
                Table of Contents
              </h2>
            </div>

            <ol className="space-y-2">
              {blog.tableOfContents.map((item, index) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="inline-flex min-h-8 items-center text-sm sm:text-[15px] leading-6 text-gray-600 transition hover:text-orange-600"
                  >
                    {index + 1}. {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Article */}
        <article className="rounded-xl border border-orange-100 bg-white p-4 sm:p-5 lg:p-6 shadow-sm overflow-hidden">
          <div className="space-y-5 sm:space-y-6">
            {blog.content.map((block, index) => {
              if (block.type === "heading") {
                if (block.level === 1) {
                  return (
                    <h1
                      key={index}
                      id={block.id}
                      className="pt-3 sm:pt-4 text-2xl sm:text-[26px] font-bold text-gray-900 leading-tight scroll-mt-20 break-words"
                    >
                      {block.text}
                    </h1>
                  );
                }

                if (block.level === 3) {
                  return (
                    <h3
                      key={index}
                      id={block.id}
                      className="pt-3 sm:pt-4 text-lg sm:text-xl font-bold text-gray-900 leading-snug scroll-mt-20 break-words"
                    >
                      {block.text}
                    </h3>
                  );
                }

                return (
                  <div key={index}>
                    <h2
                      id={block.id}
                      className="mt-1 text-xl sm:text-[22px] font-bold text-gray-900 leading-snug scroll-mt-20 break-words"
                    >
                      {block.text}
                    </h2>
                  </div>
                );
              }

              if (block.type === "text") {
                return (
                  <p
                    key={index}
                    className="text-sm sm:text-[15px] leading-7 text-gray-600 break-words"
                  >
                    {renderText(block.text || "")}
                  </p>
                );
              }

              if (block.type === "list" && block.items) {
                return (
                  <div
                    key={index}
                    className="rounded-lg bg-orange-50/60 p-3 sm:p-4 overflow-hidden"
                  >
                    {block.category && (
                      <p className="mb-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-700">
                        {block.category}
                      </p>
                    )}

                    {renderList(block.items)}
                  </div>
                );
              }

              return null;
            })}
          </div>
        </article>

        {/* FAQ */}
        {blog.faqs && blog.faqs.length > 0 && (
          <section
            id="faq"
            className="rounded-xl border border-orange-100 bg-white p-4 sm:p-5 lg:p-6 shadow-sm"
          >
            <div className="mb-4 sm:mb-5 text-center">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-600">
                FAQ
              </span>

              <h2 className="mt-1 text-xl sm:text-[22px] font-bold text-gray-900">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {blog.faqs.map((faq, index) => (
                <details
                  key={index}
                  className="group rounded-lg border border-orange-100 bg-orange-50/30 p-3 sm:p-4"
                >
                  <summary className="cursor-pointer list-none pr-5 text-sm sm:text-[15px] font-semibold text-gray-900 leading-relaxed">
                    {faq.question}
                  </summary>

                  <p className="mt-2 text-sm sm:text-[15px] leading-7 text-gray-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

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