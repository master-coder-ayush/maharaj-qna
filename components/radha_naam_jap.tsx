"use client";

const RadhaNaamJapVideo = () => {
  return (
    <div className="w-full text-center font-sans p-3 sm:p-4 rounded-xl bg-orange-50 border border-orange-200 shadow-sm">
      <h2 className="text-sm sm:text-base font-bold text-orange-900 mb-3 sm:mb-4 tracking-wide uppercase">
        Radha Naam Jap Kirtan
      </h2>

      <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-md bg-black">
        <iframe
          className="absolute inset-0 w-full h-full border-0"
          src="https://www.youtube.com/embed/PZW5hLuAi9Y?si=Bv5AOwYYFcMWzLGk"
          title="Radha Naam Jap Kirtan"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </div>
  );
};

export default RadhaNaamJapVideo;
