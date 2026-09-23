import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";


function secondsToTimestamp(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(
      seconds
    ).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const queueId = Number(id);

    if (!Number.isInteger(queueId) || queueId <= 0) {
      return NextResponse.json(
        {
          error: "Invalid queue ID",
        },
        {
          status: 400,
        }
      );
    }

    // ---------------------------------------------------------
    // 1. Get queue status
    // ---------------------------------------------------------

    const queueResult = await pool.query(
      `
      SELECT
        id,
        status,
        error_message
      FROM query_queue
      WHERE id = $1
      `,
      [queueId]
    );

    if (queueResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Query not found",
        },
        {
          status: 404,
        }
      );
    }

    const queue = queueResult.rows[0];

    // ---------------------------------------------------------
    // 2. Still waiting / processing
    // ---------------------------------------------------------

    if (
      queue.status === "pending" ||
      queue.status === "processing"
    ) {
      return NextResponse.json({
        id: Number(queue.id),
        status: queue.status,
        results: [],
      });
    }

    // ---------------------------------------------------------
    // 3. Processing failed
    // ---------------------------------------------------------

    if (queue.status === "failed") {
      return NextResponse.json({
        id: Number(queue.id),
        status: "failed",
        results: [],
        error: queue.error_message || "Query processing failed",
      });
    }

    // ---------------------------------------------------------
    // 4. Get completed results
    // ---------------------------------------------------------

    const resultsQuery = await pool.query(
      `
      SELECT
        chapter_id,
        question,
        youtube_id,
        video_title,
        start_time_seconds,
        timestamp_display,
        similarity
      FROM query_results
      WHERE queue_id = $1
      ORDER BY similarity DESC
      `,
      [queueId]
    );

    const results = resultsQuery.rows.map((row) => ({
      chapterId: Number(row.chapter_id),
      question: row.question,
      youtubeId: row.youtube_id,
      videoTitle: row.video_title,
      startTime: Number(row.start_time_seconds),
      timestamp:
        row.timestamp_display ||
        secondsToTimestamp(Number(row.start_time_seconds)),
      similarity: Number(row.similarity),
    }));

    return NextResponse.json({
      id: Number(queue.id),
      status: "completed",
      results,
    });
  } catch (error) {
    console.error("Search status error:", error);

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
