"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const FLUSH_INTERVAL = 30_000;

export default function RadhaJapPage() {
  const [sessionCount, setSessionCount] = useState(0);
  const [communityCount, setCommunityCount] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Number of jap that have not yet been sent to backend
  const pendingCountRef = useRef(0);

  // Prevent duplicate batches
  const batchIdRef = useRef(crypto.randomUUID());

  const addJap = useCallback(() => {
    setSessionCount((count) => count + 1);
    pendingCountRef.current += 1;
  }, []);

  const flushCount = useCallback(async () => {
    const count = pendingCountRef.current;

    if (count <= 0) {
      return;
    }

    const batchId = batchIdRef.current;

    setSaving(true);

    try {
      const response = await fetch("/api/radha-jap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          batchId,
          count,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to save count.");
      }

      pendingCountRef.current = 0;

      setCommunityCount(data.totalCount);

      // Create a new batch ID for the next batch.
      batchIdRef.current = crypto.randomUUID();
    } catch (error) {
      console.error("Failed to save Radha Jap:", error);
    } finally {
      setSaving(false);
    }
  }, []);

  // Get initial community count
  useEffect(() => {
    async function loadCount() {
      try {
        const response = await fetch("/api/radha-jap");
        const data = await response.json();

        if (data.success) {
          setCommunityCount(data.totalCount);
        }
      } catch (error) {
        console.error("Failed to load Radha Jap count:", error);
      }
    }

    loadCount();
  }, []);

  // Send pending count every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      flushCount();
    }, FLUSH_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [flushCount]);

  // Spacebar support
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space") {
        return;
      }

      const target = event.target as HTMLElement | null;

      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) {
        return;
      }

      event.preventDefault();

      // Prevent auto-repeat from holding spacebar
      if (event.repeat) {
        return;
      }

      addJap();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [addJap]);

  return (
    <main className="min-h-screen bg-white px-3 sm:px-4 py-3 sm:py-4">
      <div className="mx-auto max-w-3xl space-y-6 sm:space-y-8">
        {/* Header */}
        <section className="text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-700">
            🙏 राधे राधे
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-gray-900">
            Radha Naam Jap
          </h1>

          <p className="mt-2 text-sm sm:text-[15px] font-medium text-orange-700">
            राधा नाम जाप काउंटर
          </p>

          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-[15px] leading-7 text-gray-600">
            हर बार जब आप &quot;राधा&quot; नाम का जाप करें, स्क्रीन पर टैप करें
            या Space दबाएँ।
          </p>

          <p className="mt-1 text-sm sm:text-[15px] leading-6 text-gray-600">
            Tap the button on mobile, or click / press Space on desktop.
          </p>
        </section>

        {/* Main Counter */}
        <section>
          <button
            type="button"
            onClick={addJap}
            className="w-full min-h-[300px] sm:min-h-[380px] rounded-2xl sm:rounded-3xl border-4 border-orange-100 bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 text-white shadow-lg transition-transform active:scale-[0.98] select-none touch-manipulation"
            aria-label="Count Radha Naam Jap"
          >
            <div className="flex h-full flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
              <div className="mb-4 text-6xl sm:text-8xl font-bold">
                राधा
              </div>

              <div className="text-4xl sm:text-5xl font-bold">
                {sessionCount.toLocaleString("en-IN")}
              </div>

              <div className="mt-2 text-xs sm:text-sm text-orange-100">
                आपका जाप • Your Jap
              </div>

              <div className="mt-6 sm:mt-8 rounded-full border border-white/20 bg-white/15 px-4 sm:px-5 py-2.5 text-xs sm:text-sm">
                Tap / Click / Space
              </div>
            </div>
          </button>
        </section>

        {/* Community Count */}
        <section>
          <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 sm:p-5 text-center">
            <p className="text-sm sm:text-[15px] font-medium text-orange-700">
              🙏 सभी साधकों का मिलकर जाप
            </p>

            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              Radha Naam Jap by everyone
            </p>

            <div className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900">
              {communityCount === null
                ? "—"
                : communityCount.toLocaleString("en-IN")}
            </div>

            <p className="mt-2 text-xs sm:text-sm leading-5 text-gray-500">
              Together, every naam jap adds to this count.
            </p>

            {saving && (
              <p className="mt-3 text-xs sm:text-sm text-orange-600">
                Saving your jap...
              </p>
            )}
          </div>
        </section>

        {/* How it works */}
        <section className="rounded-xl border border-orange-100 bg-white p-4 sm:p-5 lg:p-6 shadow-sm">
          <h2 className="text-lg sm:text-xl font-bold text-center text-gray-900">
            How it works
          </h2>

          <p className="mt-1 text-xs sm:text-sm font-medium text-center text-orange-700">
            यह कैसे काम करता है?
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 text-center">
              <h3 className="text-sm sm:text-[15px] font-semibold text-gray-900">
                Say Radha
              </h3>

              <p className="mt-1 text-xs sm:text-sm leading-5 text-gray-600">
                राधा नाम का जाप करें
              </p>
            </div>

            <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 text-center">
              <h3 className="text-sm sm:text-[15px] font-semibold text-gray-900">
                Tap / Press
              </h3>

              <p className="mt-1 text-xs sm:text-sm leading-5 text-gray-600">
                हर जाप के साथ टैप करें
              </p>
            </div>

            <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 text-center">
              <h3 className="text-sm sm:text-[15px] font-semibold text-gray-900">
                Add to Total
              </h3>

              <p className="mt-1 text-xs sm:text-sm leading-5 text-gray-600">
                आपका जाप सामूहिक संख्या में जुड़ता है
              </p>
            </div>
          </div>

          <p className="mt-5 text-xs sm:text-sm leading-6 text-center text-gray-500">
            Your local count is sent to the server in small batches every
            30 seconds. This helps keep the counter simple and lightweight.
          </p>
        </section>

        {/* Bottom */}
        <div className="py-1 text-center text-sm sm:text-[15px] font-semibold text-orange-700">
          राधे राधे 🙏
        </div>
      </div>
    </main>
  );
}