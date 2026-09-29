import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Ekantik Vartalap Archive with your questions, feedback, suggestions, or technical issues related to the website and its search service.",
  keywords: [
    "Ekantik Vartalap contact",
    "Ekantik Vartalap Archive contact",
    "Premanand Maharaj Ji",
    "Premanand Maharaj website",
    "Ekantik Vartalap feedback",
    "Ekantik Vartalap suggestions",
    "spiritual website contact",
  ],
  alternates: {
    canonical: "/contact",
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
    title: "Contact Us | Ekantik Vartalap",
    description:
      "Get in touch with Ekantik Vartalap Archive for questions, feedback, suggestions, or technical issues.",
    url: "/contact",
    siteName: "Ekantik Vartalap",
    locale: "hi_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Contact Ekantik Vartalap",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us | Ekantik Vartalap",
    description:
      "Contact Ekantik Vartalap Archive with your questions, feedback, or suggestions.",
    images: ["/og-image.png"],
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
