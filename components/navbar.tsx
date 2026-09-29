"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import WhatsAppCommunityPopup from "./whatsapp_community_popup";

export default function Navbar() {
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [whatsappPopupOpen, setWhatsappPopupOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About Maharaj Ji", href: "/about-maharaj-ji" },
    { label: "Radha Naam Counter", href: "/radha-naam-counter" },
    { label: "Blogs", href: "/blogs" },
    { label: "Contact Us", href: "/contact" },
  ];

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const openWhatsAppPopup = () => {
    setMenuOpen(false);
    setWhatsappPopupOpen(true);
  };

  return (
    <>
      <nav className="w-full font-medium text-sm py-2 px-4 sm:px-6">
        {/* Navbar Header */}
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMenu}
            className="text-orange-700 font-bold text-sm sm:text-base tracking-tight hover:text-orange-800 transition-colors"
          >
            Ekantik Vartalap Archive
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden xl:flex items-center gap-1">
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

          {/* Desktop Actions */}
          <div className="hidden xl:flex items-center justify-end gap-3">
            <Link
              href="/contact"
              className="px-4 py-2 rounded-full border border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors"
            >
              Report Issues
            </Link>

            <button
              type="button"
              onClick={() => setWhatsappPopupOpen(true)}
              className="px-4 py-2 rounded-full bg-orange-600 text-white hover:bg-orange-700 shadow-sm transition-colors"
            >
              Join WhatsApp
            </button>
          </div>

          {/* Mobile / Tablet Hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="xl:hidden flex items-center justify-center w-10 h-10 rounded-full text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
          >
            {menuOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="xl:hidden mt-3 pt-3 border-t border-orange-100">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={isActive ? "page" : undefined}
                    className={
                      isActive
                        ? "bg-orange-600 text-white font-medium px-4 py-3 rounded-xl"
                        : "px-4 py-3 rounded-xl text-gray-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                    }
                  >
                    {link.label}
                  </Link>
                );
              })}

              {/* Mobile Actions */}
              <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-orange-100">
                <Link
                  href="/contact"
                  onClick={closeMenu}
                  className="px-4 py-3 text-center rounded-xl border border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors"
                >
                  Report Issues
                </Link>

                <button
                  type="button"
                  onClick={openWhatsAppPopup}
                  className="px-4 py-3 rounded-xl bg-orange-600 text-white hover:bg-orange-700 shadow-sm transition-colors"
                >
                  Join WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      <WhatsAppCommunityPopup
        open={whatsappPopupOpen}
        onClose={() => setWhatsappPopupOpen(false)}
      />
    </>
  );
}
