import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Premanand Maharaj Ji",

  description:
    "Learn about Premanand Maharaj Ji, his spiritual journey, teachings, and the Ekantik Vartalap conversations through which his guidance is shared.",

  keywords: [
    "Premanand Maharaj Ji",
    "Premanand Maharaj",
    "Maharaj Ji",
    "Premanand Ji",
    "Premanand Maharaj biography",
    "Premanand Maharaj teachings",
    "Premanand Maharaj spiritual journey",
    "Ekantik Vartalap",
    "प्रेमानंद महाराज जी",
    "प्रेमानंद महाराज",
  ],

  alternates: {
    canonical: "/about-maharaj-ji",
  },

  openGraph: {
    type: "website",
    title: "About Premanand Maharaj Ji",
    description:
      "Learn about Premanand Maharaj Ji, his spiritual journey, teachings, and Ekantik Vartalap conversations.",
    url: "/about-maharaj-ji",
    siteName: "Ekantik Vartalap",
    locale: "hi_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "About Premanand Maharaj Ji",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "About Premanand Maharaj Ji",
    description:
      "Learn about Premanand Maharaj Ji, his spiritual journey and teachings.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function AboutMaharajJiLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
