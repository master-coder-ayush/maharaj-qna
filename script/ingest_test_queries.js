const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Load environment from project root
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const connectionPool = new Pool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOST,
  database: process.env.POSTGRES_DATABASE || 'maharaj_db',
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT ? parseInt(process.env.POSTGRES_PORT, 10) : 5432,
});

async function importTestQueries(filePath) {
  if (!filePath) {
    console.error('Usage: node ingest_test_queries.js <path_to_test_json>');
    process.exit(1);
  }

  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`File not found: ${absolutePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(absolutePath, 'utf8');
  const testCases = JSON.parse(raw);

  const client = await connectionPool.connect();

  try {
    await client.query('BEGIN');
    let inserted = 0;

    for (const tc of testCases) {
      const queryText = (tc.query || tc.query_text || '').trim();
      const expectedId = tc.expected_question_id || tc.expected_chapter_id;
      
      // Enforce varchar(16) safety constraint
      let lang = (tc.language_type || 'unspecified').trim().toLowerCase();
      if (lang.length > 16) {
        lang = lang.substring(0, 16);
      }

      if (!queryText || !expectedId) {
        console.warn('Skipping invalid entry (missing query or expected chapter ID):', tc);
        continue;
      }

      await client.query(
        `INSERT INTO eval_test_cases (query_text, language_type, expected_chapter_id)
         VALUES ($1, $2, $3);`,
        [queryText, lang, expectedId]
      );
      inserted++;
    }

    await client.query('COMMIT');
    console.log(`Successfully ingested ${inserted} queries into 'eval_test_cases'.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Failed to insert test cases:', err);
  } finally {
    client.release();
    await connectionPool.end();
  }
}

const targetFile = process.argv[2] || path.join(__dirname, 'test_queries.json');
importTestQueries(targetFile);