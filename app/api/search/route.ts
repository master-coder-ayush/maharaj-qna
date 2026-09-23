import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const query = body?.query;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        {
          error: "Query is required",
        },
        {
          status: 400,
        }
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
        }
      );
    }

    // Add query to processing queue
    const result = await pool.query(
      `
      INSERT INTO query_queue (query)
      VALUES ($1)
      RETURNING id, status, query, created_at, updated_at
      `,
      [cleanQuery]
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
      }
    );
  } catch (error) {
    console.error("Queue error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}