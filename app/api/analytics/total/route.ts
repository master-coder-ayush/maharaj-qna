import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  try {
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