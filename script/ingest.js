// Ingest the question, answer data into postgres from a json file

const fs = require('fs');
const path = require('path');
const connectionPool = require('../lib/db'); // your connection pool file
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

function timeStringToSeconds(timeStr) {
  if (!timeStr) return 0;
  if (typeof timeStr === 'number') return timeStr;

  const parts = timeStr.trim().split(':').map(Number);
  if (parts.some(isNaN)) return 0;

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return parts[0] || 0;
}

async function ingestFile(filePath) {
  if (!filePath) {
    console.error('Usage: node ingest.js <path_to_json_file>');
    process.exit(1);
  }

  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`File not found: ${absolutePath}`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(absolutePath, 'utf8');
  const data = JSON.parse(rawData);

  const client = await connectionPool.connect();

  try {
    await client.query('BEGIN');

    // 1. Upsert video record
    const videoInsertQuery = `
      INSERT INTO videos (youtube_id, title)
      VALUES ($1, $2)
      ON CONFLICT (youtube_id) 
      DO UPDATE SET title = EXCLUDED.title
      RETURNING id;
    `;
    const videoRes = await client.query(videoInsertQuery, [
      data.youtube_video_id,
      data.title || 'Untitled Video'
    ]);
    const videoId = videoRes.rows[0].id;
    console.log(`Synced Video ID: ${videoId} (${data.youtube_video_id})`);

    // 2. Insert chapters
    const chapters = data.chapters || data.questions || [];
    let insertedCount = 0;

    for (const item of chapters) {
      const startSec = timeStringToSeconds(item.question_start_time || item.timestamp);
      const endSec = item.question_end_time ? timeStringToSeconds(item.question_end_time) : null;
      const displayTime = String(item.question_start_time || item.timestamp || '0:00');
      const questionText = (item.question_text || item.title || '').trim();

      // Consolidate answers/transcripts into a single text block
      let answerText = '';
      if (Array.isArray(item.answer)) {
        answerText = item.answer
          .map((a) => (typeof a === 'string' ? a : a.text || ''))
          .filter(Boolean)
          .join(' ')
          .trim();
      } else if (typeof item.answer === 'string') {
        answerText = item.answer.trim();
      }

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

      await client.query(chapterInsertQuery, [
        videoId,
        questionText,
        startSec,
        endSec,
        displayTime,
        answerText
      ]);

      insertedCount++;
    }

    await client.query('COMMIT');
    console.log(`Successfully imported ${insertedCount} chapters/questions.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Failed to import data, rolling back transaction:', err);
  } finally {
    client.release();
    await connectionPool.end();
  }
}

const targetPath = process.argv[2];
ingestFile(targetPath);