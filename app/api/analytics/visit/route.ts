import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const RATE_LIMIT = 20;
const WINDOW_SECONDS = 60;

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
    // 20 requests per IP per minute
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
      [`analytics:${ip}`],
    );

    const { request_count: requestCount, window_start: windowStart } =
      rateLimitResult.rows[0];

    if (requestCount > RATE_LIMIT) {
      const retryAfter = Math.max(
        1,
        Math.ceil(
          (new Date(windowStart).getTime() +
            WINDOW_SECONDS * 1000 -
            Date.now()) /
            1000,
        ),
      );

      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
          },
        },
      );
    }

    // --------------------------------------------------
    // Parse request
    // --------------------------------------------------

    const body = await request.json();

    const {
      ipapi,
      pagePath,
      referrer,

      sessionId,
      visitorId,

      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,

      language,
      languages,
      platform,

      screenWidth,
      screenHeight,
      viewportWidth,
      viewportHeight,
      devicePixelRatio,

      deviceType,
      browser,
      browserVersion,
      operatingSystem,
      operatingSystemVersion,
    } = body;

    const userAgent = request.headers.get("user-agent") || null;

    // --------------------------------------------------
    // Store visitor analytics
    // --------------------------------------------------

    const result = await pool.query(
      `
      INSERT INTO visitor_analytics (
        page_path,
        referrer,

        utm_source,
        utm_medium,
        utm_campaign,
        utm_term,
        utm_content,

        ip,
        ip_type,

        country,
        country_code,
        country_name,
        region,
        region_code,
        city,
        zip,
        latitude,
        longitude,
        timezone,

        asn,
        as_name,
        as_domain,
        isp,
        org,

        is_proxy,
        is_vpn,
        is_tor,
        is_datacenter,

        user_agent,
        language,
        languages,
        platform,

        screen_width,
        screen_height,
        viewport_width,
        viewport_height,
        device_pixel_ratio,

        device_type,
        browser,
        browser_version,
        operating_system,
        operating_system_version,

        session_id,
        visitor_id,

        ipapi_raw
      )
      VALUES (
        $1, $2,

        $3, $4, $5, $6, $7,

        $8, $9,

        $10, $11, $12, $13, $14, $15, $16, $17, $18, $19,

        $20, $21, $22, $23, $24,

        $25, $26, $27, $28,

        $29, $30, $31, $32,

        $33, $34, $35, $36, $37,

        $38, $39, $40, $41, $42,

        $43, $44,

        $45
      )
      RETURNING id, visited_at
      `,
      [
        pagePath || null,
        referrer || null,

        utmSource || null,
        utmMedium || null,
        utmCampaign || null,
        utmTerm || null,
        utmContent || null,

        ipapi?.ip || null,
        ipapi?.type || null,

        ipapi?.country || null,
        ipapi?.country_code || null,
        ipapi?.country_name || null,
        ipapi?.region || null,
        ipapi?.region_code || null,
        ipapi?.city || null,
        ipapi?.zip || null,
        ipapi?.latitude ?? null,
        ipapi?.longitude ?? null,
        ipapi?.timezone?.id || ipapi?.timezone || null,

        ipapi?.asn || null,
        ipapi?.as_name || null,
        ipapi?.as_domain || null,
        ipapi?.isp || null,
        ipapi?.org || null,

        ipapi?.security?.is_proxy ?? null,
        ipapi?.security?.is_vpn ?? null,
        ipapi?.security?.is_tor ?? null,
        ipapi?.security?.is_datacenter ?? null,

        userAgent,
        language || null,
        languages || null,
        platform || null,

        screenWidth ?? null,
        screenHeight ?? null,
        viewportWidth ?? null,
        viewportHeight ?? null,
        devicePixelRatio ?? null,

        deviceType || null,
        browser || null,
        browserVersion || null,
        operatingSystem || null,
        operatingSystemVersion || null,

        sessionId || null,
        visitorId || null,

        ipapi || null,
      ],
    );

    return NextResponse.json({
      success: true,
      visitId: result.rows[0].id,
    });
  } catch (error) {
    console.error("Visitor analytics error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to record visit",
      },
      { status: 500 },
    );
  }
}
