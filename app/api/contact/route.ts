import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const RATE_LIMIT = 5;
const WINDOW_SECONDS = 10 * 60; // 10 minutes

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

    // --------------------------------------------------
    // Rate limiting
    // 5 submissions per IP per 10 minutes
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
          WHEN NOW() - api_rate_limits.window_start >= INTERVAL '10 minutes'
            THEN 1
          ELSE api_rate_limits.request_count + 1
        END,
        window_start = CASE
          WHEN NOW() - api_rate_limits.window_start >= INTERVAL '10 minutes'
            THEN NOW()
          ELSE api_rate_limits.window_start
        END
      RETURNING request_count, window_start
      `,
      [`contact:${ip}`]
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
          error:
            "Too many submissions. Please try again later.",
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
    // Parse request
    // --------------------------------------------------

    const body = await request.json();

    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const query = String(body.query || "").trim();

    // --------------------------------------------------
    // Validation
    // --------------------------------------------------

    if (!name || !phone || !query) {
      return NextResponse.json(
        {
          error: "Name, phone number and query are required.",
        },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        {
          error: "Name is too long.",
        },
        { status: 400 }
      );
    }

    if (phone.length > 20) {
      return NextResponse.json(
        {
          error: "Phone number is too long.",
        },
        { status: 400 }
      );
    }

    if (query.length > 5000) {
      return NextResponse.json(
        {
          error: "Query is too long.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // Store contact message
    // --------------------------------------------------

    const result = await pool.query(
      `
      INSERT INTO contact_messages
        (name, phone, query)
      VALUES
        ($1, $2, $3)
      RETURNING id, created_at
      `,
      [name, phone, query]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Your message has been received.",
        id: result.rows[0].id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact form error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}
