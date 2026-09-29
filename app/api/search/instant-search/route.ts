import { NextRequest, NextResponse } from "next/server";
import instantSearches from "@/data/instant-search.json";
import pool from "@/lib/db";

type InstantSearchResult = {
  chapterId: number;
  question: string;
  youtubeId: string;
  videoTitle: string;
  startTime: number;
  timestamp: string;
  similarity: number;
};

type InstantSearch = {
  query: string;
  results: InstantSearchResult[];
};

const RATE_LIMIT = 20;
const WINDOW_MS = 60 * 1000; // 1 minute

function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  try {
    // ---------------------------------------------------------
    // 1. Rate limit
    // ---------------------------------------------------------

    const ip = getClientIp(request);

    const rateLimitResult = await pool.query(
      `
      INSERT INTO api_rate_limits (
        ip_address,
        request_count,
        window_start
      )
      VALUES ($1, 1, NOW())
      ON CONFLICT (ip_address)
      DO UPDATE SET
        request_count = CASE
          WHEN NOW() - api_rate_limits.window_start >= INTERVAL '1 minute'
            THEN 1
          ELSE api_rate_limits.request_count + 1
        END,
        window_start = CASE
          WHEN NOW() - api_rate_limits.window_start >= INTERVAL '1 minute'
            THEN NOW()
          ELSE api_rate_limits.window_start
        END
      RETURNING request_count, window_start
      `,
      [`instant-search:${ip}`],
    );

    const { request_count, window_start } = rateLimitResult.rows[0];

    if (request_count > RATE_LIMIT) {
      const windowStart = new Date(window_start).getTime();
      const retryAfter = Math.ceil(
        (windowStart + WINDOW_MS - Date.now()) / 1000,
      );

      return NextResponse.json(
        {
          error: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.max(retryAfter, 1)),
          },
        },
      );
    }

    // ---------------------------------------------------------
    // 2. Parse request
    // ---------------------------------------------------------

    const body = await request.json();

    const query = typeof body.query === "string" ? body.query.trim() : "";

    if (!query) {
      return NextResponse.json(
        {
          error: "Query is required.",
        },
        {
          status: 400,
        },
      );
    }

    // ---------------------------------------------------------
    // 3. Find instant search
    // ---------------------------------------------------------

    const normalizedQuery = query.toLowerCase();

    const instantSearch = (instantSearches as InstantSearch[]).find(
      (item) => item.query.toLowerCase() === normalizedQuery,
    );

    // ---------------------------------------------------------
    // 4. Not an instant question
    // ---------------------------------------------------------

    if (!instantSearch) {
      return NextResponse.json(
        {
          error: "Instant search not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ---------------------------------------------------------
    // 5. Return cached results
    // ---------------------------------------------------------

    return NextResponse.json({
      status: "completed",
      results: instantSearch.results,
    });
  } catch (error) {
    console.error("Instant search error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
