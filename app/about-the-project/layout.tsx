import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How Ekantik Vartalap Archive Works",
  description:
    "Learn how Ekantik Vartalap Archive uses semantic search, embeddings, PostgreSQL, pg_vector, and a Python background worker to help find relevant moments from Premanand Maharaj Ji's original videos.",
  keywords: [
    "Ekantik Vartalap Archive",
    "How Ekantik Vartalap works",
    "Premanand Maharaj Ji",
    "Premanand Maharaj teachings",
    "Premanand Maharaj videos",
    "semantic search",
    "semantic search for spiritual questions",
    "AI embeddings",
    "bhasha-embed",
    "PostgreSQL pg_vector",
    "spiritual question search",
    "Ekantik Vartalap search",
  ],
  alternates: {
    canonical: "/about-the-project",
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
    type: "website",
    title: "How Ekantik Vartalap Archive Works",
    description:
      "Learn how Ekantik Vartalap Archive uses semantic search and embeddings to help find relevant moments from Premanand Maharaj Ji's original videos.",
    url: "/about-the-project",
    siteName: "Ekantik Vartalap",
    locale: "hi_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "How Ekantik Vartalap Archive Works",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "How Ekantik Vartalap Archive Works",
    description:
      "Learn how semantic search, embeddings, PostgreSQL and a Python worker power Ekantik Vartalap Archive.",
    images: ["/og-image.png"],
  },
};

export default function AboutTheProjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
