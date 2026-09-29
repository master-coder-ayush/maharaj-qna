// Ingest question/answer data into BOTH local and production PostgreSQL databases.

const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

function timeStringToSeconds(timeStr) {
  if (!timeStr) return 0;

  if (typeof timeStr === "number") {
    return timeStr;
  }

  const parts = timeStr.trim().split(":").map(Number);

  if (parts.some(isNaN)) {
    return 0;
  }

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }

  return parts[0] || 0;
}

function createPool(connectionString) {
  if (!connectionString) {
    throw new Error("Database connection string is missing.");
  }

  return new Pool({
    connectionString,
    ssl: connectionString.includes("neon.tech")
      ? { rejectUnauthorized: false }
      : undefined,
  });
}

async function ingestIntoDatabase(pool, databaseName, data) {
  const client = await pool.connect();

  let insertedCount = 0;
  let skippedCount = 0;

  try {
    await client.query("BEGIN");

    // ------------------------------------------------------------
    // 1. Upsert video
    // ------------------------------------------------------------

    const videoInsertQuery = `
      INSERT INTO videos (
        youtube_id,
        title
      )
      VALUES ($1, $2)
      ON CONFLICT (youtube_id)
      DO UPDATE SET
        title = EXCLUDED.title
      RETURNING id;
    `;

    const videoRes = await client.query(videoInsertQuery, [
      data.youtube_video_id,
      data.title || "Untitled Video",
    ]);

    const videoId = videoRes.rows[0].id;

    console.log(
      `[${databaseName}] Video ID: ${videoId} (${data.youtube_video_id})`
    );

    // ------------------------------------------------------------
    // 2. Insert chapters
    // ------------------------------------------------------------

    const chapters = data.chapters || data.questions || [];

    for (const item of chapters) {
      const startSec = timeStringToSeconds(
        item.question_start_time || item.timestamp
      );

      const endSec = item.question_end_time
        ? timeStringToSeconds(item.question_end_time)
        : null;

      const displayTime = String(
        item.question_start_time || item.timestamp || "0:00"
      );

      const questionText = (
        item.question_text ||
        item.title ||
        ""
      ).trim();

      // ----------------------------------------------------------
      // Consolidate answer/transcript
      // ----------------------------------------------------------

      let answerText = "";

      if (Array.isArray(item.answer)) {
        answerText = item.answer
          .map((a) => (typeof a === "string" ? a : a.text || ""))
          .filter(Boolean)
          .join(" ")
          .trim();
      } else if (typeof item.answer === "string") {
        answerText = item.answer.trim();
      }

      // ----------------------------------------------------------
      // Prevent duplicate chapter for same video + question/time
      // ----------------------------------------------------------

      const existingChapter = await client.query(
        `
          SELECT id
          FROM chapters
          WHERE video_id = $1
            AND question_title = $2
            AND start_time_seconds = $3
          LIMIT 1;
        `,
        [
          videoId,
          questionText,
          startSec,
        ]
      );

      if (existingChapter.rows.length > 0) {
        skippedCount++;

        console.log(
          `[${databaseName}] Skipping existing chapter ${existingChapter.rows[0].id}`
        );

        continue;
      }

      // ----------------------------------------------------------
      // Insert chapter
      // ----------------------------------------------------------

      const chapterInsertQuery = `
        INSERT INTO chapters (
          video_id,
          question_title,
          start_time_seconds,
          end_time_seconds,
          timestamp_display,
          answer_transcript
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id;
      `;

      const chapterRes = await client.query(chapterInsertQuery, [
        videoId,
        questionText,
        startSec,
        endSec,
        displayTime,
        answerText,
      ]);

      insertedCount++;

      console.log(
        `[${databaseName}] Inserted chapter ${chapterRes.rows[0].id}: ${questionText}`
      );
    }

    await client.query("COMMIT");

    console.log(
      `[${databaseName}] Inserted: ${insertedCount}, skipped: ${skippedCount}`
    );
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(
      `[${databaseName}] Failed. Transaction rolled back.`
    );

    throw error;
  } finally {
    client.release();
  }

  return {
    insertedCount,
    skippedCount,
  };
}

async function ingestFile(filePath) {
  if (!filePath) {
    console.error(
      "Usage: node ingest.js <path_to_json_file>"
    );
    process.exit(1);
  }

  const absolutePath = path.resolve(filePath);

  if (!fs.existsSync(absolutePath)) {
    console.error(`File not found: ${absolutePath}`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(
    absolutePath,
    "utf8"
  );

  const data = JSON.parse(rawData);

  if (!data.youtube_video_id) {
    throw new Error(
      "JSON must contain youtube_video_id."
    );
  }

  // ------------------------------------------------------------
  // Create both database connections
  // ------------------------------------------------------------

  const localPool = createPool(
    process.env.DATABASE_URL_LOCAL
  );

  const productionPool = createPool(
    process.env.DATABASE_URL_PRODUCTION
  );

  try {
    console.log("");
    console.log("==========================================");
    console.log("INGESTING VIDEO");
    console.log("==========================================");
    console.log(`YouTube ID: ${data.youtube_video_id}`);
    console.log(`Title: ${data.title}`);
    console.log("==========================================");
    console.log("");

    // ----------------------------------------------------------
    // LOCAL
    // ----------------------------------------------------------

    await ingestIntoDatabase(
      localPool,
      "LOCAL",
      data
    );

    // ----------------------------------------------------------
    // PRODUCTION
    // ----------------------------------------------------------

    await ingestIntoDatabase(
      productionPool,
      "PRODUCTION",
      data
    );

    console.log("");
    console.log("==========================================");
    console.log("INGESTION COMPLETED");
    console.log("==========================================");
  } finally {
    await localPool.end();
    await productionPool.end();
  }
}

const targetPath = process.argv[2];

ingestFile(targetPath).catch((error) => {
  console.error("");
  console.error("Ingestion failed:");
  console.error(error);
  process.exit(1);
});