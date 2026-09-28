"use client";

export default function RadheScroll() {
    const marqueeItems = Array.from({ length: 20 }, () => "राधा");
  return (
    <section 
      className="relative p-1 overflow-hidden bg-orange-500 text-white flex items-center select-none"
      aria-label="Radhe Radhe Banner"
    >
      {/* Infinite Scroll Container */}
      <div 
        className="flex w-max animate-scroll whitespace-nowrap text-5sm font-bold uppercase tracking-wide"
        aria-hidden="true"
      >
        {marqueeItems.map((word, i) => (
          <span key={i} className="mx-8 inline-flex items-center">
            <span>{word}</span>
            <span className="ml-8">•</span>
          </span>
        ))}
      </div>
    </section>
  );
}