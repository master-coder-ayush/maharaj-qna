"use client";

import { useEffect } from "react";
import { recordVisit } from "@/lib/analytics";

export default function AnalyticsTracker() {
  useEffect(() => {
    recordVisit();
  }, []);

  return null;
}
