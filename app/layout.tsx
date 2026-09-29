import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import RadheScroll from "@/components/radhe_scroll";
import RightAsidebar from "@/components/right_asidebar";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import AnalyticsTracker from "@/components/analytics_tracker";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ekantikvartalap.in"),

  title: {
    default: "Ekantik Vartalap – Premanand Maharaj Ji's Teachings",
    template: "%s | Ekantik Vartalap",
  },

  description:
    "Explore Ekantik Vartalap and find relevant teachings of Premanand Maharaj Ji on questions about spirituality, relationships, family, career, devotion and daily life.",

  keywords: [
    "Ekantik Vartalap",
    "Ekantik Vartalap Maharaj Ji",
    "Premanand Maharaj Ji",
    "Premanand Maharaj",
    "Maharaj Ji",
    "Premanand Maharaj Ji questions",
    "Premanand Maharaj Ji answers",
    "Premanand Maharaj teachings",
    "Radha Krishna",
    "spiritual guidance",
    "Hindi spiritual teachings",
  ],

  authors: [
    {
      name: "Ekantik Vartalap",
    },
  ],

  themeColor: "#f54a00",

  creator: "Ekantik Vartalap",
  publisher: "Ekantik Vartalap",

  applicationName: "Ekantik Vartalap",

  category: "Religion & Spirituality",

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

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "hi_IN",
    url: "https://ekantikvartalap.in",
    siteName: "Ekantik Vartalap",
    title: "Ekantik Vartalap – Premanand Maharaj Ji's Teachings",
    description:
      "Find relevant teachings of Premanand Maharaj Ji on spirituality, relationships, family, career, devotion and everyday questions.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ekantik Vartalap – Premanand Maharaj Ji's Teachings",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Ekantik Vartalap – Premanand Maharaj Ji's Teachings",
    description:
      "Explore Ekantik Vartalap and find relevant teachings of Premanand Maharaj Ji for your questions.",
    images: ["/og-image.png"],
  },

  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <RadheScroll />
        <Navbar />
        
        {/* Main layout container */}
        <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full">
          
          {/* Main Content Area (Left/Center) */}
          <main className="flex-1 min-w-0">
            {children}
          </main>

          {/* Right Sidebar */}
          <aside className="w-full md:w-80 shrink-0 p-2 md:p-3 border-t md:border-t-0 md:border-l border-border border-orange-500">
            <RightAsidebar />
          </aside>
          
        </div>

        <Footer />
        <AnalyticsTracker />
      </body>
    </html>
  );
}