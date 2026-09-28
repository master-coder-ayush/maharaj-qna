"use client";

import JoinWhatsapp from "./join_whatsapp";
import RadhaNaamJapVideo from "./radha_naam_jap";
import ShareButtons from "./share_buttons";

export default function RightAsidebar() {
  return (
    <div className="flex flex-col gap-4 w-full">      
      {/* Widgets */}
      <RadhaNaamJapVideo />
      <ShareButtons />
      <JoinWhatsapp />
    </div>
  );
}