"use client";

import { useState } from "react";
import WhatsAppCommunityPopup from "./whatsapp_community_popup";

export default function JoinWhatsapp() {
  const [whatsappPopupOpen, setWhatsappPopupOpen] = useState(false);

  return (
    <>
      <div className="w-full max-w-md mx-auto p-4 sm:p-5 rounded-xl bg-orange-50 border border-orange-200 shadow-sm flex flex-col items-center text-center gap-3 sm:gap-3.5">
        <h3 className="text-sm sm:text-base font-bold text-orange-900 uppercase tracking-wide">
          Devotee Community
        </h3>

        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm">
          Connect with fellow seekers, receive daily satsang updates, and stay
          rooted in spiritual association.
        </p>

        <button
          type="button"
          onClick={() => setWhatsappPopupOpen(true)}
          className="w-full sm:w-auto sm:min-w-[220px] py-2.5 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white text-xs sm:text-sm font-medium transition-colors shadow-sm text-center"
        >
          Join WhatsApp Community
        </button>
      </div>

      <WhatsAppCommunityPopup
        open={whatsappPopupOpen}
        onClose={() => setWhatsappPopupOpen(false)}
      />
    </>
  );
}
