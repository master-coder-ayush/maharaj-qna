import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const query = String(body.query || "").trim();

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
        { error: "Name is too long." },
        { status: 400 }
      );
    }

    if (phone.length > 20) {
      return NextResponse.json(
        { error: "Phone number is too long." },
        { status: 400 }
      );
    }

    if (query.length > 5000) {
      return NextResponse.json(
        { error: "Query is too long." },
        { status: 400 }
      );
    }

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