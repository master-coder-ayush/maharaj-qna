"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Footer() {
  const [totalVisitors, setTotalVisitors] = useState(0);

  useEffect(() => {
    fetch("/api/analytics/total")
      .then((res) => res.json())
      .then((data) => {
        setTotalVisitors(data.total);
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="w-full bg-orange-50/50 border-t border-orange-100 mt-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-8 flex flex-col gap-6">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 pb-6 border-b border-orange-200/60">
          {/* Logo / Description */}
          <div className="flex flex-col gap-1.5 min-w-0">
            <span className="text-base sm:text-lg font-bold text-orange-900">
              एकांतिक वार्तालाप खोज
            </span>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-xl">
              Ask your spiritual or life questions in Hindi, English, or
              Hinglish. AI helps find relevant moments from Pujya Maharaj Ji's
              original Ekantik Vartalap videos & we do not generate AI answers.
            </p>
          </div>

          {/* Visitor Counter */}
          <div className="w-full md:w-auto shrink-0 flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-xl shadow-sm border border-orange-200/60">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] sm:text-[11px] text-gray-500 uppercase tracking-wider font-medium">
                Total Seekers & Visitors
              </span>

              <span className="text-sm font-bold text-gray-900">
                {totalVisitors !== null
                  ? totalVisitors.toLocaleString("en-IN")
                  : "—"}
              </span>
            </div>

            <span className="w-2.5 h-2.5 shrink-0 rounded-full bg-orange-500 animate-pulse ml-auto" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-x-6 sm:gap-y-2 text-xs sm:text-sm font-medium text-gray-700">
          <Link
            href="/about-the-project"
            className="hover:text-orange-600 transition-colors"
          >
            How This Project Works (Tech & AI LLM Architecture)
          </Link>

          <Link
            href="/contact"
            className="hover:text-orange-600 transition-colors"
          >
            Report Issues
          </Link>

          <Link
            href="/about-maharaj-ji"
            className="hover:text-orange-600 transition-colors"
          >
            About Maharaj Ji
          </Link>

          <Link
            href="/contact"
            className="hover:text-orange-600 transition-colors"
          >
            Contact
          </Link>
        </nav>

        {/* Disclaimer */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-orange-200/60 text-gray-600 text-xs sm:text-sm flex flex-col gap-1.5 shadow-sm">
          <p className="font-semibold text-orange-900">
            Devotional Non-Commercial Disclaimer
          </p>

          <p className="leading-relaxed">
            Note: This is an independent devotee initiative and not the official
            website of Shri Hit Premanand Govind Sharan Ji Maharaj. All
            discourses, audio transcripts, and spiritual teachings belong solely
            to the revered Rasik Sant and Shri Hit Radha Keli Kunj, Vrindavan
            Dham. Created solely for selfless contemplation, research, and
            non-commercial divine seva.
          </p>
        </div>

        {/* Copyright & Mantra */}
        <div className="flex flex-col items-center sm:flex-row sm:items-center sm:justify-between text-gray-500 text-xs gap-3 pt-1 text-center sm:text-left">
          <p>© 2026 Ekantik Vartalap Search.</p>

          <p className="text-orange-800 font-semibold">
            श्री राधा गोविंद कृपा हि केवलम् • Radhe Radhe
          </p>
        </div>

        {/* LLM Files */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 text-xs text-gray-500 pt-1">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-orange-600 transition-colors"
          >
            llms.txt
          </a>

          <span>•</span>

          <a
            href="/llms-full.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-orange-600 transition-colors"
          >
            llms-full.txt
          </a>
        </div>
      </div>
    </footer>
  );
}
