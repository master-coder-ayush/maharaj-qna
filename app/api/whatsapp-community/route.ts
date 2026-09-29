import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const GET_RATE_LIMIT = 30;
const GET_WINDOW_SECONDS = 60;

const POST_RATE_LIMIT = 5;
const POST_WINDOW_SECONDS = 10 * 60;

function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return request.headers.get("x-real-ip") || "unknown";
}

async function checkRateLimit(
  ip: string,
  keyPrefix: string,
  rateLimit: number,
  windowSeconds: number
) {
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
        WHEN NOW() - api_rate_limits.window_start >= ($2 * INTERVAL '1 second')
          THEN 1
        ELSE api_rate_limits.request_count + 1
      END,
      window_start = CASE
        WHEN NOW() - api_rate_limits.window_start >= ($2 * INTERVAL '1 second')
          THEN NOW()
        ELSE api_rate_limits.window_start
      END
    RETURNING request_count, window_start
    `,
    [`${keyPrefix}:${ip}`, windowSeconds]
  );

  const {
    request_count: requestCount,
    window_start: windowStart,
  } = result.rows[0];

  if (requestCount > rateLimit) {
    const retryAfter = Math.max(
      1,
      Math.ceil(
        (new Date(windowStart).getTime() +
          windowSeconds * 1000 -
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

// GET
// Returns the total number of people who have joined
export async function GET(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    const rateLimit = await checkRateLimit(
      ip,
      "whatsapp-count",
      GET_RATE_LIMIT,
      GET_WINDOW_SECONDS
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        }
      );
    }

    const result = await pool.query(`
      SELECT COUNT(*)::int AS total
      FROM whatsapp_community_members
    `);

    return NextResponse.json({
      success: true,
      total: result.rows[0].total,
    });
  } catch (error) {
    console.error("WhatsApp community count error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch community count",
      },
      { status: 500 }
    );
  }
}

// POST
// Adds a new WhatsApp number
export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    const rateLimit = await checkRateLimit(
      ip,
      "whatsapp-register",
      POST_RATE_LIMIT,
      POST_WINDOW_SECONDS
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        }
      );
    }

    const body = await request.json();

    const countryCode = body.countryCode?.trim();
    const phoneNumber = body.phoneNumber?.trim();

    if (!countryCode || !phoneNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Country code and phone number are required",
        },
        { status: 400 }
      );
    }

    // Basic validation
    if (!/^\+\d{1,4}$/.test(countryCode)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid country code",
        },
        { status: 400 }
      );
    }

    if (!/^\d{6,15}$/.test(phoneNumber)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid phone number",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      INSERT INTO whatsapp_community_members
        (country_code, phone_number)
      VALUES
        ($1, $2)
      ON CONFLICT (country_code, phone_number)
      DO NOTHING
      RETURNING id
      `,
      [countryCode, phoneNumber]
    );

    // Number already exists
    if (result.rows.length === 0) {
      const countResult = await pool.query(`
        SELECT COUNT(*)::int AS total
        FROM whatsapp_community_members
      `);

      return NextResponse.json({
        success: true,
        alreadyJoined: true,
        total: countResult.rows[0].total,
      });
    }

    // New number added
    const countResult = await pool.query(`
      SELECT COUNT(*)::int AS total
      FROM whatsapp_community_members
    `);

    return NextResponse.json({
      success: true,
      alreadyJoined: false,
      total: countResult.rows[0].total,
    });
  } catch (error) {
    console.error("WhatsApp community registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save WhatsApp number",
      },
      { status: 500 }
    );
  }
}