"use client";

import Script from "next/script";
import { useEffect } from "react";

import { recordVisit } from "@/lib/analytics";

const GA_ID = "G-2SRBDL37XC";

export default function AnalyticsTracker() {
  useEffect(() => {
    recordVisit();
  }, []);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />

      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}
