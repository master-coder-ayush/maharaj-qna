"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import WhatsAppCommunityPopup from "./whatsapp_community_popup";

export default function Navbar() {
  const pathname = usePathname();
  const [whatsappPopupOpen, setWhatsappPopupOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About Maharaj Ji", href: "/about-maharaj-ji" },
    { label: "Radha Naam Counter", href: "/radha-naam-counter" },
    { label: "Blogs", href: "/blogs" },
    { label: "Contact Us", href: "/contact" },
  ];

  return (
    <>
      <nav className="hidden xl:grid grid-cols-[1fr_auto_1fr] items-center w-full font-medium text-sm py-2 px-6">
        {/* Left: Logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="text-orange-700 font-bold text-base tracking-tight hover:text-orange-800 transition-colors"
          >
            Ekantik Vartalap Archive
          </Link>
        </div>

        {/* Center: Navigation */}
        <div className="flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "bg-orange-600 text-white font-medium px-4 py-2 rounded-full shadow-sm transition-all"
                    : "px-3 py-1.5 rounded-full text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center justify-end gap-3">
          <Link
            href="/report-issues"
            className={`px-4 py-2 rounded-full border transition-colors ${
              pathname === "/report-issues"
                ? "border-orange-600 bg-orange-600 text-white"
                : "border-orange-300 text-orange-700 hover:bg-orange-50"
            }`}
          >
            Report Issues
          </Link>

          <button
            onClick={() => setWhatsappPopupOpen(true)}
            className="px-4 py-2 rounded-full bg-orange-600 text-white hover:bg-orange-700 shadow-sm transition-colors"
          >
            Join WhatsApp
          </button>
        </div>
      </nav>
      <WhatsAppCommunityPopup
        open={whatsappPopupOpen}
        onClose={() => setWhatsappPopupOpen(false)}
      />
    </>
  );
}
