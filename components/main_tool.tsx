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
      <div className="mx-auto max-w-4xl">
        <div className="relative overflow-hidden rounded-xl bg-orange-50 border border-orange-200 p-3 text-center shadow-sm">
          {/* Decorative background */}
          <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-orange-100 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-amber-100 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <h5 className="text-md font-bold text-gray-900">
              Find Maharaj Ji&apos;s Teachings on Your Question
            </h5>

            <p className="text-sm font-medium text-orange-700 mt-2">
              अपने प्रश्न से महाराज जी की संबंधित शिक्षाएँ खोजें
            </p>

            <p className="text-sm text-gray-600 mt-4 max-w-2xl mx-auto leading-relaxed">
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
              className="inline-flex items-center justify-center mt-3 px-4 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors shadow-sm"
            >
              Search Maharaj Ji&apos;s Teachings
            </Link>

            <p className="text-xs text-gray-500 mt-3">
              मूल वीडियो देखें • कोई नया AI उत्तर नहीं
            </p>
          </div>
        </div>
      </div>
  );
}