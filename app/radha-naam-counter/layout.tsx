import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Radha Naam Jap Counter",

  description:
    "Count your Radha Naam Jap with a simple online counter. Tap the screen, click the button, or press Space for each 'Radha' naam jap and join the community's total count.",

  keywords: [
    "Radha Naam Jap",
    "Radha Naam Counter",
    "Radha Jap Counter",
    "Radha Naam Jap Counter",
    "Radha Naam",
    "Radha Jap",
    "Naam Jap Counter",
    "राधा नाम जाप",
    "राधा नाम काउंटर",
    "राधा जाप",
  ],

  alternates: {
    canonical: "/radha-naam-counter",
  },

  openGraph: {
    type: "website",
    title: "Radha Naam Jap Counter",
    description:
      "Count your Radha Naam Jap by tapping the screen, clicking the button, or pressing Space. Join the community's total naam jap.",
    url: "/radha-naam-counter",
    siteName: "Ekantik Vartalap",
    locale: "hi_IN",
    images: [
      {
        url: "/radha-naam-jap-og-image.png",
        width: 1200,
        height: 630,
        alt: "Radha Naam Jap Counter",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Radha Naam Jap Counter",
    description:
      "A simple Radha Naam Jap counter. Tap, click, or press Space for each naam jap.",
    images: ["/radha-naam-jap-og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RadhaNaamCounterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
