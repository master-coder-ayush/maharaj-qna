"use client";

const RadhaNaamJapVideo = () => {
  return (
    <div className="text-center font-sans p-3 rounded-xl bg-orange-50 border border-orange-200 shadow-sm">
      <h2 className="text-sm font-bold text-orange-900 mb-3 tracking-wide uppercase">
        Radha Naam Jap Kirtan
      </h2>
      
      {/* Responsive wrapper prevents video overflow */}
      <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-md bg-black">
        <iframe 
          className="absolute inset-0 w-full h-full"
          src="https://www.youtube.com/embed/PZW5hLuAi9Y?si=Bv5AOwYYFcMWzLGk" 
          title="YouTube video player" 
          frameBorder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
          referrerPolicy="strict-origin-when-cross-origin" 
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
};

export default RadhaNaamJapVideo;