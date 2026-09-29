"use client";

import { FormEvent, useRef, useState } from "react";

const MAX_QUERY_LENGTH = 500;

type SearchResult = {
  chapterId: number;
  question: string;
  youtubeId: string;
  videoTitle: string;
  startTime: number;
  timestamp: string;
  similarity: number;
};

type QueueResponse = {
  id: number;
  status: "pending" | "processing" | "completed" | "failed";
  error?: string;
};

const POLL_INTERVAL = 1000;

const QUICK_TOPICS = [
  "bhagwan ko pane ki tadap aur vyakulta man me kaise jagaye",
  "zindagi bhar bohot paap kiye hain unka prayashchit kaise kare",
  "वृंदावन से दूर रहकर भी गुरु और संतों की कृपा कैसे प्राप्त करें?",
  "naam jap karte waqt dimag me faltu thoughts chalte hain kya kripa hogi",
  "संसार में कर्म करते हुए कर्मफल और बंधन से कैसे मुक्त रहा जाए?",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const resultsRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  function showResults(searchResults: SearchResult[]) {
    setResults(searchResults);
    setStatus("");

    if (searchResults.length > 0) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 200);
    }
  }

  async function executeInstantSearch(searchQuery: string) {
    const cleanQuery = searchQuery.trim();

    if (!cleanQuery || loading) return;

    setQuery(cleanQuery);
    setLoading(true);
    setError("");
    setResults([]);
    setStatus("Loading instant answer...");

    try {
      const response = await fetch("/api/search/instant-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: cleanQuery,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load instant answer");
      }

      showResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");

      setTimeout(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 300);

      setStatus("");
    } finally {
      setLoading(false);
    }
  }

  async function executeNormalSearch(searchQuery: string) {
    const cleanQuery = searchQuery.trim();

    if (!cleanQuery || loading) return;

    if (cleanQuery.length > MAX_QUERY_LENGTH) {
      setError(`Query cannot be longer than ${MAX_QUERY_LENGTH} characters.`);

      setTimeout(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 300);

      return;
    }

    setQuery(cleanQuery);
    setLoading(true);
    setError("");
    setResults([]);
    setStatus("Submitting query...");

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: cleanQuery }),
      });

      const data: QueueResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit query");
      }

      const queueId = data.id;

      while (true) {
        await sleep(POLL_INTERVAL);

        const resultResponse = await fetch(`/api/search/${queueId}`, {
          method: "GET",
          cache: "no-store",
        });

        const resultData = await resultResponse.json();

        if (!resultResponse.ok) {
          throw new Error(resultData.error || "Failed to check search status");
        }

        if (resultData.status === "pending") {
          setStatus("Waiting in queue...");
          continue;
        }

        if (resultData.status === "processing") {
          setStatus("Searching...");
          continue;
        }

        if (resultData.status === "completed") {
          showResults(resultData.results || []);
          break;
        }

        if (resultData.status === "failed") {
          throw new Error(resultData.error || "Search processing failed");
        }

        throw new Error("Unknown queue status");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");

      setTimeout(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 300);

      setStatus("");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    await executeNormalSearch(query);
  }

  async function handleTopicClick(topic: string) {
    await executeInstantSearch(topic);
  }

  function handleCopyLink(
    youtubeId: string,
    startTime: number,
    chapterId: number,
  ) {
    const url = `https://youtu.be/${youtubeId}?t=${startTime}`;

    navigator.clipboard.writeText(url);

    setCopiedId(chapterId);

    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <main className="min-h-screen bg-white px-3 sm:px-4 py-3 sm:py-4">
      <div className="mx-auto max-w-4xl space-y-6 sm:space-y-8">
        {/* Header & Hero Search Section */}
        <section className="relative overflow-hidden rounded-xl border border-orange-100 bg-linear-to-b from-orange-50/60 via-stone-50 to-white p-4 sm:p-6 lg:p-7 shadow-sm">
          <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 sm:h-48 sm:w-48 rounded-full bg-orange-100 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 sm:h-40 sm:w-40 rounded-full bg-amber-100 blur-2xl" />

          <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
            {/* Badge */}
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-900 shadow-sm">
              <span>AI-Powered Semantic Search</span>
            </div>

            {/* Title */}
            <h1 className="mb-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-tight tracking-tight text-gray-900">
              <span className="text-orange-600">राधे राधे</span> | एकांतिक
              वार्तालाप खोज
            </h1>

            {/* Description */}
            <p className="mb-3 max-w-2xl text-sm sm:text-[15px] leading-7 text-gray-600">
              Ask your spiritual or life questions in Hindi, English, or
              Hinglish. We search through Ekantik Vartalap to find the relevant
              moments where Pujya Maharaj Ji answered questions related to
              yours.
            </p>

            <p className="mb-5 sm:mb-7 max-w-2xl text-xs sm:text-sm leading-6 text-gray-700 font-medium">
              We do not generate AI answers. AI is only used to find the
              relevant words of Maharaj Ji from the original videos, with the
              exact video moment and timestamp. (क्योंकि महाराज जी के शब्दों
              जैसा उत्तर कोई AI कभी नहीं दे सकता।)
            </p>

            {/* Search Form */}
            <form
              onSubmit={handleSearch}
              className="relative flex w-full flex-col gap-2 rounded-xl sm:rounded-2xl border border-orange-200 bg-white p-2 shadow-xl sm:flex-row"
            >
              <div className="relative flex min-w-0 flex-1 items-center">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="उदा. मन एकाग्र कैसे करें? / How to overcome anger?"
                  disabled={loading}
                  maxLength={MAX_QUERY_LENGTH}
                  className="w-full min-w-0 bg-transparent px-3 sm:px-4 py-3 text-sm sm:text-[15px] leading-6 text-gray-900 placeholder:text-gray-400 focus:outline-none disabled:bg-gray-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="h-11 sm:h-12 w-full sm:w-auto shrink-0 rounded-xl bg-orange-600 px-5 sm:px-6 text-sm font-medium text-white shadow-md transition-colors hover:bg-orange-700 active:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Searching..." : "Search Vartalap"}
              </button>
            </form>

            {/* Quick Topics */}
            <div className="mt-5 sm:mt-6 flex w-full flex-col items-center gap-2">
              <span className="flex items-center gap-1 text-[11px] sm:text-xs font-medium text-gray-500">
                तुरंत उत्तर पायें (Instant Questions): Click to search
              </span>

              <div className="flex w-full flex-wrap items-center justify-center gap-2">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => handleTopicClick(topic)}
                    disabled={loading}
                    className="max-w-full rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-[11px] sm:text-xs leading-5 text-orange-900 shadow-sm transition-colors hover:bg-orange-600 hover:text-white active:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Status */}
        {status && (
          <p className="text-center text-sm sm:text-[15px] font-medium text-orange-600 animate-pulse">
            {status}
          </p>
        )}

        {/* Error */}
        {error && (
          <p
            ref={errorRef}
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {/* Results Section */}
        {results.length > 0 && (
          <section className="space-y-5 sm:space-y-6" ref={resultsRef}>
            <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold leading-snug text-gray-900">
                  शीर्ष संदर्भित वार्तालाप (Top Relevant Moments)
                </h2>

                <p className="mt-1 text-xs sm:text-sm leading-5 text-gray-500">
                  Semantic AI embeddings ranked by closest doctrinal match to
                  your query
                </p>
              </div>

              <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-orange-800">
                Verified Satsang Archive
              </span>
            </div>

            {/* Results */}
            <div className="space-y-4 sm:space-y-6">
              {results.map((result, index) => (
                <article
                  key={result.chapterId || index}
                  className="relative flex flex-col gap-4 overflow-hidden rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm transition-all duration-300 hover:shadow-md"
                >
                  {/* Result Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-orange-100 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-orange-900">
                        Result #{index + 1}
                      </span>

                      <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] sm:text-xs font-medium text-orange-800">
                        {result.timestamp}
                      </span>
                    </div>

                    <div className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-amber-900">
                      Match: {(result.similarity * 100).toFixed(1)}%
                    </div>
                  </div>

                  {/* Video + Content */}
                  <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 md:grid-cols-12 md:items-center md:gap-6">
                    {/* Embedded Video */}
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-gray-100 shadow-sm md:col-span-5">
                      <iframe
                        className="absolute inset-0 h-full w-full border-0"
                        src={`https://www.youtube.com/embed/${result.youtubeId}?start=${result.startTime}&rel=0`}
                        title={result.question}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>

                    {/* Content */}
                    <div className="flex min-w-0 flex-col justify-center gap-3 md:col-span-7">
                      <h3 className="break-words text-base sm:text-lg font-semibold leading-snug text-gray-900">
                        {result.question}
                      </h3>

                      <p className="break-words text-xs sm:text-sm leading-5 text-gray-500 font-medium">
                        {result.videoTitle}
                      </p>

                      <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
                        <a
                          href={`https://youtube.com/watch?v=${result.youtubeId}&t=${result.startTime}s`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center justify-center rounded-full bg-orange-600 px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-700 active:bg-orange-800"
                        >
                          Watch from {result.timestamp}
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyLink(
                              result.youtubeId,
                              result.startTime,
                              result.chapterId,
                            )
                          }
                          className="inline-flex min-h-10 items-center justify-center rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs sm:text-sm font-medium text-orange-900 transition-colors hover:bg-orange-100 active:bg-orange-200"
                        >
                          {copiedId === result.chapterId
                            ? "Copied!"
                            : "Copy Link"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {!loading &&
          !error &&
          status === "" &&
          query &&
          results.length === 0 && (
            <p className="text-center text-sm sm:text-[15px] text-gray-500">
              No results found for your query.
            </p>
          )}

        {/* About Section */}
        <section className="space-y-5 sm:space-y-6 pt-1 sm:pt-2">
          <div className="mx-auto max-w-xl text-center">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-orange-600">
              Divine Knowledge Architecture
            </span>

            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-gray-900">
              About Ekantik Vartalap Search
            </h2>

            <p className="mt-1 text-sm sm:text-[15px] leading-6 text-gray-600">
              A volunteer service using technology to bring spiritual teachings
              into everyday life.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
            {/* Who It Is For */}
            <div className="flex flex-col gap-3 sm:gap-4 rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold leading-snug text-gray-900">
                Who It Is For (यह किसके लिए है?)
              </h3>

              <p className="text-sm sm:text-[15px] leading-7 text-gray-600">
                This is for devotees, students, families, and anyone looking for
                guidance on life&apos;s questions - whether it is about
                relationships, anger, attachment, career, or spiritual practice.
                Instead of searching through hundreds of hours of videos, you
                can simply ask your question and find relevant moments from
                Maharaj Ji&apos;s Ekantik Vartalap.
              </p>
            </div>

            {/* How It Will Help */}
            <div className="flex flex-col gap-3 sm:gap-4 rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold leading-snug text-gray-900">
                How It Will Help You (यह आपकी कैसे मदद करता है?)
              </h3>

              <p className="text-sm sm:text-[15px] leading-7 text-gray-600">
                You can ask your question in Hindi, English, or Hinglish. Our
                AI-powered search understands the meaning of your question and
                finds the most relevant moments from Maharaj Ji&apos;s original
                videos. You get the video along with the exact timestamp where
                Maharaj Ji talks about your question.
              </p>
            </div>

            {/* Why To Use */}
            <div className="flex flex-col gap-3 sm:gap-4 rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold leading-snug text-gray-900">
                Why To Use (इसका उपयोग क्यों करें?)
              </h3>

              <p className="text-sm sm:text-[15px] leading-7 text-gray-600">
                We do not generate AI answers. We help you find Maharaj
                Ji&apos;s original words from his Ekantik Vartalap. There are no
                ads or distracting content. You can find relevant teachings,
                open the exact moment in the video, and share it with someone
                who may find it helpful.
              </p>
            </div>

            {/* How To Use */}
            <div className="flex flex-col gap-3 sm:gap-4 rounded-xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold leading-snug text-gray-900">
                How To Use (उपयोग करने की विधि)
              </h3>

              <p className="text-sm sm:text-[15px] leading-7 text-gray-600">
                Simply type your question in Hindi, English, or Hinglish. For
                example: &quot;How to deal with anger in the family?&quot;,
                &quot;नाम जप में मन नहीं लगता&quot;. The most relevant video
                moments will appear below. Click &quot;Watch from
                [timestamp]&quot; to open the video from the exact moment
                Maharaj Ji starts addressing the topic.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom */}
        <div className="py-1 text-center text-sm sm:text-[15px] font-semibold text-orange-700">
          राधे राधे 🙏
        </div>
      </div>
    </main>
  );
}
