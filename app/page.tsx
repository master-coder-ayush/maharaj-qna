"use client";

import { FormEvent, useState, useRef } from "react";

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

  async function executeSearch(searchQuery: string) {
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
          const searchResults = resultData.results || [];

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
    await executeSearch(query);
  }

  function handleTopicClick(topic: string) {
    executeSearch(topic);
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
    <main className="min-h-screen bg-white px-4 py-4">
      <div className="mx-auto max-w-4xl space-y-10">
        {/* Header & Hero Search Section */}
        <div className="relative overflow-hidden rounded-xl bg-linear-to-b from-orange-50/50 via-stone-50 to-white p-8 shadow-md border border-orange-100">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-orange-100 blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-amber-100 blur-2xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-900 font-medium text-xs shadow-sm mb-4">
              <span>AI-Powered Semantic Search</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 mb-3">
              <span className="text-orange-600">राधे राधे</span> | एकांतिक
              वार्तालाप खोज
            </h1>

            <p className="text-gray-600 text-sm sm:text-base max-w-2xl mb-3">
              Ask your spiritual or life questions in Hindi, English, or
              Hinglish. We search through Ekantik Vartalap to find the relevant
              moments where Pujya Maharaj Ji answered questions related to
              yours.
            </p>

            <p className="text-gray-700 text-xs sm:text-sm max-w-2xl mb-8 font-medium">
              We do not generate AI answers. AI is only used to find the
              relevant words of Maharaj Ji from the original videos, with the
              exact video moment and timestamp. (क्योंकि महाराज जी के शब्दों
              जैसा उत्तर कोई AI कभी नहीं दे सकता।)
            </p>

            <form
              onSubmit={handleSearch}
              className="w-full relative flex flex-col sm:flex-row items-stretch gap-2 p-2 rounded-2xl bg-white shadow-xl border border-orange-200"
            >
              <div className="relative flex-1 flex items-center min-w-0">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="उदा. मन एकाग्र कैसे करें? / How to overcome anger? / nam jap mein man nahi lagta"
                  disabled={loading}
                  className="w-full bg-transparent px-4 py-3 text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none disabled:bg-gray-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="h-12 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors shadow-md shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{loading ? "Searching..." : "Search Vartalap"}</span>
              </button>
            </form>

            {/* Quick Topics */}
            <div className="w-full flex flex-col items-center gap-2 mt-6">
              <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                <span>त्वरित विषय (Instant Topics):</span>
              </span>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => handleTopicClick(topic)}
                    className="px-3.5 py-1.5 rounded-full bg-orange-50 hover:bg-orange-600 hover:text-white text-orange-900 text-xs transition-colors shadow-sm border border-orange-200"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Status / Error feedback */}
        {status && (
          <p className="text-center text-sm text-orange-600 animate-pulse font-medium">
            {status}
          </p>
        )}

        {error && (
          <p
            ref={errorRef}
            className="rounded-lg bg-red-50 p-4 text-red-600 text-sm text-center"
          >
            {error}
          </p>
        )}

        {/* Results Section */}
        {results.length > 0 && (
          <div className="space-y-6" ref={resultsRef}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  शीर्ष संदर्भित वार्तालाप (Top Relevant Moments)
                </h2>
                <p className="text-xs text-gray-500">
                  Semantic AI embeddings ranked by closest doctrinal match to
                  your query
                </p>
              </div>
              <span className="inline-flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-lg text-orange-800 text-xs border border-orange-200 self-start font-medium">
                Verified Satsang Archive
              </span>
            </div>

            <div className="space-y-6">
              {results.map((result, index) => (
                <article
                  key={result.chapterId || index}
                  className="p-5 rounded-xl bg-white border border-orange-100 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col gap-4 relative overflow-hidden group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-orange-100 text-orange-900 text-xs font-semibold">
                        Result #{index + 1}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-800 text-xs font-medium flex items-center gap-1">
                        <span>{result.timestamp}</span>
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                      <span>
                        Match: {(result.similarity * 100).toFixed(1)}% relevance
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    {/* Embedded Video */}
                    <div className="md:col-span-5 relative rounded-lg overflow-hidden shadow-sm aspect-video bg-gray-100">
                      <iframe
                        className="h-full w-full"
                        src={`https://www.youtube.com/embed/${result.youtubeId}?start=${result.startTime}&rel=0`}
                        title={result.question}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>

                    {/* Content Details */}
                    <div className="md:col-span-7 flex flex-col justify-center gap-3">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 leading-snug">
                        {result.question}
                      </h3>

                      <p className="text-xs text-gray-500 font-medium">
                        {result.videoTitle}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <a
                          href={`https://youtube.com/watch?v=${result.youtubeId}&t=${result.startTime}s`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium flex items-center gap-1.5 shadow-sm transition-colors"
                        >
                          <span>Watch from {result.timestamp}</span>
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
                          className="px-3.5 py-2 rounded-full bg-orange-50 hover:bg-orange-100 text-orange-900 text-xs font-medium flex items-center gap-1.5 transition-colors border border-orange-200"
                        >
                          <span>
                            {copiedId === result.chapterId
                              ? "Copied!"
                              : "Copy Link"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading &&
          !error &&
          status === "" &&
          query &&
          results.length === 0 && (
            <p className="text-center text-gray-500 text-sm">
              No results found for your query.
            </p>
          )}

        {/* About Section */}
        <div className="flex flex-col gap-6 mt-8">
          <div className="text-center max-w-xl mx-auto">
            <span className="font-semibold uppercase tracking-wider text-orange-600 text-xs">
              Divine Knowledge Architecture
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">
              About Ekantik Vartalap Search
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              A volunteer service using technology to bring spiritual teachings
              into everyday life.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-white shadow-sm border border-orange-100 flex flex-col gap-4">
              {/* <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 mb-1">
                <span className="material-symbols-outlined text-[28px]">groups</span>
              </div> */}
              <h3 className="text-lg font-bold text-gray-900">
                Who It Is For (यह किसके लिए है?)
              </h3>
              <p className="text-sm text-gray-600">
                This is for devotees, students, families, and anyone looking for
                guidance on life's questions - whether it is about
                relationships, anger, attachment, career, or spiritual practice.
                Instead of searching through hundreds of hours of videos, you
                can simply ask your question and find relevant moments from
                Maharaj Ji's Ekantik Vartalap.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white shadow-sm border border-orange-100 flex flex-col gap-4">
              {/* <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 mb-1">
                <span className="material-symbols-outlined text-[28px]">hub</span>
              </div> */}
              <h3 className="text-lg font-bold text-gray-900">
                How It Will Help You (यह आपकी कैसे मदद करता है?)
              </h3>
              <p className="text-sm text-gray-600">
                You can ask your question in Hindi, English, or Hinglish. Our
                AI-powered search understands the meaning of your question and
                finds the most relevant moments from Maharaj Ji's original
                videos. You get the video along with the exact timestamp where
                Maharaj Ji talks about your question.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white shadow-sm border border-orange-100 flex flex-col gap-4">
              {/* <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 mb-1">
                <span className="material-symbols-outlined text-[28px]">verified_user</span>
              </div> */}
              <h3 className="text-lg font-bold text-gray-900">
                Why To Use (इसका उपयोग क्यों करें?)
              </h3>
              <p className="text-sm text-gray-600">
                We do not generate AI answers. We help you find Maharaj Ji's
                original words from his Ekantik Vartalap. There are no ads or
                distracting content. You can find relevant teachings, open the
                exact moment in the video, and share it with someone who may
                find it helpful.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-white shadow-sm border border-orange-100 flex flex-col gap-4">
              {/* <div className="w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center mb-1 shadow-sm">
                <span className="material-symbols-outlined text-[28px]">touch_app</span>
              </div> */}
              <h3 className="text-lg font-bold text-gray-900">
                How To Use (उपयोग करने की विधि)
              </h3>
              <p className="text-sm text-gray-600">
                Simply type your question in Hindi, English, or Hinglish. For
                example: "How to deal with anger in the family?", "नाम जप में मन
                नहीं लगता". The most relevant video moments will appear below.
                Click "Watch from [timestamp]" to open the video from the exact
                moment Maharaj Ji starts addressing the topic.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
