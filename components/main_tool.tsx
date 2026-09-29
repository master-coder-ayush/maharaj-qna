"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MainTool() {
  const pathname = usePathname();

  // Don't show on the main search page
  if (pathname === "/") {
    return null;
  }

  return (
    <div className="w-full text-center font-sans p-3 sm:p-4 rounded-xl bg-orange-50 border border-orange-200 shadow-sm">
      {/* Decorative background */}
      <div className="relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-32 sm:w-40 h-32 sm:h-40 rounded-full bg-orange-100 blur-3xl pointer-events-none" />

        <div className="absolute -bottom-16 -left-16 w-32 sm:w-40 h-32 sm:h-40 rounded-full bg-amber-100 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <h5 className="text-sm sm:text-base font-bold text-gray-900 leading-snug">
            Find Maharaj Ji&apos;s Teachings on Your Question
          </h5>

          <p className="text-xs sm:text-sm font-medium text-orange-700 mt-2">
            अपने प्रश्न से महाराज जी की संबंधित शिक्षाएँ खोजें
          </p>

          <p className="text-xs sm:text-sm text-gray-600 mt-3 sm:mt-4 max-w-2xl mx-auto leading-relaxed">
            Ask a question in Hindi, English, or Hinglish and discover
            relevant questions and moments from Maharaj Ji&apos;s original
            Ekantik Vartalap videos.
          </p>

          <p className="text-xs text-gray-600 mt-2 max-w-2xl mx-auto leading-relaxed">
            हिंदी, अंग्रेज़ी या हिंग्लिश में अपना प्रश्न लिखें और महाराज जी
            के मूल एकान्तिक वार्तालाप वीडियो में संबंधित प्रश्न और प्रसंग
            खोजें।
          </p>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center mt-3 px-4 py-2.5 sm:py-3 rounded-xl bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
          >
            Search Maharaj Ji&apos;s Teachings
          </Link>

          <p className="text-[11px] sm:text-xs text-gray-500 mt-3">
            मूल वीडियो देखें • कोई नया AI उत्तर नहीं
          </p>
        </div>
      </div>
    </div>
  );
}