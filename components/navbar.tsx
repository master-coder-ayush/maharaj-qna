"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <>
      <nav className="hidden xl:flex items-center justify-between w-full font-medium text-sm">
        {/* Left Side: Navigation Links */}
        <div className="flex items-center gap-2">
          <Link
            aria-current="page"
            className="bg-orange-600 text-white font-medium px-4 py-2 rounded-full shadow-sm transition-all"
            href="/home"
          >
            Home
          </Link>
          <Link
            className="px-3 py-1.5 rounded-full text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
            href="/about-maharaj-ji"
          >
            About Maharaj Ji
          </Link>
          <Link
            className="px-3 py-1.5 rounded-full text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
            href="/radha-naam-counter"
          >
            Radha Naam Counter
          </Link>
          <Link
            className="px-3 py-1.5 rounded-full text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
            href="/blogs"
          >
            Blogs
          </Link>
          <Link
            className="px-3 py-1.5 rounded-full text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
            href="/contact"
          >
            Contact Us
          </Link>
        </div>

        {/* Right Side: Action Buttons */}
        <div className="flex items-center gap-3">
          <Link
            href="/report-issues"
            className="px-4 py-2 rounded-full border border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors"
          >
            Report Issues
          </Link>
          <button
            type="button"
            onClick={(e) => e.preventDefault()}
            className="px-4 py-2 rounded-full bg-orange-600 text-white hover:bg-orange-700 shadow-sm transition-colors"
          >
            Join Whatsapp
          </button>
        </div>
      </nav>
    </>
  );
}