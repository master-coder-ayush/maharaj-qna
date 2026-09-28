import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      ipapi,
      pagePath,
      referrer,

      sessionId,
      visitorId,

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

    const userAgent =
      request.headers.get("user-agent") || null;

    const result = await pool.query(
      `
      INSERT INTO visitor_analytics (
        page_path,
        referrer,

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
        $3, $4,
        $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
        $15, $16, $17, $18, $19,
        $20, $21, $22, $23,
        $24, $25, $26, $27,
        $28, $29, $30, $31, $32,
        $33, $34, $35, $36, $37,
        $38, $39,
        $40
      )
      RETURNING id, visited_at
      `,
      [
        pagePath || null,
        referrer || null,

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
      ]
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
      { status: 500 }
    );
  }
}