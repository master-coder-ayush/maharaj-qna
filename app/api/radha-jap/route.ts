import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const MAX_BATCH_COUNT = 300;

const GET_RATE_LIMIT = 30;
const POST_RATE_LIMIT = 10;

const GET_WINDOW_SECONDS = 60;
const POST_WINDOW_SECONDS = 60;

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
  } = rateLimitResult.rows[0];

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

export async function GET(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    const rateLimit = await checkRateLimit(
      ip,
      "radha-jap-get",
      GET_RATE_LIMIT,
      GET_WINDOW_SECONDS
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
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

    const result = await pool.query(
      `
      SELECT total_count
      FROM radha_jap_stats
      WHERE id = 1
      `
    );

    const totalCount = Number(result.rows[0]?.total_count || 0);

    return NextResponse.json({
      success: true,
      totalCount,
    });
  } catch (error) {
    console.error("Radha Jap GET error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to fetch Radha Naam Jap count.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const client = await pool.connect();

  try {
    const ip = getClientIp(request);

    const rateLimit = await checkRateLimit(
      ip,
      "radha-jap-post",
      POST_RATE_LIMIT,
      POST_WINDOW_SECONDS
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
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

    const body = await request.json();

    const batchId = String(body.batchId || "").trim();
    const count = Number(body.count);

    // Validate batch ID
    if (!batchId) {
      return NextResponse.json(
        {
          success: false,
          error: "batchId is required.",
        },
        { status: 400 }
      );
    }

    // Validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(batchId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid batchId.",
        },
        { status: 400 }
      );
    }

    // Validate count
    if (!Number.isInteger(count) || count <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Count must be a positive integer.",
        },
        { status: 400 }
      );
    }

    // Prevent unrealistic submissions
    if (count > MAX_BATCH_COUNT) {
      return NextResponse.json(
        {
          success: false,
          error: `Maximum ${MAX_BATCH_COUNT} Radha Naam Jap can be submitted in one batch.`,
        },
        { status: 400 }
      );
    }

    await client.query("BEGIN");

    /*
      Insert the batch.

      Because batch_id is UNIQUE, sending the same batch again
      will not create another record.
    */
    const insertResult = await client.query(
      `
      INSERT INTO radha_jap_batches
        (batch_id, count)
      VALUES
        ($1, $2)
      ON CONFLICT (batch_id) DO NOTHING
      RETURNING id
      `,
      [batchId, count]
    );

    let addedCount = 0;

    // Only update the community total if this is a NEW batch.
    if (insertResult.rowCount === 1) {
      await client.query(
        `
        UPDATE radha_jap_stats
        SET
          total_count = total_count + $1,
          updated_at = NOW()
        WHERE id = 1
        `,
        [count]
      );

      addedCount = count;
    }

    const totalResult = await client.query(
      `
      SELECT total_count
      FROM radha_jap_stats
      WHERE id = 1
      `
    );

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      addedCount,
      totalCount: Number(totalResult.rows[0]?.total_count || 0),
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Radha Jap POST error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to save Radha Naam Jap count.",
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}