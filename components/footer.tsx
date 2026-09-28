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
    <footer className="w-full bg-orange-50/50 border-t border-orange-100 mt-12">
      <div className="max-w-7xl mx-auto px-4 py-12 flex flex-col gap-6">
        {/* Top Section: Logo & Visitor Counter */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-orange-200/60">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              {/* <img
                alt="Ekantik Vartalap Sacred Emblem Logo"
                className="h-7 w-auto object-contain"
                src="https://lh3.googleusercontent.com/aida/AEtjO1WHr_eVI8HRfD_tyXqkfHUAQFLq1Eei9VazTdirhwi3FLtBzPqRe_C2dE_w2vWS7cqRCTCzkia7vxO-HExiSNwn26y4Z5PJZd1xI-RpP2xM7SWB8Z5EPMWVV2zMAa95buhrsgoJYRYpnlyfksiMkUMMc4XhSPcDUiwLjM9SRccoopDTAMt6wzk3x2x2J0LF-b4Z_Dnchrug0IBb_n31oezkb4sdzpCzwUyxudFOkXTz-25utXzbfUicqVY"
              /> */}
              <span className="text-lg font-bold text-orange-900">
                Ekantik Vartalap Archive
              </span>
            </div>
            <p className="text-xs text-gray-600 max-w-xl">
              AI-powered semantic search, timestamped audio-visual indices, and
              thematic study companions for authentic Rasik discourse.
            </p>
          </div>

          <div className="flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-xl shadow-sm border border-orange-200/60">
            {/* <span className="material-symbols-outlined text-orange-600 text-[22px]">
              visibility
            </span> */}
            <div className="flex flex-col">
              <span className="text-[11px] text-gray-500 uppercase tracking-wider font-medium">
                Total Seekers & Visitors
              </span>
              <span className="text-sm font-bold text-gray-900">
                {totalVisitors !== null
                  ? totalVisitors.toLocaleString("en-IN")
                  : "—"}
              </span>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse ml-1"></span>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-gray-700">
          <Link
            className="hover:text-orange-600 transition-colors"
            // data-path="about-the-project"
            href="/about-the-project"
          >
            How This Project Works (Tech & AI LLM Architecture)
          </Link>
          <Link
            className="hover:text-orange-600 transition-colors"
            data-path="report-issues"
            href="/report-issues"
          >
            Report Issues
          </Link>
          <Link
            className="hover:text-orange-600 transition-colors"
            // data-path="about-maharaj-ji"
            href="/about-maharaj-ji"
          >
            About Maharaj Ji
          </Link>
          <Link
            className="hover:text-orange-600 transition-colors"
            // data-path="contact"
            href="/contact"
          >
            Contact
          </Link>
        </div>

        {/* Disclaimer Box */}
        <div className="p-4 rounded-xl bg-white border border-orange-200/60 text-gray-600 text-xs flex flex-col gap-1.5 shadow-sm">
          <p className="font-semibold text-orange-900 flex items-center gap-1.5">
            {/* <span className="material-symbols-outlined text-[18px]">info</span> */}
            <span>Devotional Non-Commercial Disclaimer</span>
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

        {/* Bottom Copyright & Mantra */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-gray-500 text-xs pt-2 gap-2">
          <p>© 2026 Ekantik Vartalap Search.</p>
          <p className="text-orange-800 font-semibold">
            श्री राधा गोविंद कृपा हि केवलम् • Radhe Radhe
          </p>
        </div>
      </div>
    </footer>
  );
}
