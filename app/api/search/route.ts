import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const RATE_LIMIT = 10;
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
    const ip = getClientIp(request);

    // Basic IP-based rate limiting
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
      [`search:${ip}`],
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

    const body = await request.json();

    const query = body?.query;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        {
          error: "Query is required",
        },
        {
          status: 400,
        },
      );
    }

    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return NextResponse.json(
        {
          error: "Query cannot be empty",
        },
        {
          status: 400,
        },
      );
    }

    if (cleanQuery.length > 500) {
      return NextResponse.json(
        {
          error: "Query is too long",
        },
        {
          status: 400,
        },
      );
    }

    // Add query to processing queue
    const result = await pool.query(
      `
      INSERT INTO query_queue (query)
      VALUES ($1)
      RETURNING id, status, query, created_at, updated_at
      `,
      [cleanQuery],
    );

    const queueItem = result.rows[0];

    return NextResponse.json(
      {
        id: queueItem.id,
        status: queueItem.status,
        query: queueItem.query,
        createdAt: queueItem.created_at,
        updatedAt: queueItem.updated_at,
      },
      {
        status: 202,
      },
    );
  } catch (error) {
    console.error("Queue error:", error);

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
