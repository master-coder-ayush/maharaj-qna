import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

// GET
// Returns the total number of people who have joined
export async function GET() {
  try {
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