"use client";

import JoinWhatsapp from "./join_whatsapp";
import RadhaNaamJapVideo from "./radha_naam_jap";
import ShareButtons from "./share_buttons";

export default function RightAsidebar(){
    return (
        <div className="flex flex-col gap-4 w-full">
            {/* Sidebar Title / Header */}
            <div className="font-semibold text-orange-900 dark:text-orange-100 px-2 tracking-wide uppercase text-sm">
                Right Sidebar
            </div>
            
            {/* Video Widget */}
            <RadhaNaamJapVideo />
            <ShareButtons />
            <JoinWhatsapp />
        </div>
    )
}