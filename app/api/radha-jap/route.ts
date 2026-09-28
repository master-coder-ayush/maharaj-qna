import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

const MAX_BATCH_COUNT = 300;

export async function GET() {
  try {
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