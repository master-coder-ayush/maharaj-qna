"use client";

import { useState } from "react";

export default function ShareButtons() {
  const [copied, setCopied] = useState(false);

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  const shareUrl = `${baseUrl}/`;

  const shareText =
    "राधे राधे 🙏 महाराज जी के एकांतिक वार्तालाप में इस विषय पर एक सुंदर उत्तर मिला है। एक बार खोलकर ज़रूर देखिए ❤️";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link: ", err);
    }
  };

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${shareText}${shareUrl}`,
  )}`;

  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl,
  )}`;

  return (
    <div className="w-full p-3 sm:p-4 rounded-xl bg-orange-50 border border-orange-200 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <span className="text-xs font-semibold text-orange-900 uppercase tracking-wider shrink-0">
          Share:
        </span>

        <div className="grid grid-cols-1 xs:grid-cols-3 sm:flex gap-2 w-full sm:w-auto">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none px-3 py-2 text-xs font-medium text-center text-orange-900 bg-orange-100 hover:bg-orange-200 border border-orange-300 rounded-lg transition-colors"
          >
            WhatsApp
          </a>

          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none px-3 py-2 text-xs font-medium text-center text-orange-900 bg-orange-100 hover:bg-orange-200 border border-orange-300 rounded-lg transition-colors"
          >
            Facebook
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="flex-1 sm:flex-none px-3 py-2 text-xs font-medium text-center text-orange-900 bg-orange-100 hover:bg-orange-200 border border-orange-300 rounded-lg transition-colors cursor-pointer"
          >
            {copied ? "Copied!" : "Copy Link"}
          </button>
        </div>
      </div>
    </div>
  );
}
