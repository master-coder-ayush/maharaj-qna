"use client";

import { useState } from "react";
import WhatsAppCommunityPopup from "./whatsapp_community_popup";

export default function JoinWhatsapp() {
const [whatsappPopupOpen, setWhatsappPopupOpen] = useState(false);
  return (
    <>
        <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 shadow-sm flex flex-col items-center text-center gap-3">
        <h3 className="text-sm font-bold text-orange-900 uppercase tracking-wide">
            Devotee Community
        </h3>
        <p className="text-xs text-gray-600">
            Connect with fellow seekers, receive daily satsang updates, and stay rooted in spiritual association.
        </p>
        <button
            onClick={() => setWhatsappPopupOpen(true)}
            className="w-full py-2 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium transition-colors shadow-sm text-center"
        >
            Join Whatsapp Community
        </button>
        </div>
        <WhatsAppCommunityPopup
          open={whatsappPopupOpen}
          onClose={() => setWhatsappPopupOpen(false)}
        />
      </>
  );
}