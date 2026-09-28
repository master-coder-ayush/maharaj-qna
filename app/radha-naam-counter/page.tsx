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

    // Nothing to send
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

      /*
        Only reset after the backend confirms success.

        If the request fails, the pending count stays there
        and can be sent again.
      */
      pendingCountRef.current = 0;

      setCommunityCount(data.totalCount);

      // Create a new batch ID for the next 30 seconds.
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

      /*
        Don't trigger while typing in an input/textarea.
      */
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
    <main className="min-h-screen bg-white px-4 py-6 sm:py-10">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <section className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-sm font-medium mb-4">
            🙏 राधे राधे
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Radha Naam Jap
          </h1>

          <p className="text-sm sm:text-base text-orange-700 font-medium mt-2">
            राधा नाम जाप काउंटर
          </p>

          <p className="text-sm text-gray-600 mt-4 leading-relaxed max-w-xl mx-auto">
            हर बार जब आप &quot;राधा&quot; नाम का जाप करें, स्क्रीन पर टैप करें
            या Space दबाएँ।
          </p>

          <p className="text-sm text-gray-600 mt-1">
            Tap the button on mobile, or click / press Space on desktop.
          </p>
        </section>

        {/* Main Counter */}
        <section className="mb-6">
          <button
            type="button"
            onClick={addJap}
            className="w-full min-h-[360px] sm:min-h-[420px] rounded-3xl bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 text-white shadow-lg border-4 border-orange-100 active:scale-[0.98] transition-transform select-none touch-manipulation"
            aria-label="Count Radha Naam Jap"
          >
            <div className="flex flex-col items-center justify-center h-full px-6 py-10">
              <div className="text-7xl sm:text-8xl font-bold mb-5">
                राधा
              </div>

              <div className="text-4xl sm:text-5xl font-bold">
                {sessionCount.toLocaleString("en-IN")}
              </div>

              <div className="text-orange-100 text-sm mt-3">
                आपका जाप • Your Jap
              </div>

              <div className="mt-8 px-5 py-2.5 rounded-full bg-white/15 border border-white/20 text-sm">
                Tap / Click / Space
              </div>
            </div>
          </button>
        </section>

        {/* Community Count */}
        <section className="mb-6">
          <div className="rounded-2xl bg-orange-50 border border-orange-100 p-6 text-center">
            <p className="text-sm text-orange-700 font-medium">
              🙏 सभी साधकों का मिलकर जाप
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Radha Naam Jap by everyone
            </p>

            <div className="text-3xl sm:text-4xl font-bold text-gray-900 mt-3">
              {communityCount === null
                ? "—"
                : communityCount.toLocaleString("en-IN")}
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Together, every naam jap adds to this count.
            </p>

            {saving && (
              <p className="text-xs text-orange-600 mt-3">
                Saving your jap...
              </p>
            )}
          </div>
        </section>

        {/* How it works */}
        <section className="rounded-2xl border border-orange-100 bg-white shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-900 text-center">
            How it works
          </h2>

          <p className="text-xs text-orange-700 font-medium text-center mt-1">
            यह कैसे काम करता है?
          </p>

          <div className="grid sm:grid-cols-3 gap-4 mt-6">
            <div className="p-4 rounded-xl bg-orange-50 border border-orange-100 text-center">
              {/* <div className="text-2xl mb-2">1️⃣</div> */}

              <h3 className="font-semibold text-gray-900 text-sm">
                Say Radha
              </h3>

              <p className="text-xs text-gray-600 mt-1">
                राधा नाम का जाप करें
              </p>
            </div>

            <div className="p-4 rounded-xl bg-orange-50 border border-orange-100 text-center">
              {/* <div className="text-2xl mb-2">2️⃣</div> */}

              <h3 className="font-semibold text-gray-900 text-sm">
                Tap / Press
              </h3>

              <p className="text-xs text-gray-600 mt-1">
                हर जाप के साथ टैप करें
              </p>
            </div>

            <div className="p-4 rounded-xl bg-orange-50 border border-orange-100 text-center">
              {/* <div className="text-2xl mb-2">3️⃣</div> */}

              <h3 className="font-semibold text-gray-900 text-sm">
                Add to Total
              </h3>

              <p className="text-xs text-gray-600 mt-1">
                आपका जाप सामूहिक संख्या में जुड़ता है
              </p>
            </div>
          </div>

          <p className="text-xs text-gray-500 text-center mt-6 leading-relaxed">
            Your local count is sent to the server in small batches every
            30 seconds. This helps keep the counter simple and lightweight.
          </p>
        </section>

        {/* Bottom */}
        <div className="text-center mt-8 text-orange-700 font-semibold">
          राधे राधे 🙏
        </div>
      </div>
    </main>
  );
}
