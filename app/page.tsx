"use client";

import { FormEvent, useState } from "react";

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

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function handleSearch(e: FormEvent) {
    e.preventDefault();

    const cleanQuery = query.trim();

    if (!cleanQuery || loading) return;

    setLoading(true);
    setError("");
    setResults([]);
    setStatus("Submitting query...");

    try {
      // --------------------------------------------------
      // 1. Add query to queue
      // --------------------------------------------------

      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: cleanQuery,
        }),
      });

      const data: QueueResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit query");
      }

      const queueId = data.id;

      // --------------------------------------------------
      // 2. Poll for results
      // --------------------------------------------------

      while (true) {
        await sleep(POLL_INTERVAL);

        const resultResponse = await fetch(
          `/api/search/${queueId}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const resultData = await resultResponse.json();

        if (!resultResponse.ok) {
          throw new Error(
            resultData.error || "Failed to check search status"
          );
        }

        // ------------------------------------------------
        // Still waiting
        // ------------------------------------------------

        if (resultData.status === "pending") {
          setStatus("Waiting in queue...");
          continue;
        }

        if (resultData.status === "processing") {
          setStatus("Searching...");
          continue;
        }

        // ------------------------------------------------
        // Completed
        // ------------------------------------------------

        if (resultData.status === "completed") {
          setResults(resultData.results || []);
          setStatus("");
          break;
        }

        // ------------------------------------------------
        // Failed
        // ------------------------------------------------

        if (resultData.status === "failed") {
          throw new Error(
            resultData.error || "Search processing failed"
          );
        }

        throw new Error("Unknown queue status");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );

      setStatus("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-white px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-center text-3xl font-bold">
          महाराज जी ने क्या कहा?
        </h1>

        <form
          onSubmit={handleSearch}
          className="mx-auto flex max-w-2xl gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="अपना प्रश्न पूछें..."
            disabled={loading}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-base outline-none focus:border-black disabled:bg-gray-100"
          />

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="rounded-lg bg-black px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {status && (
          <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-gray-500">
            {status}
          </p>
        )}

        {error && (
          <p className="mx-auto mt-6 max-w-2xl rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        {results.length > 0 && (
          <div className="mt-10 space-y-10">
            {results.map((result, index) => (
              <article
                key={result.chapterId}
                className="overflow-hidden rounded-xl border border-gray-200"
              >
                <div className="p-4">
                  <div className="mb-2 text-sm text-gray-500">
                    Result #{index + 1} · {result.timestamp}
                  </div>

                  <h2 className="text-lg font-semibold">
                    {result.question}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Match:{" "}
                    {(result.similarity * 100).toFixed(1)}%
                  </p>
                </div>

                <div className="aspect-video w-full">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${result.youtubeId}?start=${result.startTime}&rel=0`}
                    title={result.question}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>

                <div className="p-4 text-sm text-gray-500">
                  {result.videoTitle}
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading &&
          !error &&
          status === "" &&
          query &&
          results.length === 0 && (
            <p className="mt-10 text-center text-gray-500">
              No results found.
            </p>
          )}
      </div>
    </main>
  );
}
