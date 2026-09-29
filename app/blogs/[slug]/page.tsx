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
          className="font-medium text-orange-600 underline decoration-orange-200 underline-offset-2 hover:text-orange-700"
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
            <li key={index} className="text-sm text-gray-600 leading-6">
              {renderText(item)}
            </li>
          );
        }
        if (item.step && item.title) {
          return (
            <li key={index} className="text-sm text-gray-600 leading-6">
              <span className="font-semibold text-gray-800">
                {item.step}. {item.title}
              </span>
              {item.description && <span> — {item.description}</span>}
            </li>
          );
        }
        if (item.title && item.description) {
          return (
            <li key={index} className="text-sm text-gray-600 leading-6">
              <span className="font-semibold text-gray-800">{item.title}</span>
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
    <main className="min-h-screen bg-white px-4 py-4">
      <div className="mx-auto max-w-4xl space-y-7">
        {/* JSON-LD */}
        {blog.jsonld && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(blog.jsonld) }}
          />
        )}
        {/* Hero */}
        <section className="relative overflow-hidden rounded-xl border border-orange-100 bg-linear-to-b from-orange-50/60 via-stone-50 to-white p-6 shadow-sm md:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-orange-100 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-amber-100 blur-2xl" />
          <div className="relative z-10">
            <div className="mb-3 inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-900">
              <span>एकांतिक वार्तालाप</span>
            </div>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-3xl">
              {blog.title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-gray-600">
              {blog.description}
            </p>
          </div>
        </section>
        {/* Table of Contents */}
        {blog.tableOfContents?.length > 0 && (
          <section className="rounded-xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                Contents
              </span>
              <h2 className="mt-1 text-lg font-bold text-gray-900">
                Table of Contents
              </h2>
            </div>
            <ol className="space-y-1.5">
              {blog.tableOfContents.map((item, index) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-sm leading-6 text-gray-600 transition hover:text-orange-600"
                  >
                    {index + 1}. {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        )}
        {/* Article */}
        <article className="rounded-xl border border-orange-100 bg-white p-5 shadow-sm md:p-6">
          <div className="space-y-5">
            {blog.content.map((block, index) => {
              if (block.type === "heading") {
                if (block.level === 1) {
                  return (
                    <h1
                      key={index}
                      id={block.id}
                      className="pt-4 text-2xl font-bold text-gray-900"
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
                      className="pt-4 text-lg font-bold text-gray-900"
                    >
                      {block.text}
                    </h3>
                  );
                }
                return (
                  <div key={index}>
                    {/* <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                      Ekantik Vartalap
                    </span> */}
                    <h2
                      id={block.id}
                      className="mt-1 text-xl font-bold text-gray-900"
                    >
                      {block.text}
                    </h2>
                  </div>
                );
              }
              if (block.type === "text") {
                return (
                  <p key={index} className="text-sm leading-7 text-gray-600">
                    {renderText(block.text || "")}
                  </p>
                );
              }
              if (block.type === "list" && block.items) {
                return (
                  <div key={index} className="rounded-lg bg-orange-50/60 p-4">
                    {block.category && (
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-orange-700">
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
            className="rounded-xl border border-orange-100 bg-white p-5 shadow-sm md:p-6"
          >
            <div className="mb-5 text-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                FAQ
              </span>
              <h2 className="mt-1 text-xl font-bold text-gray-900">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-3">
              {blog.faqs.map((faq, index) => (
                <details
                  key={index}
                  className="group rounded-lg border border-orange-100 bg-orange-50/30 p-4"
                >
                  <summary className="cursor-pointer list-none pr-5 text-sm font-semibold text-gray-900">
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}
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
