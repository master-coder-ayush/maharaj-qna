import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const RATE_LIMIT = 30;
const WINDOW_SECONDS = 60;

function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return request.headers.get("x-real-ip") || "unknown";
}

export async function GET(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    // --------------------------------------------------
    // Rate limiting
    // 30 requests per IP per minute
    // --------------------------------------------------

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
      [`visitor-count:${ip}`]
    );

    const {
      request_count: requestCount,
      window_start: windowStart,
    } = rateLimitResult.rows[0];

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

      return NextResponse.json(
        {
          total: 0,
          error: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
          },
        }
      );
    }

    // --------------------------------------------------
    // Get visitor count
    // --------------------------------------------------

    const result = await pool.query(`
      SELECT COUNT(*)::BIGINT AS total
      FROM visitor_analytics
    `);

    return NextResponse.json({
      total: Number(result.rows[0].total),
    });
  } catch (error) {
    console.error("Total visitors error:", error);

    return NextResponse.json(
      {
        total: 0,
        error: "Failed to fetch visitor count",
      },
      { status: 500 }
    );
  }
}
