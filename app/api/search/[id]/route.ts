import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const RATE_LIMIT = 90;
const WINDOW_SECONDS = 60;

function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return request.headers.get("x-real-ip") || "unknown";
}

async function checkRateLimit(ip: string) {
  const result = await pool.query(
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
    [`search-status:${ip}`]
  );

  const {
    request_count: requestCount,
    window_start: windowStart,
  } = result.rows[0];

  if (requestCount > RATE_LIMIT) {
    const retryAfter = Math.max(
      1,
      Math.ceil(
        (new Date(windowStart).getTime() +
          WINDOW_SECONDS * 1000 -
          Date.now()) /
          1000
      )
    );

    return {
      allowed: false,
      retryAfter,
    };
  }

  return {
    allowed: true,
    retryAfter: 0,
  };
}

function secondsToTimestamp(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(
      seconds
    ).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // ---------------------------------------------------------
    // 1. Rate limit
    // ---------------------------------------------------------

    const ip = getClientIp(request);

    const rateLimit = await checkRateLimit(ip);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        }
      );
    }

    // ---------------------------------------------------------
    // 2. Validate queue ID
    // ---------------------------------------------------------

    const { id } = await params;

    const queueId = Number(id);

    if (!Number.isInteger(queueId) || queueId <= 0) {
      return NextResponse.json(
        {
          error: "Invalid queue ID",
        },
        {
          status: 400,
        }
      );
    }

    // ---------------------------------------------------------
    // 3. Get queue status
    // ---------------------------------------------------------

    const queueResult = await pool.query(
      `
      SELECT
        id,
        status,
        error_message
      FROM query_queue
      WHERE id = $1
      `,
      [queueId]
    );

    if (queueResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Query not found",
        },
        {
          status: 404,
        }
      );
    }

    const queue = queueResult.rows[0];

    // ---------------------------------------------------------
    // 4. Still waiting / processing
    // ---------------------------------------------------------

    if (
      queue.status === "pending" ||
      queue.status === "processing"
    ) {
      return NextResponse.json({
        id: Number(queue.id),
        status: queue.status,
        results: [],
      });
    }

    // ---------------------------------------------------------
    // 5. Processing failed
    // ---------------------------------------------------------

    if (queue.status === "failed") {
      return NextResponse.json({
        id: Number(queue.id),
        status: "failed",
        results: [],
        error: queue.error_message || "Query processing failed",
      });
    }

    // ---------------------------------------------------------
    // 6. Get completed results
    // ---------------------------------------------------------

    const resultsQuery = await pool.query(
      `
      SELECT
        chapter_id,
        question,
        youtube_id,
        video_title,
        start_time_seconds,
        timestamp_display,
        similarity
      FROM query_results
      WHERE queue_id = $1
      ORDER BY similarity DESC
      `,
      [queueId]
    );

    const results = resultsQuery.rows.map((row) => ({
      chapterId: Number(row.chapter_id),
      question: row.question,
      youtubeId: row.youtube_id,
      videoTitle: row.video_title,
      startTime: Number(row.start_time_seconds),
      timestamp:
        row.timestamp_display ||
        secondsToTimestamp(Number(row.start_time_seconds)),
      similarity: Number(row.similarity),
    }));

    return NextResponse.json({
      id: Number(queue.id),
      status: "completed",
      results,
    });
  } catch (error) {
    console.error("Search status error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}