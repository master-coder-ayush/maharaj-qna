"use client";

export default function RadheScroll() {
  const marqueeItems = Array.from({ length: 20 }, () => "राधा");

  return (
    <section
      className="relative w-full overflow-hidden bg-orange-500 text-white flex items-center select-none"
      aria-label="Radhe Radhe Banner"
    >
      <div
        className="flex w-max animate-scroll whitespace-nowrap text-xs sm:text-sm font-bold uppercase tracking-wide py-1"
        aria-hidden="true"
      >
        {marqueeItems.map((word, i) => (
          <span
            key={i}
            className="mx-4 sm:mx-6 md:mx-8 inline-flex items-center"
          >
            <span>{word}</span>

            <span className="ml-4 sm:ml-6 md:ml-8">•</span>
          </span>
        ))}
      </div>
    </section>
  );
}
